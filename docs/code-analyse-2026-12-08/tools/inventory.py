"""Inventory and C# project graph for the exported develop snapshot."""
import os, re, json, sys, collections, csv

ROOT = sys.argv[1]
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)

SKIP_DIRS = {'node_modules', 'bin', 'obj', '.git', 'dist', '.angular'}
TEXT_EXT = {'.cs', '.ts', '.html', '.scss', '.css', '.mjs', '.js', '.cjs', '.sh', '.py', '.md', '.json', '.yml', '.yaml',
            '.csproj', '.props', '.targets', '.ps1', '.svg', '.txt', '.sql', '.toml', '.http', '.xml', '.cshtml', '.jsonl'}

def lines_of(p):
    try:
        with open(p, 'rb') as f:
            return f.read().count(b'\n') + 1
    except Exception:
        return 0

rows = []
for dp, dns, fns in os.walk(ROOT):
    dns[:] = [d for d in dns if d not in SKIP_DIRS]
    for fn in fns:
        p = os.path.join(dp, fn)
        rel = os.path.relpath(p, ROOT).replace('\\', '/')
        ext = os.path.splitext(fn)[1].lower()
        size = os.path.getsize(p)
        ln = lines_of(p) if ext in TEXT_EXT and size < 20_000_000 else 0
        top = rel.split('/')[0] if '/' in rel else '(root)'
        rows.append((rel, top, ext, size, ln))

with open(os.path.join(OUT, 'files.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['path', 'top', 'ext', 'bytes', 'lines']); w.writerows(rows)

agg = collections.defaultdict(lambda: collections.Counter())
for rel, top, ext, size, ln in rows:
    a = agg[top]
    a['files'] += 1; a['bytes'] += size; a['lines'] += ln
    a['lines' + ext] += ln; a['files' + ext] += 1
summary = {t: dict(c) for t, c in agg.items()}
json.dump(summary, open(os.path.join(OUT, 'top.json'), 'w'), indent=1)

# --- csproj graph
projs = {}
for rel, top, ext, size, ln in rows:
    if ext == '.csproj':
        projs[rel] = os.path.dirname(rel)
proj_dirs = sorted(projs.values(), key=len, reverse=True)

def owner(rel):
    for d in proj_dirs:
        if rel.startswith(d + '/'):
            return d
    return None

cs_lines = collections.Counter(); cs_files = collections.Counter()
for rel, top, ext, size, ln in rows:
    if ext == '.cs':
        o = owner(rel)
        if o is not None:
            cs_lines[o] += ln; cs_files[o] += 1

sln = open(os.path.join(ROOT, 'agent-taskboard.sln'), encoding='utf-8-sig').read()
in_sln = set(m.replace('\\', '/') for m in re.findall(r'"([^"]+\.csproj)"', sln))

out = []
for p, d in sorted(projs.items()):
    txt = open(os.path.join(ROOT, p), encoding='utf-8-sig', errors='replace').read()
    refs = [os.path.normpath(os.path.join(d, r.replace('\\', '/'))).replace('\\', '/')
            for r in re.findall(r'<ProjectReference\s+Include="([^"]+)"', txt)]
    pkgs = re.findall(r'<PackageReference\s+Include="([^"]+)"', txt)
    sdk = re.search(r'<Project\s+Sdk="([^"]+)"', txt)
    outtype = re.search(r'<OutputType>([^<]+)<', txt)
    ivt = re.findall(r'InternalsVisibleTo\s+Include="([^"]+)"', txt)
    compile_inc = re.findall(r'<Compile\s+Include="([^"]+)"', txt)
    out.append(dict(project=p, dir=d, in_sln=p in in_sln, sdk=sdk.group(1) if sdk else '', output=outtype.group(1) if outtype else '',
                    cs_files=cs_files[d], cs_lines=cs_lines[d], refs=refs, packages=pkgs, internals_visible_to=ivt,
                    compile_include=compile_inc))
json.dump(out, open(os.path.join(OUT, 'projects.json'), 'w'), indent=1)
for o in out:
    print(f"{o['project']:<70} sln={int(o['in_sln'])} {o['sdk']:<28} {o['output']:<6} files={o['cs_files']:>5} lines={o['cs_lines']:>7} refs={[r.split('/')[-1] for r in o['refs']]} ivt={o['internals_visible_to']} comp={o['compile_include'][:3]}")
print()
for t, c in sorted(summary.items(), key=lambda kv: -kv[1]['lines'])[:45]:
    exts = sorted(((k[5:], v) for k, v in c.items() if k.startswith('lines.') and v), key=lambda kv: -kv[1])[:5]
    print(f"{t:<28} files={c['files']:>5} lines={c['lines']:>8} MB={c['bytes']/1048576:6.1f}  {exts}")

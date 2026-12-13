"""C# heuristics over the develop snapshot: dead/test-only types and methods,
duplicate type names, partial spread, large files, clones.
Name-based approximation: a token match counts as a reference."""
import os, re, sys, json, csv, collections, hashlib

ROOT, OUT = sys.argv[1], sys.argv[2]
SKIP = {'node_modules', 'bin', 'obj', '.git', 'dist'}

def area_of(rel):
    p = rel.split('/')
    if p[0] == 'backend':
        if p[1] == 'Features' and len(p) > 3:
            return 'backend/' + p[2]
        if p[1] in ('Shared', 'Host'):
            return 'backend/' + p[1]
        return 'backend/(root)'
    if p[0] == 'contracts':
        return 'contracts/' + p[1]
    if p[0] == 'backend.Tests':
        return 'backend.Tests'
    return p[0]

def is_test(rel):
    top = rel.split('/')[0]
    return top.endswith('.Tests') or top == 'testsupport' or '/tests/' in rel.lower() or top in ('testdata',)

def strip_comments(s):
    s = re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group(0).count('\n'), s, flags=re.S)
    s = re.sub(r'(?m)//.*$', '', s)
    return s

files = {}
for dp, dns, fns in os.walk(ROOT):
    dns[:] = [d for d in dns if d not in SKIP]
    rel_dp = os.path.relpath(dp, ROOT).replace('\\', '/')
    if rel_dp.startswith('docs') or rel_dp.startswith('scripts') or rel_dp.startswith('companion') or rel_dp.startswith('tools/dependency-map'):
        continue
    for fn in fns:
        if fn.endswith('.cs'):
            rel = (rel_dp + '/' + fn) if rel_dp != '.' else fn
            raw = open(os.path.join(dp, fn), encoding='utf-8', errors='replace').read()
            files[rel] = (raw, strip_comments(raw))

# frontend tokens (for hub methods called by name from TS)
ts_tokens = set()
for dp, dns, fns in os.walk(os.path.join(ROOT, 'frontend', 'src')):
    for fn in fns:
        if fn.endswith('.ts'):
            ts_tokens.update(re.findall(r'[A-Za-z_]\w*', open(os.path.join(dp, fn), encoding='utf-8', errors='replace').read()))
# string tokens in json/yml/sh outside C# (reflection, config binding)
other_tokens = set()
for sub in ('backend/Policies', 'deploy', 'prompts', '.github', 'scripts'):
    for dp, dns, fns in os.walk(os.path.join(ROOT, sub)):
        for fn in fns:
            if os.path.splitext(fn)[1] in ('.json', '.yml', '.yaml', '.sh', '.md', '.py', '.mjs'):
                try:
                    other_tokens.update(re.findall(r'[A-Za-z_]\w*', open(os.path.join(dp, fn), encoding='utf-8', errors='replace').read()))
                except Exception:
                    pass

TOK = re.compile(r'[A-Za-z_]\w*')
tok_files = collections.defaultdict(dict)   # token -> {file: count}
for rel, (raw, code) in files.items():
    c = collections.Counter(TOK.findall(code))
    for t, n in c.items():
        tok_files[t][rel] = n

TYPE_RE = re.compile(r'^[ \t]*(?:\[[^\]\n]*\][ \t]*)*((?:(?:public|internal|private|protected|static|sealed|abstract|partial|readonly|file|unsafe|new|ref)\s+)*)(class|record\s+struct|record\s+class|record|struct|interface|enum)\s+([A-Za-z_]\w*)', re.M)
CTOR_RE_T = r'(?:public|private|protected|internal|static)\s+{n}\s*\('
METHOD_RE = re.compile(r'^[ \t]*((?:(?:public|private|protected|internal|static|virtual|override|abstract|async|sealed|new|extern|unsafe|partial|readonly)\s+)+)(?:[\w<>\[\],.?()]+(?:<[^;{}=]*?>)?\??\s+)(?:[\w.]+\.)?([A-Za-z_]\w*)\s*(?:<[^>()]*>)?\s*\(', re.M)
IFACE_METHOD_RE = re.compile(r'^[ \t]*(?:[\w<>\[\],.?]+(?:<[^;{}=]*?>)?\??\s+)([A-Za-z_]\w*)\s*(?:<[^>()]*>)?\s*\([^;{}]*\)\s*;', re.M)

types = collections.defaultdict(lambda: {'decl_files': set(), 'kinds': set(), 'partial': False, 'static': False, 'areas': set(), 'decl_count': 0})
file_methods = collections.defaultdict(list)
methods = []   # (name, file, line, modifiers)
for rel, (raw, code) in files.items():
    for m in TYPE_RE.finditer(code):
        mods, kind, name = m.group(1), m.group(2), m.group(3)
        t = types[name]
        t['decl_files'].add(rel); t['kinds'].add(kind.split()[0]); t['areas'].add(area_of(rel)); t['decl_count'] += 1
        if 'partial' in mods: t['partial'] = True
        if 'static' in mods: t['static'] = True
    for m in METHOD_RE.finditer(code):
        mods, name = m.group(1), m.group(2)
        if name in ('if', 'while', 'for', 'foreach', 'switch', 'return', 'using', 'catch', 'lock', 'nameof', 'typeof', 'new', 'await'):
            continue
        line = code.count('\n', 0, m.start()) + 1
        methods.append((name, rel, line, mods.split()))
        file_methods[rel].append(name)
    if re.search(r'\binterface\s+\w+', code):
        for m in IFACE_METHOD_RE.finditer(code):
            name = m.group(1)
            if name in ('return', 'await', 'throw', 'new'):
                continue
            line = code.count('\n', 0, m.start()) + 1
            methods.append((name, rel, line, ['interface']))

def count_ctor(name, rel):
    code = files[rel][1]
    return len(re.findall(CTOR_RE_T.format(n=re.escape(name)), code)) + len(re.findall(r'~' + re.escape(name) + r'\s*\(', code))

SKIP_TYPES = {'Program', 'Startup', 'AssemblyInfo', 'GlobalUsings'}
type_rows = []
for name, t in types.items():
    decl = t['decl_files']
    if all(is_test(f) for f in decl) or name in SKIP_TYPES:
        continue
    occ = tok_files.get(name, {})
    names_to_check = [name]
    if name.endswith('Attribute'):
        names_to_check.append(name[:-9])
    prod_refs, test_refs = set(), set()
    inself = 0
    for nm in names_to_check:
        for f, n in tok_files.get(nm, {}).items():
            if f in decl:
                if nm == name:
                    inself += n
                else:
                    inself += n
            elif is_test(f):
                test_refs.add(f)
            else:
                prod_refs.add(f)
    inself -= t['decl_count'] + sum(count_ctor(name, f) for f in decl)
    ext_via_methods = False
    if not prod_refs and t['static']:
        for f in decl:
            for mn in set(file_methods[f]):
                o = tok_files.get(mn, {})
                if any((g not in decl) and not is_test(g) for g in o):
                    ext_via_methods = True; break
    in_ts = name in ts_tokens
    in_other = name in other_tokens
    if prod_refs or ext_via_methods:
        status = 'used'
    elif inself > 0:
        status = 'self-only'
    elif test_refs:
        status = 'test-only'
    else:
        status = 'unreferenced'
    if status in ('test-only', 'unreferenced') and (in_ts or in_other):
        status += '?name-elsewhere'
    lines = sum(files[f][0].count('\n') for f in decl) if len(decl) == 1 else None
    type_rows.append(dict(type=name, kind='/'.join(sorted(t['kinds'])), status=status, areas=';'.join(sorted(t['areas'])),
                          files=';'.join(sorted(decl)), prod_ref_files=len(prod_refs), test_ref_files=len(test_refs),
                          in_file_uses=inself, file_lines=lines or ''))

with open(os.path.join(OUT, 'cs-types.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(type_rows[0].keys())); w.writeheader(); w.writerows(type_rows)

st = collections.Counter(r['status'] for r in type_rows)
print('types (prod):', len(type_rows), dict(st))
by_area = collections.defaultdict(collections.Counter)
for r in type_rows:
    for a in r['areas'].split(';'):
        by_area[a][r['status']] += 1
print('\nper area: unreferenced / test-only / total')
for a, c in sorted(by_area.items(), key=lambda kv: -(kv[1]['unreferenced'] + kv[1]['test-only'])):
    tot = sum(c.values())
    if c['unreferenced'] + c['test-only'] >= 3:
        print(f"  {a:<38} {c['unreferenced']:>4} {c['test-only']:>4} / {tot}")

# ---- methods
SKIP_M = {'Main', 'Dispose', 'DisposeAsync', 'ToString', 'Equals', 'GetHashCode', 'ExecuteAsync', 'StartAsync', 'StopAsync',
          'Configure', 'ConfigureServices', 'InvokeAsync', 'Invoke', 'OnConnectedAsync', 'OnDisconnectedAsync', 'Initialize',
          'Execute', 'CompareTo', 'Deconstruct', 'GetEnumerator', 'Read', 'Write', 'CanConvert', 'PrintMembers', 'Validate',
          'BindAsync', 'TryParse', 'Handle', 'HandleAsync', 'HandleRequirementAsync', 'Matches', 'Clone', 'Create'}
decls_per_name = collections.Counter(m[0] for m in methods)
mrows = []
for name, rel, line, mods in methods:
    if is_test(rel) or 'override' in mods or name in SKIP_M or name.startswith('op_'):
        continue
    occ = tok_files.get(name, {})
    total = sum(occ.values())
    refs = total - decls_per_name[name]
    if refs > 0:
        # reference only in tests?
        prod = sum(n for f, n in occ.items() if not is_test(f))
        prod_refs = prod - sum(1 for m in methods if m[0] == name and not is_test(m[1])) if False else None
        continue
    if name in ts_tokens:
        continue
    mrows.append(dict(method=name, file=rel, line=line, area=area_of(rel), modifiers=' '.join(mods)))

# test-only methods: occurrences outside declarations only in test files
decl_files_by_name = collections.defaultdict(collections.Counter)
for name, rel, line, mods in methods:
    decl_files_by_name[name][rel] += 1
tmrows = []
for name, rel, line, mods in methods:
    if is_test(rel) or 'override' in mods or name in SKIP_M:
        continue
    occ = tok_files.get(name, {})
    prod_extra = sum(n - decl_files_by_name[name].get(f, 0) for f, n in occ.items() if not is_test(f))
    test_extra = sum(n - decl_files_by_name[name].get(f, 0) for f, n in occ.items() if is_test(f))
    if prod_extra <= 0 and test_extra > 0 and name not in ts_tokens:
        tmrows.append(dict(method=name, file=rel, line=line, area=area_of(rel), test_uses=test_extra))

for nm, rows_ in (('cs-methods-unreferenced.csv', mrows), ('cs-methods-test-only.csv', tmrows)):
    with open(os.path.join(OUT, nm), 'w', newline='', encoding='utf-8') as f:
        if rows_:
            w = csv.DictWriter(f, fieldnames=list(rows_[0].keys())); w.writeheader(); w.writerows(rows_)
print('\nmethods scanned (prod):', sum(1 for m in methods if not is_test(m[1])), 'unreferenced:', len(mrows), 'test-only:', len(tmrows))
ma = collections.Counter(r['area'] for r in mrows); mt = collections.Counter(r['area'] for r in tmrows)
for a in sorted(set(ma) | set(mt), key=lambda a: -(ma[a] + mt[a]))[:30]:
    print(f"  {a:<38} unref={ma[a]:>4} test-only={mt[a]:>4}")

# ---- duplicate simple type names across projects
dups = []
for name, t in types.items():
    projs = set()
    for f in t['decl_files']:
        if is_test(f):
            continue
        a = area_of(f)
        projs.add(a.split('/')[0] if not a.startswith('contracts') else a)
    if len(projs) >= 2 and t['kinds'] - {'interface'}:
        dups.append((name, sorted(projs), sorted(t['decl_files'])))
with open(os.path.join(OUT, 'cs-dup-type-names.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['type', 'projects', 'files'])
    for d in sorted(dups):
        w.writerow([d[0], ';'.join(d[1]), ';'.join(d[2])])
pair = collections.Counter()
for name, projs, fs in dups:
    for i in range(len(projs)):
        for j in range(i + 1, len(projs)):
            pair[(projs[i], projs[j])] += 1
print('\nsame type name declared in several projects (prod):', len(dups))
for (a, b), n in pair.most_common(15):
    print(f"  {a} <-> {b}: {n}")

# ---- partial spread, large files
partial_spread = sorted(((n, len(t['decl_files'])) for n, t in types.items() if t['partial'] and len(t['decl_files']) > 1), key=lambda x: -x[1])
print('\npartial types over most files:', partial_spread[:15])
json.dump(partial_spread, open(os.path.join(OUT, 'cs-partial-spread.json'), 'w'))
big = sorted(((rel, raw.count('\n') + 1) for rel, (raw, _) in files.items()), key=lambda x: -x[1])
with open(os.path.join(OUT, 'cs-file-sizes.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['file', 'lines', 'area', 'test']); [w.writerow([r, n, area_of(r), int(is_test(r))]) for r, n in big]
prod_big = [b for b in big if not is_test(b[0])]
print('\nlargest prod files:')
for r, n in prod_big[:25]:
    print(f'  {n:>6} {r}')
hist = collections.Counter()
for r, n in prod_big:
    hist['>3000' if n > 3000 else '>1500' if n > 1500 else '>800' if n > 800 else '>400' if n > 400 else '<=400'] += 1
print('size histogram prod:', dict(hist))
tb = [b for b in big if is_test(b[0])]
th = collections.Counter('>3000' if n > 3000 else '>1500' if n > 1500 else '>800' if n > 800 else '<=800' for r, n in tb)
print('size histogram tests:', dict(th), 'largest test:', tb[:5])

"""Frontend import graph, orphan files, test-only files, unused exports."""
import os, re, sys, csv, json, collections

ROOT, OUT = sys.argv[1], sys.argv[2]
FE = os.path.join(ROOT, 'frontend')
ALIAS = {'@studio/ui': 'projects/studio-ui/src/public-api.ts', '@studio/ui/': 'projects/studio-ui/src/'}

ts = {}
for base in ('src', 'projects', 'e2e'):
    for dp, dns, fns in os.walk(os.path.join(FE, base)):
        dns[:] = [d for d in dns if d not in ('node_modules', 'dist')]
        for fn in fns:
            if fn.endswith('.ts'):
                rel = os.path.relpath(os.path.join(dp, fn), FE).replace('\\', '/')
                ts[rel] = open(os.path.join(dp, fn), encoding='utf-8', errors='replace').read()

def is_spec(rel):
    return rel.endswith('.spec.ts') or rel.startswith('e2e/') or '/testing/' in rel or rel.startswith('src/testing') or rel.startswith('src/test-')

def group(rel):
    p = rel.split('/')
    if p[0] == 'src' and len(p) > 2 and p[1] == 'app':
        if p[2] == 'features' and len(p) > 4:
            return 'features/' + p[3]
        if p[2] in ('components',) and len(p) > 4:
            return 'components'
        return p[2] if len(p) > 3 else 'app-root'
    if p[0] == 'src' and p[1] == 'mockups':
        return 'mockups/' + p[2]
    if p[0] == 'projects':
        return 'projects/' + p[1]
    if p[0] == 'e2e':
        return 'e2e'
    return p[0] + '/' + (p[1] if len(p) > 1 else '')

IMP = re.compile(r'''(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]''')
def resolve(src, spec):
    if spec.startswith('@studio/ui'):
        if spec == '@studio/ui':
            return ALIAS['@studio/ui']
        cand = 'projects/studio-ui/src/' + spec[len('@studio/ui/'):]
    elif spec.startswith('.'):
        cand = os.path.normpath(os.path.join(os.path.dirname(src), spec)).replace('\\', '/')
    else:
        return None
    for c in (cand, cand + '.ts', cand + '/index.ts', cand + '/public-api.ts'):
        if c in ts:
            return c
    return '?' + cand

imports = collections.defaultdict(set)
importers = collections.defaultdict(set)
unresolved = []
for rel, txt in ts.items():
    for m in IMP.finditer(txt):
        r = resolve(rel, m.group(1))
        if r is None:
            continue
        if r.startswith('?'):
            unresolved.append((rel, m.group(1)))
            continue
        imports[rel].add(r); importers[r].add(rel)

ENTRY = re.compile(r'(^src/main\.ts$|^src/app/app\.(config|routes|ts)\.?.*|^src/mockups/[^/]+/main\.ts$|/main\.ts$|public-api\.ts$|^src/dev-mode\.ts$|\.config\.ts$|^projects/studio-ui-catalogue/)')
orphans, test_only = [], []
for rel in ts:
    if is_spec(rel) or ENTRY.search(rel):
        continue
    imps = importers.get(rel, set())
    if not imps:
        orphans.append(rel)
    elif all(is_spec(i) for i in imps):
        test_only.append(rel)

# transitively dead: files reachable only from orphans
reach = set()
stack = [r for r in ts if ENTRY.search(r) and not is_spec(r) and not r.startswith('src/mockups')]
while stack:
    r = stack.pop()
    if r in reach:
        continue
    reach.add(r)
    stack.extend(imports.get(r, ()))
unreachable_app = [r for r in ts if not is_spec(r) and r.startswith('src/app') and r not in reach]

def lines(rel):
    return ts[rel].count('\n') + 1

# group edges
edges = collections.Counter()
for a, bs in imports.items():
    if is_spec(a):
        continue
    for b in bs:
        ga, gb = group(a), group(b)
        if ga != gb:
            edges[(ga, gb)] += 1
gl = collections.Counter(); gf = collections.Counter(); gs = collections.Counter()
for rel in ts:
    g = group(rel)
    if is_spec(rel):
        gs[g] += lines(rel)
    else:
        gl[g] += lines(rel); gf[g] += 1

# feature-to-feature cycles
feat_edges = {(a, b): n for (a, b), n in edges.items() if a.startswith('features/') and b.startswith('features/')}
adj = collections.defaultdict(set)
for (a, b) in feat_edges:
    adj[a].add(b)
index, low, onst, st, sccs = {}, {}, set(), [], []
counter = [0]
def strong(v):
    index[v] = low[v] = counter[0]; counter[0] += 1; st.append(v); onst.add(v)
    for w in adj[v]:
        if w not in index:
            strong(w); low[v] = min(low[v], low[w])
        elif w in onst:
            low[v] = min(low[v], index[w])
    if low[v] == index[v]:
        comp = []
        while True:
            w = st.pop(); onst.discard(w); comp.append(w)
            if w == v:
                break
        if len(comp) > 1:
            sccs.append(sorted(comp))
sys.setrecursionlimit(10000)
for v in list(adj):
    if v not in index:
        strong(v)

# unused exports (token-based over all TS + HTML templates)
alltext_tokens = collections.Counter()
for rel, txt in ts.items():
    for t in set(re.findall(r'[A-Za-z_$][\w$]*', txt)):
        alltext_tokens[t] += 1
EXP = re.compile(r'^export\s+(?:default\s+)?(?:abstract\s+)?(?:declare\s+)?(?:async\s+)?(class|interface|type|const|function|enum|let)\s+([A-Za-z_$][\w$]*)', re.M)
unused_exports = []
for rel, txt in ts.items():
    if is_spec(rel) or rel.startswith('src/mockups') or rel.startswith('projects/studio-ui-catalogue'):
        continue
    for m in EXP.finditer(txt):
        name = m.group(2)
        own = len(re.findall(r'\b' + re.escape(name) + r'\b', txt))
        others = alltext_tokens[name] - 1
        if others <= 0:
            unused_exports.append((rel, m.group(1), name, 'nowhere' if own <= 1 else 'only-own-file'))

# components: selector usage in templates
html = {}
for dp, dns, fns in os.walk(os.path.join(FE, 'src')):
    for fn in fns:
        if fn.endswith('.html'):
            html[os.path.relpath(os.path.join(dp, fn), FE).replace('\\', '/')] = open(os.path.join(dp, fn), encoding='utf-8', errors='replace').read()
alltemplates = '\n'.join(html.values()) + '\n'.join(re.findall(r'template:\s*`([^`]*)`', '\n'.join(t for r, t in ts.items() if not is_spec(r)), re.S))
routes_text = '\n'.join(t for r, t in ts.items() if 'routes' in r or 'loadComponent' in t)
comp_rows = []
for rel, txt in ts.items():
    if is_spec(rel):
        continue
    for m in re.finditer(r"@Component\(\{[^@]*?selector:\s*'([^']+)'[^@]*?\}\)\s*export\s+class\s+(\w+)", txt, re.S):
        sel, cls = m.group(1), m.group(2)
        used_tpl = re.search(r'<' + re.escape(sel) + r'[\s>/]', alltemplates) is not None
        routed = cls in routes_text
        comp_rows.append((rel, sel, cls, used_tpl, routed, len(importers.get(rel, ()))))

res = dict(ts_files=len(ts), spec_files=sum(1 for r in ts if is_spec(r)), unresolved=len(unresolved),
           orphans=len(orphans), orphan_lines=sum(lines(r) for r in orphans), test_only=len(test_only),
           test_only_lines=sum(lines(r) for r in test_only), unreachable_app=len(unreachable_app),
           unreachable_app_lines=sum(lines(r) for r in unreachable_app), unused_exports=len(unused_exports),
           components=len(comp_rows), components_not_in_template_or_route=sum(1 for c in comp_rows if not c[3] and not c[4]),
           feature_sccs=sccs)
json.dump(res, open(os.path.join(OUT, 'fe-summary.json'), 'w'), indent=1)
print(json.dumps({k: v for k, v in res.items() if k != 'feature_sccs'}, indent=1))
print('feature cycles:', [len(s) for s in sccs], sccs[:3])
with open(os.path.join(OUT, 'fe-groups.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['group', 'files', 'lines', 'spec_lines', 'imports_out_groups', 'imported_by_groups'])
    outg = collections.Counter(a for (a, b) in edges); ing = collections.Counter(b for (a, b) in edges)
    for g in sorted(set(gl) | set(gs), key=lambda g: -gl[g]):
        w.writerow([g, gf[g], gl[g], gs[g], outg[g], ing[g]])
with open(os.path.join(OUT, 'fe-edges.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['from', 'to', 'imports']); [w.writerow([a, b, n]) for (a, b), n in edges.most_common()]
with open(os.path.join(OUT, 'fe-dead.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['file', 'kind', 'lines'])
    for r in sorted(orphans): w.writerow([r, 'not-imported', lines(r)])
    for r in sorted(test_only): w.writerow([r, 'imported-only-by-tests', lines(r)])
    for r in sorted(set(unreachable_app) - set(orphans) - set(test_only)): w.writerow([r, 'unreachable-from-entry', lines(r)])
with open(os.path.join(OUT, 'fe-unused-exports.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['file', 'kind', 'name', 'state']); w.writerows(unused_exports)
with open(os.path.join(OUT, 'fe-components.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['file', 'selector', 'class', 'in_template', 'in_routes', 'importers']); w.writerows(comp_rows)
print('\norphans (not imported):')
for r in sorted(orphans, key=lambda r: -lines(r))[:40]:
    print(f'  {lines(r):>5} {r}')
print('\ntest-only:')
for r in sorted(test_only, key=lambda r: -lines(r))[:25]:
    print(f'  {lines(r):>5} {r}')
print('\nunreachable from app entry (excluding the above), top:')
for r in sorted(set(unreachable_app) - set(orphans) - set(test_only), key=lambda r: -lines(r))[:25]:
    print(f'  {lines(r):>5} {r}')
print('\ngroup sizes:')
for g in sorted(gl, key=lambda g: -gl[g])[:30]:
    print(f'  {g:<40} files={gf[g]:>4} lines={gl[g]:>6} spec={gs[g]:>6}')
print('\ntop cross-group edges:')
for (a, b), n in edges.most_common(30):
    print(f'  {n:>4} {a} -> {b}')
print('\nunresolved sample', unresolved[:10])

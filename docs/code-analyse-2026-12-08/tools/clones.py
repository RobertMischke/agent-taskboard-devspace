"""Line-window clone detector (jscpd-like) over normalized significant lines."""
import os, re, sys, csv, json, collections, hashlib

ROOT, OUT = sys.argv[1], sys.argv[2]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 10
SKIP = {'node_modules', 'bin', 'obj', '.git', 'dist', 'docs', 'companion'}
TRIVIAL = re.compile(r'^(?:[{}()\[\];,]+|\}\);?|\]\);?|else|try|finally|return;|break;|continue;|default:|\*/|/\*\*?|\*.*|//.*|#region.*|#endregion.*|using [\w.]+;|import .*;?|export \{.*|namespace [\w.]+;?|\[Fact\]|\[Theory\]|\[TestMethod\]|@Component\(\{|\}\)\s*export class.*|</?(div|span|ng-container|ng-template)>)$')

def group_of(rel):
    p = rel.split('/')
    if p[0] == 'backend' and len(p) > 3 and p[1] == 'Features':
        return 'backend/' + p[2]
    if p[0] == 'backend':
        return 'backend/' + p[1]
    if p[0] == 'frontend':
        if len(p) > 4 and p[1] == 'src' and p[2] == 'app':
            if p[3] in ('features', 'components') and len(p) > 5:
                return 'fe/' + p[3] + '/' + p[4]
            return 'fe/' + p[3]
        if p[1] == 'projects' and len(p) > 2:
            return 'fe/projects/' + p[2]
        return 'fe/' + p[1]
    if p[0] == 'contracts':
        return 'contracts/' + p[1]
    return p[0]

def kind(rel):
    if rel.endswith('.cs'):
        return 'cs-test' if (rel.split('/')[0].endswith('.Tests') or rel.startswith('testsupport')) else 'cs'
    if rel.endswith('.ts'):
        if rel.startswith('frontend/e2e') or rel.endswith('.spec.ts') or '/testing/' in rel:
            return 'ts-test'
        return 'ts'
    if rel.endswith('.html') and rel.startswith('frontend/'):
        return 'html'
    if rel.endswith('.scss') and rel.startswith('frontend/'):
        return 'scss'
    if rel.endswith(('.mjs', '.js', '.cjs', '.py', '.sh')) and not rel.startswith('frontend/src'):
        return 'script'
    return None

def norm(line):
    s = line.strip()
    s = re.sub(r'\s+', ' ', s)
    return s

files = {}
for dp, dns, fns in os.walk(ROOT):
    dns[:] = [d for d in dns if d not in SKIP]
    for fn in fns:
        rel = os.path.relpath(os.path.join(dp, fn), ROOT).replace('\\', '/')
        k = kind(rel)
        if not k:
            continue
        try:
            raw = open(os.path.join(dp, fn), encoding='utf-8', errors='replace').read()
        except Exception:
            continue
        if len(raw) > 3_000_000:
            continue
        sig = []
        for i, ln in enumerate(raw.split('\n')):
            n = norm(ln)
            if len(n) < 4 or TRIVIAL.match(n):
                continue
            sig.append((n, i + 1))
        files[rel] = (k, sig, raw.count('\n') + 1)

index = collections.defaultdict(list)
for rel, (k, sig, _) in files.items():
    for i in range(len(sig) - W + 1):
        h = hashlib.blake2b('\n'.join(s for s, _ in sig[i:i + W]).encode(), digest_size=8).digest()
        index[(k if k != 'cs-test' else 'cs-test', h)].append((rel, i))

dup_mark = {rel: set() for rel in files}
pair_windows = collections.Counter()
groups = []
for (k, h), locs in index.items():
    distinct_files = {r for r, _ in locs}
    if len(locs) < 2:
        continue
    # same-file overlapping windows are not clones
    if len(distinct_files) == 1:
        idxs = sorted(i for _, i in locs)
        if all(b - a < W for a, b in zip(idxs, idxs[1:])):
            continue
    for r, i in locs:
        sig = files[r][1]
        for j in range(i, i + W):
            dup_mark[r].add(sig[j][1])
    fl = sorted(distinct_files)
    for a in range(len(fl)):
        for b in range(a + 1, len(fl)):
            pair_windows[(fl[a], fl[b])] += 1
    groups.append((k, len(locs), locs))

per_kind = collections.defaultdict(lambda: [0, 0])
per_group = collections.defaultdict(lambda: [0, 0, 0])
file_rows = []
for rel, (k, sig, total) in files.items():
    d = len(dup_mark[rel])
    s = len(sig)
    per_kind[k][0] += d; per_kind[k][1] += s
    g = group_of(rel)
    per_group[(k, g)][0] += d; per_group[(k, g)][1] += s; per_group[(k, g)][2] += 1
    file_rows.append((rel, k, s, d, round(d / s, 3) if s else 0))

print(f'window = {W} significant lines')
for k, (d, s) in sorted(per_kind.items()):
    print(f'  {k:<8} duplicated significant lines {d:>8} of {s:>8} = {d / s * 100:5.1f} %')

with open(os.path.join(OUT, f'clones-files-w{W}.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['file', 'kind', 'sig_lines', 'dup_lines', 'ratio']); w.writerows(sorted(file_rows, key=lambda r: -r[3]))
with open(os.path.join(OUT, f'clones-groups-w{W}.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['kind', 'group', 'files', 'sig_lines', 'dup_lines', 'ratio'])
    for (k, g), (d, s, n) in sorted(per_group.items(), key=lambda kv: -kv[1][0]):
        w.writerow([k, g, n, s, d, round(d / s, 3) if s else 0])

# file pairs, with group pairs
pair_rows = []
for (a, b), n in pair_windows.most_common():
    pair_rows.append((a, b, n, group_of(a), group_of(b)))
with open(os.path.join(OUT, f'clones-pairs-w{W}.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['file_a', 'file_b', 'shared_windows', 'group_a', 'group_b']); w.writerows(pair_rows)

gp = collections.Counter()
for a, b, n, ga, gb in pair_rows:
    if ga != gb:
        gp[tuple(sorted((ga, gb)))] += n
print('\ncross-group clone windows (top 25):')
for (a, b), n in gp.most_common(25):
    print(f'  {n:>6}  {a} <-> {b}')
print('\ntop file pairs by shared windows (prod, cross-file):')
c = 0
for a, b, n, ga, gb in pair_rows:
    if files[a][0] in ('cs', 'ts', 'script', 'html', 'scss'):
        print(f'  {n:>5}  {a}  <->  {b}')
        c += 1
        if c >= 45:
            break
print('\ntop groups by duplicated lines (prod):')
for (k, g), (d, s, n) in sorted(per_group.items(), key=lambda kv: -kv[1][0]):
    if k in ('cs', 'ts', 'html', 'scss', 'script') and d > 400:
        print(f'  {k:<6} {g:<45} {d:>6} / {s:>7} = {d / s * 100:5.1f} %')

import csv, re, sys, difflib, os, collections
ROOT, OUT = sys.argv[1], sys.argv[2]
def body(path, name):
    s = open(os.path.join(ROOT, path), encoding='utf-8', errors='replace').read()
    m = re.search(r'\b(class|record|struct|interface|enum)\s+' + re.escape(name) + r'\b', s)
    if not m: return ''
    i = m.start(); depth = 0; j = i; started = False
    while j < len(s):
        c = s[j]
        if c == '{': depth += 1; started = True
        elif c == '}':
            depth -= 1
            if started and depth == 0: return s[i:j+1]
        elif c == ';' and not started: return s[i:j+1]
        j += 1
    return s[i:]
rows = []
for r in csv.DictReader(open(os.path.join(OUT, 'cs-dup-type-names.csv'), encoding='utf-8')):
    fs = [f for f in r['files'].split(';') if not ('.Tests/' in f or f.startswith('testsupport'))]
    bodies = [(f, body(f, r['type'])) for f in fs]
    norm = [(f, re.sub(r'\s+', ' ', b)) for f, b in bodies]
    best = 0; pair = None
    for i in range(len(norm)):
        for j in range(i+1, len(norm)):
            if norm[i][0].split('/')[0] == norm[j][0].split('/')[0]: continue
            a, b = norm[i][1], norm[j][1]
            ratio = difflib.SequenceMatcher(None, a, b, autojunk=False).ratio() if len(a) + len(b) < 60000 else difflib.SequenceMatcher(None, a[:20000], b[:20000]).quick_ratio()
            if ratio > best: best, pair = ratio, (norm[i][0], norm[j][0], len(bodies[i][1].splitlines()), len(bodies[j][1].splitlines()))
    rows.append((r['type'], r['projects'], round(best, 2), pair))
rows.sort(key=lambda x: -x[2])
buckets = collections.Counter('>=0.9' if x[2] >= .9 else '0.6-0.9' if x[2] >= .6 else '<0.6' for x in rows)
print(buckets)
with open(os.path.join(OUT, 'cs-dup-type-similarity.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['type', 'projects', 'similarity', 'file_a', 'file_b', 'lines_a', 'lines_b'])
    for t, p, s, pr in rows:
        w.writerow([t, p, s] + (list(pr) if pr else ['', '', '', '']))
for t, p, s, pr in rows[:70]:
    print(f"{s:4} {t:<45} {pr[0] if pr else ''} | {pr[1] if pr else ''} ({pr[2] if pr else ''}/{pr[3] if pr else ''})")

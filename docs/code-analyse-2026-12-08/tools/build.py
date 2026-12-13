"""Assemble the code analysis page from fragments and generated tables."""
import csv, html, json, math, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, 'page')
OUT = os.path.join(ROOT, 'out')
SRC = os.path.join(ROOT, 'src')
TARGET = sys.argv[1]
DATEI = 'docs/erklaert/code-analyse-agt-dev-2026-12-08.html'


def de(n):
    return f'{n:,}'.replace(',', '.')


def rd(name):
    return open(os.path.join(PAGE, name), encoding='utf-8').read()


# ---------- matrix ----------
COLS = ['Host', 'Runner', 'Pipeline', 'Tasks', 'Git', 'Review', 'Projects', 'Security', 'Cli', 'Operator', 'Registry', 'Diagnostics', 'Shared']
M = """Host        -   5   4   7   4   2   3   7   4   2   9   4   5
Runner      5   -  62  89  22  10  27  14  18   2  16  36 146
Pipeline    8  77   -  87  66   3  33  11   7   2  19  83 154
Tasks       0  58  40   -  45   9  23  36  21  13  42  34 156
Git         2   8  17  18   -   2   8   1   1   0   5  24  25
Review      0  12  13  15   3   -   4   2   7   0   1   3  21
Projects    3  10  12  23   8   0   -  10   3   2  10   5  37
Security    2   7   2   6   0   1   2   -   1   9   9   6  27
Cli         2   7   6   4   0   0   5  15   -   4   1  28  36
Operator    5  27  16  24   1   5   7  31  11   -  17   5  37
Registry    1   4   0   5   5   0   6  10   0   0   -   4  20
Diagnostics 0   4   3   3   1   1   1   6   1   0   1   -   5
Shared      0   3   3   4   2   2   0   0   0   1   1   1   -"""
grid = {}
for line in M.splitlines():
    p = line.split()
    grid[p[0]] = [None if x == '-' else int(x) for x in p[1:]]
assert list(grid) == COLS
mx = max(v for r in grid.values() for v in r if v is not None)


def matrix():
    h = ['<div class="scroll"><table class="heat big"><thead><tr><th>benutzt →</th>']
    h += [f'<th class="v">{c}</th>' for c in COLS]
    h.append('</tr></thead><tbody>')
    for i, r in enumerate(COLS):
        h.append(f'<tr><th scope="row">{r}</th>')
        for j, c in enumerate(COLS):
            v = grid[r][j]
            if v is None:
                h.append('<td class="h diag"></td>')
                continue
            back = grid[c][i]
            mut = v >= 10 and back is not None and back >= 10
            pct = 0 if v == 0 else round(10 + 75 * math.sqrt(v / mx))
            style = f'background:color-mix(in srgb,var(--kV) {pct}%,transparent)'
            if pct > 50:
                style += ';color:#fff'
            cls = 'h mut' if mut else 'h'
            tip = f'{r} benutzt {c}: {v} Dateien' + (f'; umgekehrt {back}' if back is not None else '')
            h.append(f'<td class="{cls}" style="{style}" title="{tip}">{v}</td>')
        h.append('</tr>')
    h.append('</tbody></table></div>')
    return ''.join(h)


# ---------- areas ----------
area_rows = {r['area']: r for r in csv.DictReader(open(os.path.join(SRC, 'docs/backend-cut-plan/data/areas.csv'), encoding='utf-8'))}
desc = json.load(open(os.path.join(OUT, 'area-desc.json'), encoding='utf-8'))


def area_dir(a):
    if a in ('Shared', 'Host'):
        return os.path.join(SRC, 'backend', a)
    return os.path.join(SRC, 'backend', 'Features', a)


def count(a):
    n = f = 0
    for dp, _, fs in os.walk(area_dir(a)):
        for x in fs:
            if x.endswith('.cs'):
                f += 1
                n += sum(1 for _ in open(os.path.join(dp, x), encoding='utf-8', errors='replace'))
    return n, f


GROUPS = [
    ('Kern-Zyklus: auch bei 10 Dateien je Kante noch zyklisch', ['Runner', 'Pipeline', 'Tasks', 'Git', 'Projects', 'Operator', 'Review', 'Tokens']),
    ('Plattform: Zusammensetzung, Querschnitt, Infrastruktur', ['Host', 'Shared', 'Diagnostics', 'Security', 'Secrets', 'Registry', 'Configuration', 'Bus', 'Prompts', 'Cli', 'Clients', 'TaskAccess', 'Projection', 'Runtime', 'State']),
    ('Kleinbereiche unter 600 Zeilen', ['Conversation', 'Admin', 'HostSetup', 'GeneratedFiles', 'ExecutionPreparation', 'DemoReplay', 'AdHoc', 'RegressionRadar', 'Proposals', 'Companion', 'Persistence']),
]
used = {a for _, g in GROUPS for a in g}
rest = [a for a in area_rows if a not in used]
GROUPS.insert(2, ('Fachbereiche', rest))

REFS = {
    'Runner': 'O4 V1 V2 D1 D2 D3', 'Pipeline': 'O6 V1 D2 T4', 'Tasks': 'O5 V1 V2 V6', 'Git': 'V1 T4',
    'Projects': 'O6', 'Review': 'O4', 'Host': 'O8 D1 V3', 'Shared': 'O7 D3', 'Security': 'O6 O7',
    'Registry': 'O6 V4', 'Configuration': 'V8', 'Cli': 'D5 D6 V4', 'TaskAccess': 'V6', 'Runtime': 'V4',
    'State': 'V4', 'Docs': 'O6 V4', 'Analysis': 'D4', 'Drift': 'D4 O7', 'Management': 'D5 D6 V4',
    'Quota': 'D5 V4 T3', 'Companion': 'T1', 'ProjectChat': 'T3', 'Admin': 'O7 T3', 'Conversation': 'O7 T3',
    'HostSetup': 'O7', 'GeneratedFiles': 'O7', 'ExecutionPreparation': 'O7', 'DemoReplay': 'O7',
    'RegressionRadar': 'O7', 'Proposals': 'O7', 'Areas': 'O7 V4', 'Tags': 'O7', 'Design': 'O7',
    'Persistence': 'D5', 'Connector': 'D5 V8', 'Telemetry': 'V8', 'Supervisor': 'D5 V8', 'Watcher': 'D5',
    'Orchestrator': 'V4', 'Clients': 'D5', 'Secrets': 'D5', 'GitHubApp': 'D5', 'Tokens': 'D5',
    'AdHoc': 'O7 D5', 'Magazine': 'D5', 'Deploy': 'D5', 'Operator': 'D5', 'Prompts': 'D5',
}
ROLE = {'library': 'wird benutzt', 'consumer': 'benutzt', 'mixed': 'beides'}


def md(t):
    t = html.unescape(t)
    t = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', t)
    t = t.replace('**', '')
    parts = t.split('`')
    out = []
    for i, p in enumerate(parts):
        p = html.escape(p, quote=False)
        out.append(f'<code>{p}</code>' if i % 2 else p)
    if len(parts) % 2 == 0:  # unbalanced backtick
        out = [html.escape(t.replace('`', ''), quote=False)]
    return ''.join(out)


def links(s):
    return ' '.join(f'<a href="#f-{x}">{x}</a>' for x in s.split())


def areas():
    rows, total = [], 0
    h = ['<div class="scroll"><table class="stack big"><thead><tr><th>ID</th><th>Bereich</th><th>macht</th>'
         '<th class="n">Zeilen</th><th class="n">Dateien</th><th>Rolle</th><th class="n">eingehend</th>'
         '<th class="n">ausgehend</th><th class="n">Karten 4 Wo.</th><th>Befunde</th></tr></thead>']
    for title, group in GROUPS:
        data = []
        for a in group:
            n, f = count(a)
            total += n
            data.append((n, f, a))
        data.sort(reverse=True)
        gl = sum(d[0] for d in data)
        h.append(f'<tbody class="grp"><tr class="gh"><td colspan="10" data-l="">{title} · {len(group)} Bereiche, {de(gl)} Zeilen</td></tr>')
        for n, f, a in data:
            r = area_rows[a]
            d = md(desc.get(a, [''])[0])
            h.append(
                f'<tr data-ref="B-{a}" data-title="Backend-Bereich {a}"><td class="id">B-{a}</td><td><b>{a}</b></td><td>{d}</td>'
                f'<td class="n">{de(n)}</td><td class="n">{f}</td><td>{ROLE.get(r["role"], r["role"])}</td>'
                f'<td class="n">{r["inbound_files"]}</td><td class="n">{r["outbound_files"]}</td>'
                f'<td class="n">{r["cards_4_weeks"]}</td><td class="refs">{links(REFS.get(a, ""))}</td></tr>')
        h.append('</tbody>')
    h.append('</table></div>')
    return ''.join(h), total


# ---------- features ----------
FREFS = {
    'task-detail': 'O11 V7', 'project-detail': 'O11 V7', 'board': 'V7', 'studio-shell': 'D7 V7',
    'shell': 'D7', 'concept-docs': 'V7', 'claude': 'V7', 'session-events': 'V7', 'visible-cli-task': 'V7',
}


def features():
    fs = json.load(open(os.path.join(OUT, 'fe-features.json'), encoding='utf-8'))
    h = ['<div class="scroll"><table class="stack big"><thead><tr><th>ID</th><th>Feature</th><th class="n">Code</th>'
         '<th class="n">Spec</th><th class="n">Dateien</th><th class="n">importiert von</th><th class="n">importiert</th>'
         '<th>Zyklus</th><th>Befunde</th></tr></thead><tbody>']
    for x in fs:
        f = x['f']
        refs = FREFS.get(f, '')
        if x['cyc']:
            refs = (refs + ' O10').strip()
        cyc = '<span class="pill n">im Zyklus</span>' if x['cyc'] else '<span class="mute">nein</span>'
        h.append(
            f'<tr data-ref="U-{f}" data-title="Frontend-Feature {f}"><td class="id">U-{f}</td><td><code>{f}</code></td>'
            f'<td class="n">{de(x["lines"])}</td><td class="n">{de(x["spec"])}</td><td class="n">{x["files"]}</td>'
            f'<td class="n">{x["inn"]}</td><td class="n">{x["out"]}</td><td>{cyc}</td><td class="refs">{links(refs)}</td></tr>')
    h.append('</tbody></table></div>')
    return ''.join(h), fs


at, total = areas()
ft, fs = features()
print('area lines total', total, 'features', len(fs), 'in cycle', sum(1 for x in fs if x['cyc']),
      'feature lines', sum(x['lines'] for x in fs))

body = ''.join(rd(f'c{i}.html') for i in range(1, 7))
body = body.replace('{{MATRIX}}', matrix()).replace('{{AREAS}}', at).replace('{{FEATURES}}', ft)
assert '{{' not in body

search = ('Hierarchischer Bericht über die Code-Basis eines Agenten-Studios: Systembild mit Komponenten und Abhängigkeiten, '
          'Tabellen aller Backend-Bereiche und Frontend-Features, eine Abhängigkeitsmatrix und Befunde zu Doppeltem, '
          'Organisation, totem Code und Verständlichkeit. Blöcke, Zeilen und Entscheidungsoptionen lassen sich anklicken '
          'und als Bezug für den Chat kopieren. Ähnlich einem Architektur-Review oder Code-Audit.')
head = ('<!DOCTYPE html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<title>Code-Analyse AGT dev</title>\n'
        f'<meta name="claude:search" content="{search}">\n<style>\n'
        + rd('base.css') + '\n' + rd('extra.css') + '\n</style>\n'
        "<script>new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})</script>\n"
        f'</head>\n<body data-datei="{DATEI}">\n')
doc = head + body + rd('tail.html') + '\n</body>\n</html>\n'
open(TARGET, 'w', encoding='utf-8', newline='\n').write(doc)
print('written', TARGET, len(doc))

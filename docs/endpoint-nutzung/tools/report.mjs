import fs from 'node:fs';
const [outMd, outCsv] = process.argv.slice(2);
const cls = JSON.parse(fs.readFileSync('classified2.json', 'utf8'));
const tierA = JSON.parse(fs.readFileSync('tierA.json', 'utf8'));
const strong = JSON.parse(fs.readFileSync('strong.json', 'utf8'));
const key = (r) => `${r.service} ${r.method} ${r.path}`;
const A = new Set(tierA.map(key));
const S = new Set(strong.map(key));
const mark = { 'tests-only': 'nur Tests', 'docs-or-catalog-only': 'nur Doku/Katalog', 'no-reference': 'kein Verweis' };
const label = {
  used: 'genutzt (voller Pfad im Aufrufer)',
  'used-weak': 'wahrscheinlich genutzt (Teilpfad)',
  'path-used-other-method': 'Pfad genutzt, diese Methode nicht gesehen',
  'server-internal': 'nur serverintern referenziert',
  'tests-only': 'nur in Tests',
  'docs-or-catalog-only': 'nur Doku oder Rechte-/Alias-Katalog',
  'no-reference': 'kein Verweis',
  unresolved: 'Pfad nicht statisch auflösbar',
};
const order = Object.keys(label);
const svcs = ['backend', 'task-server', 'operations-server', 'update-service', 'studio-bff', 'companion'];
let md = '';
md += '# AGT-Endpunkte: Nutzungsprüfung\n\n';
md += 'Stand: 06.12.2026, Code `origin/develop` 53108be9c9, Produktion v0.9.5-79fb2bfb4 auf runner-01.\n\n';
md += '## Methode\n\n';
md += '- Alle `Map{Get,Post,Put,Delete,Patch,Methods,Hub}`-Aufrufe in backend, task-server, operations-server, update-service, studio-bff und companion, mit aufgelösten `MapGroup`-Präfixen über Mapping-Methoden hinweg.\n';
md += '- Jede Route als Muster gegen die Aufrufer geprüft: Frontend (ohne Specs), Runner, übrige Komponenten, Skripte/Deploy/Tools (inkl. studio-op), Prompts und Skills, Operator-Werkzeuge (`~/.claude/orch-tools`, devspace/scripts, browser-qa). URL-Konstanten (`${BASE}/x`, `this.baseUrl`, Pfad-Hilfsfunktionen) werden eingesetzt. Tests, Doku und serverinterne Verweise zählen getrennt.\n';
md += '- Zweiter Prüfgang für Kandidaten: letztes Segment irgendwo URL-förmig? Dritter Prüfgang: Aufrufer mit variablem Segment (`/${action}`).\n';
md += '- Grenzen: rein statisch. Es gibt keine Zugriffsprotokolle (Caddy ohne `log`, API protokolliert nur langsame Task-Aufrufe, Container-Logs leben bis zum nächsten Deploy). Externe Aufrufer ohne Code im Repo (Browser-Redirects, Webhooks, Handaufrufe) sind nicht sichtbar.\n\n';
md += '## Zahlen\n\n| Klasse | ' + svcs.join(' | ') + ' | gesamt |\n|---|' + svcs.map(() => '---:').join('|') + '|---:|\n';
for (const c of order) {
  const row = svcs.map((s) => cls.filter((r) => r.service === s && r.cls === c).length);
  md += `| ${label[c]} | ${row.join(' | ')} | ${row.reduce((a, b) => a + b, 0)} |\n`;
}
const tot = svcs.map((s) => cls.filter((r) => r.service === s).length);
md += `| **Summe** | ${tot.join(' | ')} | ${tot.reduce((a, b) => a + b, 0)} |\n\n`;
md += '## Strukturbefunde\n\n';
md += '1. **Der eigenständige Task-Server läuft in Produktion nicht.** Auf runner-01 laufen `api` (nur `dotnet OrchestratorApi.dll`), `edge`, `frontend` und `orchestrator-engine`. Ohne konfigurierten `TaskServerPlaneProxy` mountet das Backend seine eigenen v1-Adapter (`MapsLocalV1`). Die 639 Routen aus `task-server/` sind in Produktion nicht gemountet; das Image wird nur in `deploy/compose/control-plane` und im Release-Skript benutzt. Das ist Zielarchitektur, kein toter Code: Frontend und Runner schalten zur Laufzeit zwischen Legacy-Pfaden (Monolith) und v1-Pfaden (eigenständiger Task-Server) um, z. B. `authRoot` in `auth.service.ts` über `standaloneTaskServer`. "Unbenutzt" heißt für task-server-Routen deshalb: auch in der Zielarchitektur ohne Aufrufer.\n';
md += '2. **73 Routen sind doppelt definiert** (gleiche Methode und Pfad in backend und task-server), vor allem `V1ReviewPlaneEndpoints`, `HostSetupEndpoints`, `GitHubAppEndpoints`, `MonolithOrchestrationEndpoints`, `ManagementEndpoints`, `MonolithGateEndpoints`.\n';
md += '3. **`StudioV1LegacyRouteAlias`** schreibt einen festen Satz `/api/v1/...`-Pfade auf alte Backend-Routen um (Login, Board, Karten-Kernverben, Orchestrator-Kontext und -Sitzungen, Runner-Status und -Chat, Hub). Diese alten Routen sind dadurch genutzt, obwohl das Frontend sie nicht wörtlich aufruft.\n\n';
md += `## Sehr wahrscheinlich unbenutzt (${tierA.length})\n\n`;
md += 'Kein Aufrufer mit vollem oder Teilpfad, letztes Segment nirgends URL-förmig im Live-Code, kein plausibler Aufrufer mit variablem Segment. Spalte "Verweise": wo der Pfad sonst vorkommt.\n\n';
function table(list) {
  const g = {};
  for (const r of list) (g[r.service + ' · ' + r.sites[0].replace(/:\d+$/, '')] ??= []).push(r);
  let s = '';
  for (const [f, rs] of Object.entries(g).sort()) {
    s += `\n**${f}**\n\n| Methode | Pfad | Verweise |\n|---|---|---|\n`;
    for (const r of rs) s += `| ${r.method} | \`${r.path}\` | ${mark[r.cls] ?? label[r.cls]} |\n`;
  }
  return s;
}
md += table(tierA.filter((r) => r.service === 'backend'));
md += '\n### Davon im task-server (in Produktion ohnehin nicht gemountet)\n';
md += table(tierA.filter((r) => r.service !== 'backend'));
const B = cls.filter((r) => ['tests-only', 'docs-or-catalog-only', 'no-reference'].includes(r.cls) && !A.has(key(r)));
md += `\n## Wahrscheinlich unbenutzt, Einzelprüfung nötig (${B.length})\n\nKein wörtlicher Aufrufer, aber ein URL-förmiges Vorkommen des letzten Segments oder ein möglicher Aufrufer mit variablem Segment.\n`;
md += table(B);
const O = cls.filter((r) => r.cls === 'path-used-other-method');
md += `\n## Pfad genutzt, aber diese Methode nicht gesehen (${O.length})\n\nOft das DELETE oder PUT neben einem genutzten GET.\n`;
md += table(O);
fs.writeFileSync(outMd, md);
const csv = ['service;method;path;class;tier;site;callers'];
for (const r of cls) {
  const callers = [...new Set(r.hits.filter((h) => !['docs', 'tests'].includes(h.category)).map((h) => h.file))].slice(0, 3).join(' ');
  csv.push([r.service, r.method, r.path, r.cls, A.has(key(r)) ? 'A' : S.has(key(r)) ? 'B-strong' : '', r.sites[0], callers].join(';'));
}
fs.writeFileSync(outCsv, csv.join('\n'));
console.log('A', tierA.length, 'B', B.length, 'other-method', O.length);

import fs from 'node:fs';
const res = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const LIVE = ['frontend', 'runner', 'components', 'scripts', 'agents', 'operator'];
// Server files that only list routes (permissions, allowlists, aliases, proxies), not callers.
const CATALOG = /RoutePermissionCatalog|StudioV1LegacyRouteAlias|AccessSecurityMiddleware|ConnectorRequestPolicy|ConnectorSecurityMiddleware|GitReadSpawnExceptionManifest|OperatorOperationCatalog|PublicDemo|TaskServerPlaneProxy|SecurityPosture|RouteInventory|Allowlist|AllowList/;
// Operator notes that merely mention a route in card prompts or audits are not callers.
const OPERATOR_NOTE = /orch-tools\/(audits|cards-|drill-|personas-|reports\/)|\.md$|cards[-_][^/]*\.json$/;
function liveHit(h) {
  if (!LIVE.includes(h.category)) return false;
  if (h.category === 'operator' && OPERATOR_NOTE.test(h.file)) return false;
  if (/\/(test|tests|__tests__)\/|\.test\.(m?js|ts|py)$|test_[^/]*\.py$|\.spec\.ts$/.test(h.file)) return false;
  return true;
}
function classify(r) {
  if (r.note) return 'unresolved';
  const methodOk = (h) => h.verbs.length === 0 || h.verbs.includes(r.method) || r.method === 'HUB';
  const live = r.hits.filter(liveHit);
  if (live.some((h) => h.strength === 'full' && methodOk(h))) return 'used';
  if (live.some((h) => methodOk(h))) return 'used-weak';
  if (live.length) return 'path-used-other-method';
  const serverCallers = r.hits.filter((h) => h.category === 'server' && !CATALOG.test(h.file));
  if (serverCallers.length) return 'server-internal';
  const testHits = r.hits.filter((h) => h.category === 'tests' || /\/(test|tests)\/|\.test\.|test_/.test(h.file));
  if (testHits.length) return 'tests-only';
  if (r.hits.length) return 'docs-or-catalog-only';
  return 'no-reference';
}
const out = res.map((r) => ({ ...r, cls: classify(r) }));
fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
const tab = {};
for (const r of out) { tab[r.cls] ??= {}; tab[r.cls][r.service] = (tab[r.cls][r.service] || 0) + 1; tab[r.cls].total = (tab[r.cls].total || 0) + 1; }
console.table(tab);

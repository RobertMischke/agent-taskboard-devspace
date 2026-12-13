import fs from 'node:fs';
import path from 'node:path';
const cls = JSON.parse(fs.readFileSync(process.env.CLS || 'classified.json', 'utf8'));
const want = new Set(process.argv.slice(2));
const spec = JSON.parse(fs.readFileSync('corpus.json', 'utf8')).filter((c) => ['frontend', 'runner', 'components', 'scripts', 'agents', 'operator'].includes(c.category));
function walk(d) {
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return ['node_modules', 'bin', 'obj', '.git'].includes(e.name) ? [] : walk(p);
    return /\.(ts|js|mjs|cjs|cs|sh|py|md|json|ya?ml)$/.test(e.name) ? [p] : [];
  });
}
const files = [];
for (const c of spec) for (const f of walk(c.dir)) {
  const norm = f.split(path.sep).join('/');
  if (c.exclude && new RegExp(c.exclude).test(norm)) continue;
  if (c.include && !new RegExp(c.include).test(norm)) continue;
  files.push({ f: c.label + '/' + path.relative(c.dir, f).split(path.sep).join('/'), t: fs.readFileSync(f, 'utf8'), lines: null });
}
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const r of cls.filter((x) => want.has(x.cls))) {
  const segs = r.path.split('/').filter(Boolean);
  const lits = segs.filter((s) => !s.includes('{'));
  const last = lits[lits.length - 1];
  const prev = lits[lits.length - 2];
  const re = new RegExp('/' + escRe(last) + '(?![\\w-])');
  const hits = [];
  for (const x of files) {
    if (!x.t.includes(last)) continue;
    if (prev && !x.t.includes(prev)) continue;
    x.lines ??= x.t.split('\n');
    x.lines.forEach((l, i) => { if (re.test(l) && /['"`/]/.test(l)) hits.push(`${x.f}:${i + 1}: ${l.trim().slice(0, 150)}`); });
  }
  console.log(`\n[${r.cls}] ${r.method} ${r.path}  (${r.sites[0]})  lit=${last} hits=${hits.length}`);
  hits.slice(0, 4).forEach((h) => console.log('    ' + h));
}

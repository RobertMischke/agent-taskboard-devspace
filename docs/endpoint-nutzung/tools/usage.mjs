// Match every extracted route against caller corpora.
// Usage: node usage.mjs <routes.json> <out.json> <corpusSpec.json>
import fs from 'node:fs';
import path from 'node:path';

const [routesFile, outFile, specFile] = process.argv.slice(2);
const { routes } = JSON.parse(fs.readFileSync(routesFile, 'utf8'));
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8')); // [{category, dir, exts, exclude?}]

const TEXT_EXT = /\.(ts|js|mjs|cjs|cs|sh|bash|py|ps1|md|json|ya?ml|html|txt|toml|env|example|conf|service|timer|Caddyfile|http)$/i;
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const st = fs.statSync(dir);
  if (st.isFile()) return [dir];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return ['node_modules', 'bin', 'obj', '.git', 'dist', 'test-results', 'playwright-report', '.angular'].includes(e.name) ? [] : walk(p);
    return e.isFile() ? [p] : [];
  });
}

// Inline URL base constants and URL helper functions so `${BASE}/x`,
// `${this.base}/x`, `${root}/x` and `${this.path(p)}/x` become full paths.
function inlineBases(text) {
  const defs = new Map();
  const val = String.raw`(['"\x60])((?:https?:\/\/[^'"\x60/]*)?\/?(?:api|hubs)(?:\/[^'"\x60\n]*)?|\$\{[\w.]+\}\/[^'"\x60\n]*)\1`;
  // NAME = 'value'  (const/let/readonly/private/static/C# const string)
  const varRe = new RegExp(String.raw`\b(\w+)\s*(?::\s*string\s*)?=\s*` + val, 'g');
  // NAME(...) { return 'value' }  /  NAME = (...) => 'value'  /  NAME(...) => 'value'
  const fnRe = new RegExp(String.raw`\b(\w+)\s*(?:=\s*(?:async\s*)?)?\(?[\w\s,:?<>|.\[\]]*\)?\s*(?::\s*string\s*)?(?:=>\s*|\{\s*return\s+)` + val, 'g');
  let m;
  while ((m = varRe.exec(text))) if (!defs.has(m[1])) defs.set(m[1], { v: m[3], fn: false });
  while ((m = fnRe.exec(text))) if (!defs.has(m[1])) defs.set(m[1], { v: m[3], fn: true });
  // Resolve one level of nesting (BASE defined via another BASE).
  for (const [k, d] of defs) d.v = d.v.replace(/\$\{(?:this\.)?(\w+)\}/g, (s, n) => (defs.has(n) && n !== k && !defs.get(n).fn ? defs.get(n).v : s));
  if (!defs.size) return text;
  return text
    .replace(/\$\{\s*(?:this\.)?(\w+)\s*(\([^()]*(?:\([^()]*\)[^()]*)*\))?\s*\}/g, (s, n, call) => (defs.has(n) && (!!call === defs.get(n).fn || !call) ? defs.get(n).v : s))
    .replace(/(?<![\w.])(?:this\.)?(\w+)(\([^()]*(?:\([^()]*\)[^()]*)*\))?\s*\+\s*(['"\x60])/g, (s, n, call, q) => (defs.has(n) && (!!call === defs.get(n).fn) ? `${q}${defs.get(n).v}` : s));
}

// Load corpora
const files = [];
for (const c of spec) {
  const re = c.include ? new RegExp(c.include) : TEXT_EXT;
  const ex = c.exclude ? new RegExp(c.exclude) : null;
  for (const f of walk(c.dir)) {
    const norm = f.replaceAll('\\', '/');
    if (!re.test(norm) || (ex && ex.test(norm))) continue;
    const st = fs.statSync(f);
    if (st.size > 3_000_000) continue;
    let text = fs.readFileSync(f, 'utf8');
    if (/.cs$/.test(norm)) {
      // Drop route definitions so a route does not count as its own caller.
      text = text.split('\n').map((l) => (/\.\s*Map(Get|Post|Put|Delete|Patch|Methods|Group|Hub)\b|MapGroup\(/.test(l) ? '' : l)).join('\n');
    }
    if (/\.(c|m)?(ts|js|cs)$/.test(norm) && c.category !== 'docs') text = inlineBases(text);
    files.push({ category: c.category, file: (c.label ?? c.dir) + '/' + path.relative(c.dir, f).replaceAll('\\', '/'), text, lower: text.toLowerCase() });
  }
}
console.error('corpus files', files.length, Object.entries(files.reduce((a, f) => ((a[f.category] = (a[f.category] || 0) + 1), a), {})));

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PARAM = String.raw`(?:\$\{[^}\n]{1,160}\}|\{[^}\n]{1,120}\}|['"\x60]\s*\+\s*[^'"\x60\n]{1,160}?\s*\+\s*['"\x60]|['"\x60]\s*\+\s*[\w.()\[\]?!]+|\$\w+|%[sd]|<[\w-]+>|:\w+|[\w.~%@:+=-]{1,160})`;
const END = String.raw`(?![\w-]|/[\w{$<:])`;

function segs(p) { return p.split('?')[0].split('/').filter(Boolean); }
function isParam(s) { return s.includes('{'); }

// Count how many routes each literal suffix signature is shared by (ambiguity for weak matches).
function sig(ss) { return ss.map((s) => (isParam(s) ? '*' : s.toLowerCase())).join('/'); }

const VERB_HINTS = {
  GET: [/\.get\s*[<(]/i, /GetAsync|GetFromJsonAsync|GetStringAsync|GetStreamAsync|HttpMethod\.Get\b/, /\bGET\b/, /EventSource|httpResource|\bresource\(/, /requests\.get/],
  POST: [/\.post\s*[<(]/i, /PostAsync|PostAsJsonAsync|HttpMethod\.Post\b/, /\bPOST\b/, /requests\.post/, /\s(-d|--data(-raw|-binary)?|--json)\s/],
  PUT: [/\.put\s*[<(]/i, /PutAsync|PutAsJsonAsync|HttpMethod\.Put\b/, /\bPUT\b/, /requests\.put/],
  DELETE: [/\.delete\s*[<(]/i, /DeleteAsync|HttpMethod\.Delete\b/, /\bDELETE\b/, /requests\.delete/],
  PATCH: [/\.patch\s*[<(]/i, /PatchAsync|HttpMethod\.Patch\b/, /\bPATCH\b/],
};
function verbsNear(text, idx) {
  const lineStart = text.lastIndexOf('\n', idx);
  let a = lineStart, b = text.indexOf('\n', idx);
  for (let i = 0; i < 3 && a > 0; i++) a = text.lastIndexOf('\n', a - 1);
  for (let i = 0; i < 3 && b >= 0; i++) { const nb = text.indexOf('\n', b + 1); if (nb < 0) break; b = nb; }
  const win = text.slice(Math.max(0, a), b < 0 ? text.length : b);
  const set = new Set();
  for (const [v, hints] of Object.entries(VERB_HINTS)) if (hints.some((h) => h.test(win))) set.add(v);
  return set;
}

// Suffix signature ambiguity table
const sigCount = new Map();
for (const r of routes) {
  const ss = segs(r.path);
  for (let k = 0; k < ss.length; k++) { const s = sig(ss.slice(k)); sigCount.set(s, (sigCount.get(s) || 0) + 1); }
}

const results = [];
let n = 0;
for (const r of routes) {
  n++;
  const ss = segs(r.path);
  const literals = ss.filter((s) => !isParam(s)).map((s) => s.toLowerCase());
  const hits = [];
  if (ss.length === 0 || r.method === 'FALLBACK' || /<\?/.test(r.path)) { results.push({ ...r, hits, note: 'unresolved-or-fallback' }); continue; }
  // Patterns: full, then suffixes with >=2 literals or one distinctive literal.
  const variants = [];
  for (let k = 0; k < ss.length; k++) {
    const tail = ss.slice(k);
    const lits = tail.filter((s) => !isParam(s));
    if (k > 0) {
      if (lits.length === 0) break;
      const ambiguous = sigCount.get(sig(tail)) || 0;
      const distinctive = lits.length >= 2 || (lits[0].length >= 6 && ambiguous <= 3);
      if (!distinctive) break;
    }
    const body = tail.map((s) => (isParam(s) ? (s.startsWith('{*') || s.startsWith('{**') ? String.raw`[^'"\x60\s]*` : PARAM) : esc(s))).join('/');
    const pre = k === 0 ? String.raw`(?<![\w-])/?` : String.raw`(?<=[/'"\x60}])/?`;
    variants.push({ k, re: new RegExp(pre + body + END, 'gi'), lits: lits.map((s) => s.toLowerCase()) });
  }
  const lastLit = literals[literals.length - 1];
  for (const f of files) {
    if (lastLit && !f.lower.includes(lastLit)) continue;
    for (const v of variants) {
      if (!v.lits.every((l) => f.lower.includes(l))) continue;
      v.re.lastIndex = 0;
      const m = v.re.exec(f.text);
      if (!m) continue;
      // collect verbs from all matches of this variant in the file (cap 20)
      const verbs = new Set();
      let mm = m, c = 0;
      do { for (const x of verbsNear(f.text, mm.index)) verbs.add(x); c++; } while (c < 20 && (mm = v.re.exec(f.text)));
      const line = f.text.slice(0, m.index).split('\n').length;
      hits.push({ category: f.category, file: f.file, line, strength: v.k === 0 ? 'full' : 'suffix', verbs: [...verbs] });
      break;
    }
  }
  results.push({ ...r, hits });
  if (n % 200 === 0) console.error('scanned', n);
}
fs.writeFileSync(outFile, JSON.stringify(results, null, 1));

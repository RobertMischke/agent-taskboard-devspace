// Extract minimal-API routes from C# sources, resolving MapGroup prefixes
// through endpoint-mapping method calls (extension and static).
// Usage: node extract.mjs <srcRoot> <outJson>
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
const out = process.argv[3];
const SERVICES = ['backend', 'task-server', 'operations-server', 'update-service', 'studio-bff', 'companion'];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return ['bin', 'obj', 'node_modules'].includes(e.name) ? [] : walk(p);
    return e.isFile() && e.name.endsWith('.cs') ? [p] : [];
  });
}

// Blank out comments, keep offsets. Track strings so "http://" survives.
function stripComments(src) {
  const a = src.split('');
  let i = 0;
  const n = a.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') a[i++] = ' '; continue; }
    if (c === '/' && d === '*') { while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] !== '\n') a[i] = ' '; i++; } if (i < n) { a[i] = ' '; a[i + 1] = ' '; i += 2; } continue; }
    if (c === '"' && src.slice(i, i + 3) === '"""') { // raw string literal
      const end = src.indexOf('"""', i + 3); i = end < 0 ? n : end + 3; continue;
    }
    if (c === '"') {
      const verbatim = src[i - 1] === '@' || (src[i - 1] === '$' && src[i - 2] === '@') || (src[i - 1] === '@' && src[i - 2] === '$');
      i++;
      while (i < n) {
        if (verbatim) { if (src[i] === '"' && src[i + 1] === '"') { i += 2; continue; } if (src[i] === '"') break; }
        else { if (src[i] === '\\') { i += 2; continue; } if (src[i] === '"' || src[i] === '\n') break; }
        i++;
      }
      i++; continue;
    }
    if (c === "'") { i++; while (i < n && src[i] !== "'" && src[i] !== '\n') { if (src[i] === '\\') i++; i++; } i++; continue; }
    i++;
  }
  return a.join('');
}

const files = [];
for (const s of SERVICES) for (const f of walk(path.join(root, s))) {
  if (/\.Tests?[\\/]/.test(f) || /Tests?\.cs$/.test(f)) continue;
  const raw = fs.readFileSync(f, 'utf8');
  files.push({ service: s, file: path.relative(root, f).replaceAll(path.sep, '/'), src: stripComments(raw) });
}

// Constants: const string X = <expr>;  static readonly string X = <expr>;
const constRaw = new Map();
const constRe = /\b(?:const|static\s+readonly)\s+string\s+(\w+)\s*=\s*([^;]+);/g;
for (const f of files) { let m; constRe.lastIndex = 0; while ((m = constRe.exec(f.src))) if (!constRaw.has(m[1])) constRaw.set(m[1], m[2].trim()); }
const constVal = new Map();
function constant(name, depth = 0) {
  const key = name.split('.').pop();
  if (constVal.has(key)) return constVal.get(key);
  if (!constRaw.has(key) || depth > 8) return null;
  const v = evalExpr(constRaw.get(key), depth + 1);
  constVal.set(key, v);
  return v;
}

// Evaluate a C# string expression made of literals, interpolations, constants and '+'.
function evalExpr(expr, depth = 0) {
  expr = expr.trim();
  let outStr = '', i = 0, ok = true;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s|\+/.test(ch)) { i++; continue; }
    let interp = false, verbatim = false;
    let j = i;
    while (expr[j] === '$' || expr[j] === '@') { if (expr[j] === '$') interp = true; else verbatim = true; j++; }
    if (expr[j] === '"') {
      j++;
      let buf = '';
      while (j < expr.length) {
        if (verbatim && expr[j] === '"' && expr[j + 1] === '"') { buf += '"'; j += 2; continue; }
        if (!verbatim && expr[j] === '\\') { buf += expr[j + 1]; j += 2; continue; }
        if (expr[j] === '"') break;
        if (interp && expr[j] === '{' && expr[j + 1] === '{') { buf += '{'; j += 2; continue; }
        if (interp && expr[j] === '}' && expr[j + 1] === '}') { buf += '}'; j += 2; continue; }
        if (interp && expr[j] === '{') {
          const k = expr.indexOf('}', j);
          const inner = expr.slice(j + 1, k).split(':')[0].trim();
          const v = /^[\w.]+$/.test(inner) ? constant(inner, depth) : null;
          buf += v ?? `{${inner}}`;
          if (v == null) ok = false;
          j = k + 1; continue;
        }
        buf += expr[j++];
      }
      outStr += buf; i = j + 1; continue;
    }
    const idm = /^[\w.]+/.exec(expr.slice(i));
    if (idm) {
      const v = constant(idm[0], depth);
      if (v == null) { outStr += `<?${idm[0]}>`; ok = false; } else outStr += v;
      i += idm[0].length; continue;
    }
    // unsupported token (method call etc.)
    return `<?expr:${expr.slice(0, 60)}>`;
  }
  return outStr;
}

// Read first call argument starting at index (just after '('), up to the top-level ',' or ')'.
function readArgs(src, start) {
  const args = []; let depth = 0, cur = '', i = start, inStr = false, verb = false;
  for (; i < src.length; i++) {
    const c = src[i];
    if (inStr) { cur += c; if (!verb && c === '\\') { cur += src[++i]; continue; } if (c === '"') { if (verb && src[i + 1] === '"') { cur += src[++i]; continue; } inStr = false; } continue; }
    if (c === '"') { inStr = true; verb = src[i - 1] === '@' || (src[i - 1] === '$' && src[i - 2] === '@'); cur += c; continue; }
    if ('([{<'.includes(c) && !(c === '<' && !/\w/.test(src[i - 1]))) depth++;
    if (')]}>'.includes(c) && !(c === '>' && src[i - 1] === '=')) { if (depth === 0) { args.push(cur.trim()); return { args, end: i }; } depth--; }
    if (c === ',' && depth === 0) { args.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  return { args, end: i };
}

function lineOf(src, idx) { let l = 1; for (let i = 0; i < idx; i++) if (src[i] === '\n') l++; return l; }

// Methods with bodies.
const methods = []; // {name, file, service, params:[{name,isThis,type}], start, end}
const declRe = /(?:public|private|internal|protected)?\s*(?:static\s+)?(?:async\s+)?(?:[\w<>\[\],?.]+)\s+(\w+)\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*(\{|=>)/g;
for (const f of files) {
  let m; declRe.lastIndex = 0;
  while ((m = declRe.exec(f.src))) {
    const name = m[1];
    if (['if', 'for', 'foreach', 'while', 'switch', 'using', 'catch', 'lock', 'return', 'new', 'nameof'].includes(name)) continue;
    const params = m[2].split(',').map((p) => p.trim()).filter(Boolean).map((p) => {
      const isThis = p.startsWith('this ');
      const parts = p.replace(/^this\s+/, '').replace(/\s*=.*$/, '').split(/\s+/);
      return { name: parts[parts.length - 1], type: parts.slice(0, -1).join(' '), isThis };
    });
    let start = m.index + m[0].length, end;
    if (m[3] === '{') {
      let depth = 1, i = start;
      while (i < f.src.length && depth > 0) { const c = f.src[i]; if (c === '"') { i++; while (i < f.src.length && f.src[i] !== '"') { if (f.src[i] === '\\') i++; i++; } } else if (c === '{') depth++; else if (c === '}') depth--; i++; }
      end = i;
    } else end = f.src.indexOf(';', start) + 1;
    methods.push({ name, file: f.file, service: f.service, params, start, end, src: f.src });
  }
}

// Methods worth tracking: those containing Map calls or calls to other tracked methods (fixpoint).
const mapCallRe = /\b(\w+)\s*\.\s*Map(Get|Post|Put|Delete|Patch|Methods|Hub<[^>]+>|Fallback\w*|HealthChecks|Group)\s*\(/g;
const byName = new Map();
for (const me of methods) { if (!byName.has(me.name)) byName.set(me.name, []); byName.get(me.name).push(me); }

function events(src, start, end) {
  const body = src.slice(start, end);
  const evs = [];
  // group assignments
  const grpRe = /\b(?:var\s+|RouteGroupBuilder\s+|IEndpointRouteBuilder\s+)?(\w+)\s*=\s*(\w+)\s*\.\s*MapGroup\s*\(/g;
  let m;
  while ((m = grpRe.exec(body))) {
    const { args } = readArgs(body, m.index + m[0].length);
    evs.push({ at: m.index, kind: 'group', target: m[1], receiver: m[2], prefix: evalExpr(args[0] ?? '') });
  }
  mapCallRe.lastIndex = 0;
  while ((m = mapCallRe.exec(body))) {
    if (m[2] === 'Group') continue;
    // skip if this is the RHS of a group assignment chain handled above
    const { args } = readArgs(body, m.index + m[0].length);
    let verb = m[2], route = args[0] ?? '';
    let methodsList = null;
    if (verb === 'Methods') { methodsList = (args[1] || '').match(/"(\w+)"/g)?.map((s) => s.replaceAll('"', '')) ?? ['?']; }
    if (verb.startsWith('Hub')) verb = 'HUB';
    if (verb.startsWith('Fallback')) { verb = 'FALLBACK'; if (!route.includes('"')) route = '""'; }
    evs.push({ at: m.index, kind: 'map', receiver: m[1], verb: verb.toUpperCase(), methodsList, path: evalExpr(route), line: lineOf(src, start + m.index) });
  }
  // invocations of other methods: receiver.Name(args) or Name(args) or Class.Name(args)
  const callRe = /(?:\b(\w+)\s*\.\s*)?\b(Map\w*|Add\w+Endpoints|Register\w*|\w+Endpoints|\w+Routes)\s*\(/g;
  while ((m = callRe.exec(body))) {
    const name = m[2];
    if (/^Map(Get|Post|Put|Delete|Patch|Methods|Group|HealthChecks)$|^MapHub$|^MapFallback/.test(name)) continue;
    if (!byName.has(name)) continue;
    const { args } = readArgs(body, m.index + m[0].length);
    evs.push({ at: m.index, kind: 'call', receiver: m[1] ?? null, name, args });
  }
  return evs.sort((a, b) => a.at - b.at);
}

if (process.env.DBG) { for (const me of byName.get(process.env.DBG) ?? []) { console.log(me.file, lineOf(me.src, me.start), lineOf(me.src, me.end)); for (const ev of events(me.src, me.start, me.end)) if (ev.kind === "call") console.log("  call", ev.receiver, ev.name, lineOf(me.src, me.start + ev.at)); } }
const routes = [];
const reached = new Set();
function evaluate(me, bindings, stack) {
  const key = `${me.file}:${me.start}`;
  if (process.env.DBG3 && me.name === process.env.DBG3) console.log("EVAL", me.name, JSON.stringify(bindings), stack.length, stack.includes(key));
  if (stack.includes(key) || stack.length > 25) return;
  reached.add(key);
  const pref = new Map(Object.entries(bindings));
  const get = (r) => {
    if (!r) return null;
    const g = /^(\w+)\s*\.\s*MapGroup\(([\s\S]*)\)$/.exec(r.trim());
    if (g) { const base = pref.has(g[1]) ? pref.get(g[1]) : null; return base == null ? null : base + evalExpr(g[2]); }
    return pref.has(r) ? pref.get(r) : null;
  };
  for (const ev of events(me.src, me.start, me.end)) {
    if (ev.kind === 'group') {
      const base = get(ev.receiver);
      pref.set(ev.target, (base ?? `<?${ev.receiver}>`) + ev.prefix);
    } else if (ev.kind === 'map') {
      const base = get(ev.receiver);
      const verbs = ev.methodsList ?? [ev.verb];
      for (const v of verbs) routes.push({ service: me.service, method: v, path: (base ?? `<?${ev.receiver}>`) + ev.path, file: me.file, line: ev.line, resolved: base != null && !/<\?/.test(ev.path) });
    } else if (ev.kind === 'call') {
      let cands = byName.get(ev.name).filter((c) => c.service === me.service || ['task-server'].includes(c.service));
      if (ev.receiver && /^[A-Z]/.test(ev.receiver)) { const narrowed = cands.filter((c) => new RegExp(`\\bclass\\s+${ev.receiver}\\b`).test(c.src)); if (narrowed.length) cands = narrowed; }
      else if (ev.receiver && pref.has(ev.receiver)) { cands = cands.filter((c) => c.params.some((p) => p.isThis)); }
      else { const same = cands.filter((c) => c.file === me.file); if (same.length) cands = same; }
      for (const c of cands) {
        const b = {};
        const thisP = c.params.find((p) => p.isThis);
        const others = c.params.filter((p) => !p.isThis);
        if (thisP) {
          if (ev.receiver && get(ev.receiver) != null) b[thisP.name] = get(ev.receiver);
          else if (!ev.receiver) continue; // static call of an extension method without receiver: skip
          else if (/^[A-Z]/.test(ev.receiver) && ev.args.length) { // Class.Ext(app, ...)
            const a0 = ev.args[0]; if (get(a0) != null) b[thisP.name] = get(a0); else continue;
            ev.args.slice(1).forEach((a, i) => { if (others[i] && get(a) != null) b[others[i].name] = get(a); });
            evaluate(c, b, [...stack, key]); continue;
          } else continue;
          ev.args.forEach((a, i) => { if (others[i] && get(a) != null) b[others[i].name] = get(a); });
        } else {
          let any = false;
          ev.args.forEach((a, i) => { const nm = a.replace(/^\w+:\s*/, ''); if (others[i] && get(nm) != null) { b[others[i].name] = get(nm); any = true; } });
          if (!any) continue;
        }
        evaluate(c, b, [...stack, key]);
      }
    }
  }
}

// Roots: Program.cs top-level statements of each service.
for (const f of files.filter((x) => /Program\.cs$/.test(x.file) && ['backend', 'task-server', 'operations-server', 'update-service', 'studio-bff', 'companion'].includes(x.service))) {
  const pseudo = { name: '<top>', file: f.file, service: f.service, params: [], start: 0, end: f.src.length, src: f.src };
  evaluate(pseudo, { app: '', endpoints: '', builder: '', web: '' }, []);
}

for (const me of methods.filter((x) => x.name === 'MapAndValidate')) evaluate(me, { app: '' }, []);

// Map calls never reached from a root (dead registration code or unresolved wiring).
const unreached = [];
for (const f of files) {
  let m; mapCallRe.lastIndex = 0;
  while ((m = mapCallRe.exec(f.src))) {
    if (m[2] === 'Group') continue;
    const idx = m.index;
    const owner = methods.filter((me) => me.file === f.file && me.start <= idx && idx < me.end).sort((a, b) => (a.end - a.start) - (b.end - b.start))[0];
    const isProgramTop = /Program\.cs$/.test(f.file) && !owner;
    if (isProgramTop) continue;
    if (owner && reached.has(`${owner.file}:${owner.start}`)) continue;
    const { args } = readArgs(f.src, idx + m[0].length);
    unreached.push({ service: f.service, file: f.file, line: lineOf(f.src, idx), method: owner?.name ?? '?', verb: m[2], path: evalExpr(args[0] ?? '') });
  }
}

// dedupe
const seen = new Map();
for (const r of routes) {
  const k = `${r.service} ${r.method} ${r.path}`;
  if (!seen.has(k)) seen.set(k, { ...r, sites: [`${r.file}:${r.line}`] });
  else if (!seen.get(k).sites.includes(`${r.file}:${r.line}`)) seen.get(k).sites.push(`${r.file}:${r.line}`);
}
const result = { routes: [...seen.values()], unreached };
fs.writeFileSync(out, JSON.stringify(result, null, 1));
const bySvc = {};
for (const r of result.routes) bySvc[r.service] = (bySvc[r.service] || 0) + 1;
console.log('routes', result.routes.length, bySvc, 'unresolved', result.routes.filter((r) => !r.resolved).length, 'unreached map calls', unreached.length);

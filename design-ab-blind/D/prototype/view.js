/* Structure view prototype: canvas renderer, camera, semantic zoom, layers, stacked sheets. */
(function () {
  'use strict';
  var SV = window.SV, M = SV.model, S = M.S, byId = M.byId, NODES = M.NODES, clamp = M.clamp;
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  // Hosts without a real GPU (VMs, remote desktops, headless capture) rasterise WebGL on the CPU. There an
  // accelerated 2D canvas stalls and every canvas update is expensive to composite, so the plan switches to a
  // CPU-rastered canvas and steps the live figures once per sample instead of easing them every frame.
  // Camera moves still animate. Override with ?raster=cpu or ?raster=gpu.
  function softwareGL() {
    try {
      var c = document.createElement('canvas'), gl = c.getContext('webgl'); if (!gl) return false;
      var ext = gl.getExtension('WEBGL_debug_renderer_info'), r = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      return /swiftshader|llvmpipe|softpipe|software/i.test(r);
    } catch (e) { return false; }
  }
  var rasterParam = M.params.get('raster'), SOFT = rasterParam === 'cpu' || (rasterParam !== 'gpu' && softwareGL());
  var canvas = document.getElementById('plan'), ctx = canvas.getContext('2d', SOFT ? { willReadFrequently: true } : undefined);
  var dpr = 1, vw = 1, vh = 1, now = 0, fdt = 16, raf = 0;
  var C = {};
  var TOKENS = ['ground', 'grid', 'grid-strong', 'surface', 'raised', 'sunken', 'ink', 'ink-2', 'ink-3', 'line', 'line-strong', 'accent', 'accent-soft', 'on-accent', 'net', 'sto', 'bak', 'ok', 'warn', 'warn-ink', 'warn-soft', 'crit', 'crit-soft'];
  function readTokens() { var cs = getComputedStyle(document.documentElement); TOKENS.forEach(function (k) { C[k] = cs.getPropertyValue('--' + k).trim(); }); }
  var UI = '"Barlow Semi Condensed", "Arial Narrow", sans-serif', NUM = '"IBM Plex Mono", ui-monospace, monospace';
  function fUI(sz, w) { return (w || 500) + ' ' + sz + 'px ' + UI; }
  function fNum(sz, w) { return (w || 400) + ' ' + sz + 'px ' + NUM; }

  var V = SV.view = {
    layers: { perf: true, network: true, storage: false, backup: false, warnings: true },
    la: { perf: 1, network: 1, storage: 0, backup: 0, warnings: 1 },
    sel: null, hover: null, stack: false, stackRaw: 0, stackScale: 1,
    mode: 'L', modeRaw: 0, modeT: 0,
    lod: { level: 0, a1: 0, a2: 0, th1: 1, th2: 2 },
    insets: { l: 12, t: 64, r: 12, b: 12 }, baseInsets: null,
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    cam: { x: 1000, y: 480, z: .5 }, zMin: .2, zMax: 4, zAll: .5,
    onSelect: null, onLevel: null, onContext: null, onStack: null
  };
  var cam = V.cam;
  var fly = null, zoomT = null, inertia = null, animUntil = 0;
  var disp = {}, ghost = {}, phase = {};
  var LAYER_ORDER = ['storage', 'backup', 'network', 'perf', 'warnings'];
  var LAYER_NAME = { base: 'Structure', perf: 'Perf', network: 'Network', storage: 'Storage', backup: 'Backup', warnings: 'Warnings' };
  var LAYER_COL = { base: 'ink-2', perf: 'ink', network: 'net', storage: 'sto', backup: 'bak', warnings: 'warn' };

  // ---------- geometry ----------
  function R(id) {
    var a = M.LAYOUT.L[id], b = M.LAYOUT.P[id], t = V.modeT;
    if (t <= 0) return a; if (t >= 1) return b;
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
  }
  function sx(x) { return (x - cam.x) * cam.z + vw / 2; }
  function sy(y) { return (y - cam.y) * cam.z + vh / 2; }
  function B(id) { var r = R(id); return { x: sx(r[0]), y: sy(r[1]), w: r[2] * cam.z, h: r[3] * cam.z }; }
  function avail(ins) { ins = ins || V.insets; return { x: ins.l, y: ins.t, w: Math.max(80, vw - ins.l - ins.r), h: Math.max(80, vh - ins.t - ins.b) }; }
  function fitCam(rect, ins, pad, maxZ, fw, fh) {
    var a = avail(ins);
    var z = Math.min((a.w - 2 * pad) * (fw || 1) / rect[2], (a.h - 2 * pad) * (fh || 1) / rect[3]);
    if (maxZ) z = Math.min(z, maxZ);
    return { z: z, x: rect[0] + rect[2] / 2 - (a.x + a.w / 2 - vw / 2) / z, y: rect[1] + rect[3] / 2 - (a.y + a.h / 2 - vh / 2) / z };
  }
  function isLeaf(n) { return n.kind === 'container' || n.kind === 'service' || n.kind === 'disk'; }
  function camFor(id, ins) {
    if (!id) return fitCam(R('bounds'), ins, 10);
    var n = byId[id];
    if (isLeaf(n)) return leafCam(id, ins);
    return fitCam(R(id), ins, 22, V.lod.th2 * .96);
  }
  function leafCam(id, ins) { var r = R(id); return fitCam(r, ins, 0, Math.min(3.2, (r[2] < 300 ? 540 : 780) / r[2]), .78, .78); } // a container never grows past a readable card
  function computeLevels() {
    var ins = V.baseInsets || V.insets;
    var zAll = fitCam(R('bounds'), ins, 10).z;
    var zm = Math.min(fitCam(R('app'), ins, 22).z, fitCam(R('ws'), ins, 22).z);
    var zc = Infinity;
    ['coding', 'revrun', 'api', 'web', 'r1', 'gate'].forEach(function (id) { zc = Math.min(zc, leafCam(id, ins).z); });
    // the overview must stay an overview even when the panel is closed and the plan is drawn larger
    var zWide = fitCam(R('bounds'), V.wideInsets || ins, 10).z;
    V.lod.th1 = Math.min(Math.max(Math.sqrt(zAll * zm), zWide * 1.07), Math.max(zm * .94, zWide * 1.03)); V.lod.th2 = Math.max(zm * 1.12, zc * .9);
    V.zAll = zAll; V.zMin = zAll * .6; V.zMax = Math.max(3.4, zc * 1.4);
  }

  // ---------- stacked sheets (the only 3D: an axonometric exploded view) ----------
  function sheetList() { var s = ['base']; LAYER_ORDER.forEach(function (k) { if (V.la[k] > 0.01) s.push(k); }); return s; }
  var SP = null, ST = { rot: .25, ky: .5 };
  function stackGap(a) { return clamp(a.h * .2, 60, 150); }
  function stackParams() {
    var e = smooth(V.stackRaw); if (e <= 0) { SP = null; return; }
    var a = avail(), n = sheetList().length;
    var th = -ST.rot * e, ky = lerp(1, ST.ky, e), s = lerp(1, V.stackScale, e);
    var gap = stackGap(a) * V.stackScale * e;
    var cx = a.x + a.w / 2, cy = a.y + a.h / 2;
    var A = s * Math.cos(th), Cc = -s * Math.sin(th), Bb = s * ky * Math.sin(th), D = s * ky * Math.cos(th);
    SP = { a: A, b: Bb, c: Cc, d: D, e: cx - (A * cx + Cc * cy), f0: cy - (Bb * cx + D * cy) + (n - 1) * gap / 2, gap: gap, n: n, t: e };
  }
  function fitStackScale() {
    var a = avail(), n = sheetList().length, z = V.zAll, b = R('bounds');
    var W = b[2] * z, H = b[3] * z, c = Math.cos(ST.rot), sn = Math.sin(ST.rot);
    var gap = stackGap(a);
    var pw = W * c + H * sn, ph = (W * sn + H * c) * ST.ky + (n - 1) * gap;
    V.stackScale = Math.min(1, (a.w - 70) / pw, (a.h - 96) / ph);
  }
  function toFlat(px, py, k) { if (!SP) return { x: px, y: py }; var x = px - SP.e, y = py - (SP.f0 - k * SP.gap), det = SP.a * SP.d - SP.b * SP.c; return { x: (SP.d * x - SP.c * y) / det, y: (-SP.b * x + SP.a * y) / det }; }
  function fromFlat(x, y, k) { if (!SP) return { x: x, y: y }; return { x: SP.a * x + SP.c * y + SP.e, y: SP.b * x + SP.d * y + SP.f0 - k * SP.gap }; }
  function deltaFlat(dx, dy) { if (!SP) return { x: dx, y: dy }; var det = SP.a * SP.d - SP.b * SP.c; return { x: (SP.d * dx - SP.c * dy) / det, y: (-SP.b * dx + SP.a * dy) / det }; }
  function setTf(k) {
    if (!SP) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    else ctx.setTransform(dpr * SP.a, dpr * SP.b, dpr * SP.c, dpr * SP.d, dpr * SP.e, dpr * (SP.f0 - k * SP.gap));
  }

  // ---------- drawing helpers ----------
  function alpha(a, fn) { if (a <= 0.003) return; var g = ctx.globalAlpha; ctx.globalAlpha = g * Math.min(1, a); fn(); ctx.globalAlpha = g; }
  function rrect(x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chamfer(x, y, w, h, c) { c = Math.min(c, w / 3, h / 3); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w - c, y); ctx.lineTo(x + w, y + c); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); }
  var mcache = {};
  function MW(str, font) { var k = font + '|' + str, v = mcache[k]; if (v == null) { ctx.font = font; v = mcache[k] = ctx.measureText(str).width; } return v; }
  function T(str, x, y, font, color, align, base) { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = base || 'alphabetic'; ctx.fillText(str, x, y); }
  function clip(str, font, maxW) {
    if (maxW <= 8) return ''; if (MW(str, font) <= maxW) return str;
    var s = str; while (s.length > 1 && MW(s + '…', font) > maxW) s = s.slice(0, -1);
    return s.length > 1 ? s.replace(/[\s·,]+$/, '') + '…' : '';
  }
  var canSpace = 'letterSpacing' in ctx;
  function caps(str, x, y, size, color, weight, base, align) {
    if (canSpace) ctx.letterSpacing = (size * .07).toFixed(2) + 'px';
    T(str.toUpperCase(), x, y, fUI(size, weight || 600), color, align || 'left', base || 'top');
    if (canSpace) ctx.letterSpacing = '0px';
  }
  function capsW(str, size, weight) { if (canSpace) ctx.letterSpacing = (size * .07).toFixed(2) + 'px'; ctx.font = fUI(size, weight || 600); var w = ctx.measureText(str.toUpperCase()).width; if (canSpace) ctx.letterSpacing = '0px'; return w; }
  function off(r) { return !SP && (r.x > vw + 30 || r.y > vh + 30 || r.x + r.w < -30 || r.y + r.h < -30); }
  function sm(key, target) { // displayed value eases toward the sample
    var d = disp[key]; if (d == null || V.reduced || SOFT) { disp[key] = target; return target; }
    d += (target - d) * (1 - Math.exp(-fdt / 170)); if (Math.abs(target - d) < 0.0008) d = target; else animUntil = Math.max(animUntil, now + 120);
    disp[key] = d; return d;
  }
  function loadCol(f) { return f >= .92 ? C.crit : f >= .8 ? C.warn : C.ink; }
  function meter(key, x, y, w, h, frac, col) {
    var f = clamp(sm(key, frac), 0, 1);
    ctx.fillStyle = C.sunken; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = col || loadCol(f); ctx.fillRect(x, y, Math.max(1, w * f), h);
    // change ghost: where the value was one sample ago
    var g = ghost[key];
    if (g && !V.reduced && !SOFT) {
      var age = (now - g.at) / 1400;
      if (age < 1 && Math.abs(g.from - f) > 0.012) {
        var x0 = x + w * Math.min(g.from, f), x1 = x + w * Math.max(g.from, f);
        alpha((1 - age) * .55, function () { ctx.fillStyle = g.from > f ? C['ink-3'] : C.accent; ctx.fillRect(x0, y, Math.max(1.5, x1 - x0), h); });
        animUntil = Math.max(animUntil, now + 120);
      }
    }
    ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
  }
  function fmtRate(v, unit) { if (unit === 'kB/s' && v >= 1000) return (v / 1000).toFixed(1) + ' MB/s'; return (v < 10 ? v.toFixed(1) : Math.round(v)) + ' ' + unit; }
  function triangle(x, y, s, col) { ctx.beginPath(); ctx.moveTo(x, y - s * .58); ctx.lineTo(x + s * .6, y + s * .46); ctx.lineTo(x - s * .6, y + s * .46); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  function hatch(x, y, w, h, col, step, a) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.globalAlpha *= (a == null ? 1 : a);
    ctx.beginPath(); for (var i = -h; i < w; i += step) { ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); } ctx.stroke(); ctx.restore();
  }

  // ---------- base: boundary, machines, enclosures, workloads, disks ----------
  function boundaryPts() { var a = M.LAYOUT.L.boundary, b = M.LAYOUT.P.boundary, t = V.modeT; return a.map(function (p, i) { return { x: sx(lerp(p[0], b[i][0], t)), y: sy(lerp(p[1], b[i][1], t)) }; }); }
  function drawBoundary() {
    var p = boundaryPts(), n = p.length, r = clamp(14 * cam.z, 4, 14);
    ctx.beginPath(); ctx.moveTo((p[0].x + p[1].x) / 2, p[0].y);
    for (var i = 1; i <= n; i++) ctx.arcTo(p[i % n].x, p[i % n].y, p[(i + 1) % n].x, p[(i + 1) % n].y, r);
    ctx.closePath();
    alpha(.5, function () { ctx.fillStyle = C.surface; ctx.fill(); });
    ctx.strokeStyle = C['line-strong']; ctx.lineWidth = 1.3; ctx.setLineDash([11, 4, 2, 4]); ctx.stroke(); ctx.setLineDash([]);
    var label = 'Installation boundary', size = 11, w = capsW(label, size) + 12, lx = p[0].x + clamp(26 * cam.z, 10, 26);
    var ly = V.modeT > .5 ? p[2].y : p[0].y; // top edge in landscape, bottom edge in portrait (the top is busy there)
    if (p[1].x - p[0].x > w + 40) {
      ctx.fillStyle = C.ground; ctx.fillRect(lx - 6, ly - 8, w, 16);
      caps(label, lx, ly + .5, size, C['ink-2'], 600, 'middle');
    }
  }
  function drawExternal(id) {
    var n = byId[id], r = B(id); if (off(r)) return;
    rrect(r.x, r.y, r.w, r.h, 4); ctx.strokeStyle = C['line-strong']; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
    var pad = clamp(r.w * .08, 4, 12), f = fUI(13.5, 600);
    if (r.w > 56 && r.h > 20) {
      var two = r.h > 44;
      T(MW(n.name, f) <= r.w - 2 * pad ? n.name : n.short || clip(n.name, f, r.w - 2 * pad), r.x + pad, two ? r.y + r.h / 2 - 3 : r.y + r.h / 2, f, C.ink, 'left', two ? 'alphabetic' : 'middle');
      if (two) T(clip(n.sub, fUI(12, 400), r.w - 2 * pad), r.x + pad, r.y + r.h / 2 + 4, fUI(12, 400), C['ink-2'], 'left', 'top');
    }
  }
  var HEAD = { machine: 84, vm: 50, group: 50 };
  function machineHead(id, r) {
    var hh = HEAD.machine * cam.z, ts = clamp(r.w / 15, 13, 17), pad = clamp(hh * .2, 5, 15);
    return { hh: hh, ts: ts, pad: pad, sub: (hh >= pad + ts + 19) || !byId[id].children.length && r.h > pad * 2 + ts + 16 };
  }
  function drawMachine(id) {
    var n = byId[id], r = B(id); if (off(r)) return;
    rrect(r.x, r.y, r.w, r.h, 5); ctx.fillStyle = C.surface; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
    var h = machineHead(id, r), right = vitalsWidth(r, id);
    var maxW = r.w - 2 * h.pad - right - 8;
    if (r.w > 60) {
      var nm = n.name; while (nm.length > 3 && capsW(nm, h.ts) > r.w - 2 * h.pad) nm = nm.slice(0, -1);
      caps(nm === n.name ? nm : nm.slice(0, -1) + '\u2026', r.x + h.pad, r.y + h.pad, h.ts, C.ink);
      if (h.sub) { var f = fUI(12.5, 400); T(clip(n.sub, f, maxW), r.x + h.pad, r.y + h.pad + h.ts + 5, f, C['ink-2'], 'left', 'top'); }
    }
  }
  function vitalsWidth(r, id) {
    if (V.la.perf <= .01) return 0;
    var ts = clamp(r.w / 15, 13, 17), need = capsW(byId[id].name, ts) + (M.warnCount(id) && V.la.warnings > .01 ? 46 : 0) + 30;
    return r.w - need >= 150 ? (r.w >= 330 ? 150 : 46) : r.w - need >= 46 ? 46 : 0;
  }
  function drawEnclosure(id) {
    var n = byId[id], r = B(id); if (off(r)) return;
    rrect(r.x, r.y, r.w, r.h, 4); ctx.fillStyle = C.sunken; ctx.fill();
    ctx.strokeStyle = C['line-strong']; ctx.lineWidth = n.kind === 'vm' ? 1.2 : 1;
    if (n.kind === 'vm') ctx.setLineDash([6, 3]); ctx.stroke(); ctx.setLineDash([]);
    var hh = HEAD[n.kind] * cam.z;
    if (hh >= 17 && r.w > 90) alpha(Math.max(V.lod.a1, clamp((hh - 19) / 2, 0, 1)), function () {
      var pad = clamp(hh * .22, 5, 12), f = fUI(13.5, 600), y = r.y + Math.min(hh / 2, 16);
      T(n.name, r.x + pad, y, f, C.ink, 'left', 'middle');
      var nx = r.x + pad + MW(n.name, f) + 10 + (V.la.warnings > .01 && M.warnCount(id) ? 40 * V.la.warnings : 0), f2 = fUI(12.5, 400), room = r.x + r.w - pad - nx - (n.kind === 'vm' && V.la.perf > .01 ? (r.w >= 420 ? 210 : 50) : 0);
      T(clip(n.sub, f2, room), nx, y + .5, f2, C['ink-2'], 'left', 'middle');
    });
  }
  var WORK = ['web', 'api', 'coding', 'revrun', 'r1', 'r2', 'r3', 'gate'];
  function nameRamp() { var m = Infinity; WORK.forEach(function (id) { m = Math.min(m, R(id)[2]); }); return Math.max(V.lod.a1, clamp((m * cam.z - 96) / 4, 0, 1)); }
  function workZones(n, r) {
    var a2 = V.lod.a2, pad = clamp(r.w * .05, 3, 12), top = clamp(r.h * .08, 3, 10), z = { pad: pad, top: top };
    var hasB = !!n.slots || n.id === 'gate';
    if (hasB) {
      var y1 = r.y + r.h * .36, h1 = clamp(r.h * .17, 4, 18), y2 = r.y + top + 46, h2 = clamp(r.h * .15, 24, 34);
      z.bays = { x: r.x + pad, y: lerp(y1, y2, a2), w: r.w - 2 * pad, h: lerp(h1, h2, a2) };
    }
    var mh = clamp(r.h * .055, 3, 7), gap = clamp(r.h * .05, 2, 7), mh2 = lerp(mh, 8, a2);
    z.mem = { x: r.x + pad, w: r.w - 2 * pad, h: mh2, y: r.y + r.h - pad - mh2 };
    z.cpu = { x: r.x + pad, w: r.w - 2 * pad, h: mh, y: z.mem.y - gap - mh };
    z.pitch = mh + gap;
    var sTop = z.bays ? z.bays.y + z.bays.h + 40 : r.y + top + 96, sBot = z.mem.y - 24;
    z.spark = { x: r.x + pad, w: r.w - 2 * pad, y: sTop, h: Math.max(0, sBot - sTop) };
    return z;
  }
  function countFits(n, r, z, ns) { // the slot count yields to the name when both do not fit
    if (V.la.perf <= .01 || !(n.slots || n.id === 'gate')) return false;
    return r.w - 2 * z.pad - 13 - 46 >= MW(n.name, fUI(ns, 600));
  }
  function bayCells(n, zb) {
    var k = n.slots || 1, gapc = clamp(zb.w * .012, 1, 4), cw = (zb.w - gapc * (k - 1)) / k;
    if (n.slots) cw = Math.min(cw, zb.h * lerp(3.2, 5.4, V.lod.a2));
    var cells = []; for (var i = 0; i < k; i++) cells.push({ x: zb.x + i * (cw + gapc), y: zb.y, w: cw, h: zb.h });
    return cells;
  }
  function statusCol(st) { return st === 'crit' ? C.crit : st === 'warn' ? C.warn : C.ok; }
  function statusDot(x, y, st, s) {
    ctx.fillStyle = statusCol(st);
    if (st === 'ok') { ctx.beginPath(); ctx.arc(x, y, s, 0, 6.3); ctx.fill(); }
    else { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-s, -s, 2 * s, 2 * s); ctx.restore(); }
  }
  function drawWork(id) {
    var n = byId[id], r = B(id); if (off(r)) return;
    var a1 = V.lod.a1, a2 = V.lod.a2, st = M.status(id);
    if (n.kind === 'service') chamfer(r.x, r.y, r.w, r.h, clamp(r.h * .12, 3, 12)); else rrect(r.x, r.y, r.w, r.h, 4);
    ctx.fillStyle = C.raised; ctx.fill(); ctx.strokeStyle = C['line-strong']; ctx.lineWidth = 1; ctx.stroke();
    var z = workZones(n, r), ns = lerp(13.5, 16, a2), showName = r.w >= 62 && r.h >= 42;
    if (showName) alpha(nameRamp(), function () {
      var f = fUI(ns, 600), x = r.x + z.pad, y = r.y + z.top + ns / 2 + 1;
      statusDot(x + 3.5, y, st, 3.5); x += 13;
      var right = countFits(n, r, z, ns) ? 46 * a1 : 0;
      T(clip(n.name, f, r.w - 2 * z.pad - 13 - right), x, y + .5, f, C.ink, 'left', 'middle');
      alpha(a2, function () { var f2 = fUI(12.5, 400); T(clip(M.KIND_LABEL[n.kind] + ' · ' + n.sub, f2, r.w - 2 * z.pad), r.x + z.pad, y + ns / 2 + 8, f2, C['ink-2'], 'left', 'top'); });
    });
    if (st !== 'ok' && r.w > 14 && nameRamp() < .5 && V.la.warnings < .5) statusDot(r.x + r.w - Math.min(8, r.w * .2), r.y + Math.min(8, r.h * .2), st, clamp(r.w * .04, 2, 3.5));
    if (z.bays && r.w > 24) {
      var blocked = n.slots && M.usable(id) === 0;
      bayCells(n, z.bays).forEach(function (c) {
        ctx.fillStyle = C.surface; ctx.fillRect(c.x, c.y, c.w, c.h);
        if (blocked) hatch(c.x, c.y, c.w, c.h, C.warn, 5, .9);
        ctx.strokeStyle = blocked ? C.warn : V.la.perf > .5 ? C['line-strong'] : C.line; ctx.lineWidth = 1; ctx.strokeRect(c.x + .5, c.y + .5, c.w - 1, c.h - 1);
      });
    }
  }
  function diskZones(r) {
    var pad = clamp(r.w * .03, 3, 12), h = clamp(r.h * .24, 4, 22);
    return { pad: pad, bar: { x: r.x + pad, y: r.y + r.h * .47, w: r.w - 2 * pad, h: h } };
  }
  function diskSegs(id, bar) {
    var d = M.DISKS[id], x = bar.x, out = [];
    d.segs.forEach(function (s) { var w = bar.w * s.gb / d.total; out.push({ s: s, x: x, w: w }); x += w; });
    return out;
  }
  function drawDisk(id) {
    var n = byId[id], r = B(id); if (off(r)) return;
    var d = M.DISKS[id], z = diskZones(r), a1 = V.lod.a1, pct = M.diskPct(id);
    rrect(r.x, r.y, r.w, r.h, 2); ctx.fillStyle = C.raised; ctx.fill(); ctx.strokeStyle = C['line-strong']; ctx.lineWidth = 1; ctx.stroke();
    var bars = d.mirror ? [{ y: z.bar.y, h: (z.bar.h - 2) / 2 }, { y: z.bar.y + (z.bar.h - 2) / 2 + 2, h: (z.bar.h - 2) / 2 }] : [{ y: z.bar.y, h: z.bar.h }];
    var plain = 1 - Math.max(V.la.storage, V.la.backup * .0);
    bars.forEach(function (b) {
      ctx.fillStyle = C.sunken; ctx.fillRect(z.bar.x, b.y, z.bar.w, b.h);
      alpha(plain, function () { ctx.fillStyle = C['ink-3']; ctx.fillRect(z.bar.x, b.y, z.bar.w * pct / 100, b.h); });
      ctx.strokeStyle = C['line-strong']; ctx.lineWidth = 1; ctx.strokeRect(z.bar.x + .5, b.y + .5, z.bar.w - 1, b.h - 1);
    });
    if (r.w > 90 && r.h > 34) alpha(Math.max(a1, clamp((r.h - 44) / 3, 0, 1)), function () {
      var f = fUI(13.5, 600), y = r.y + Math.min(r.h * .27, 21);
      var pt = Math.round(pct) + '%', pf = fNum(12, 500), pw = MW(pt, pf);
      T(clip(n.name, f, r.w - 2 * z.pad - pw - 10), r.x + z.pad, y, f, C.ink, 'left', 'middle');
      var nx = r.x + z.pad + MW(n.name, f) + 10, f2 = fUI(12.5, 400);
      T(clip(n.sub + (r.w > 420 ? ' · ' + Math.round(M.diskUsed(id)) + ' of ' + d.total + ' GB used' : ''), f2, r.x + r.w - z.pad - pw - 12 - nx), nx, y + .5, f2, C['ink-2'], 'left', 'middle');
      T(pt, r.x + r.w - z.pad, y + .5, pf, pct >= 80 ? C['warn-ink'] : C.ink, 'right', 'middle');
    });
  }
  function ghostVisible() { return Math.max(V.la.backup, V.la.warnings); }
  function drawBase() {
    drawBoundary();
    drawExternal('public'); drawExternal('cdn');
    ['app', 'ws', 'laptop'].forEach(drawMachine);
    ['stack', 'vm'].forEach(drawEnclosure);
    ['web', 'api', 'coding', 'revrun', 'r1', 'r2', 'r3', 'gate'].forEach(drawWork);
    ['disk-app', 'disk-vm'].forEach(drawDisk);
  }
  function drawFootprints() {
    ctx.lineWidth = 1; ctx.strokeStyle = C.line;
    alpha(.9, function () {
      var p = boundaryPts(); ctx.beginPath(); p.forEach(function (q, i) { if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); ctx.closePath(); ctx.setLineDash([11, 4, 2, 4]); ctx.stroke(); ctx.setLineDash([]);
      NODES.forEach(function (n) {
        if (n.kind !== 'machine' && n.kind !== 'vm' && n.kind !== 'group') return; var r = B(n.id);
        if (n.kind === 'machine') { ctx.strokeStyle = C['line-strong']; ctx.lineWidth = 1.2; } else { ctx.strokeStyle = C.line; ctx.lineWidth = 1; }
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        if (n.kind === 'machine' && r.w > 60) { var h = machineHead(n.id, r); alpha(.75, function () { caps(n.name, r.x + h.pad, r.y + h.pad, h.ts, C['ink-2']); }); }
      });
    });
  }

  // ---------- PERF ----------
  function drawPerf() {
    var a1 = V.lod.a1, a2 = V.lod.a2;
    // machines: vitals block in the title band
    ['app', 'ws', 'laptop'].forEach(function (id) {
      var r = B(id); if (off(r)) return; var h = machineHead(id, r), w = vitalsWidth(r, id); if (!w) return;
      var cf = M.cpuShare(id), mf = M.memShare(id), x = r.x + r.w - h.pad - w, y = r.y + h.pad;
      if (w > 100) {
        var f = fUI(11.5, 500), fn = fNum(11.5, 500);
        [['CPU', cf, id + '.cpu'], ['MEM', mf, id + '.mem']].forEach(function (row, i) {
          var yy = y + i * 15 + 6;
          T(row[0], x, yy, f, C['ink-2'], 'left', 'middle');
          meter(row[2], x + 30, yy - 3.5, w - 30 - 38, 7, row[1]);
          T(Math.round(row[1] * 100) + '%', x + w, yy + .5, fn, C.ink, 'right', 'middle');
        });
        var st = M.slotTotals(id), q = M.queueTotal(id);
        if (st.total && h.hh >= h.pad + 30 + 20) {
          var txt = st.used + '/' + st.total + ' slots' + (q != null ? ' · queue ' + q : '');
          T(txt, x + w, y + 30 + 7, fNum(11, 400), C['ink-2'], 'right', 'middle');
        }
      } else { meter(id + '.cpu', x, y + 2, w, 4, cf); meter(id + '.mem', x, y + 9, w, 4, mf); }
    });
    // vm vitals
    (function () {
      var id = 'vm', r = B(id); if (off(r)) return; var hh = HEAD.vm * cam.z; if (hh < 17 || r.w <= 90) return;
      alpha(a1, function () {
        var pad = clamp(hh * .22, 5, 12), y = r.y + Math.min(hh / 2, 16), cf = M.cpuShare(id), mf = M.memShare(id), xr = r.x + r.w - pad;
        if (r.w >= 420) {
          var f = fUI(11.5, 500), fn = fNum(11.5, 500);
          T(Math.round(mf * 100) + '%', xr, y + .5, fn, C.ink, 'right', 'middle'); meter(id + '.mem', xr - 34 - 40, y - 3.5, 40, 7, mf); T('MEM', xr - 34 - 40 - 6, y, f, C['ink-2'], 'right', 'middle');
          var x2 = xr - 34 - 40 - 6 - 26 - 12;
          T(Math.round(cf * 100) + '%', x2, y + .5, fn, C.ink, 'right', 'middle'); meter(id + '.cpu', x2 - 34 - 40, y - 3.5, 40, 7, cf); T('CPU', x2 - 34 - 40 - 6, y, f, C['ink-2'], 'right', 'middle');
        } else { meter(id + '.cpu', xr - 40, y - 6, 40, 4, cf); meter(id + '.mem', xr - 40, y + 1, 40, 4, mf); }
      });
    })();
    // workloads
    ['web', 'api', 'coding', 'revrun', 'r1', 'r2', 'r3', 'gate'].forEach(function (id) {
      var n = byId[id], r = B(id); if (off(r) || r.w < 16) return;
      var z = workZones(n, r), s = S.n[id], cf = M.cpuShare(id), mf = M.memShare(id), host = M.hostOf(id);
      // slot bays fill
      if (n.slots && z.bays) {
        var cells = bayCells(n, z.bays);
        s.slots.forEach(function (sl, i) {
          var c = cells[i], k = V.reduced || SOFT ? 1 : clamp((now - sl.at) / 260, 0, 1); if (k < 1) animUntil = Math.max(animUntil, now + 100);
          var a = sl.job ? ease(k) : 1 - ease(k);
          if (a > 0.01) alpha(a, function () {
            ctx.fillStyle = C.ink; ctx.fillRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
          });
          var job = sl.job;
          if (job && a2 > 0.01 && c.w >= 44 && c.h >= 22) alpha(a2 * a, function () {
            T(job.id, c.x + c.w / 2, c.y + c.h / 2 - 5.5, fNum(10.5, 500), C.surface, 'center', 'middle');
            var el = S.t - job.since; T(Math.floor(el / 60) + ':' + ('0' + el % 60).slice(-2), c.x + c.w / 2, c.y + c.h / 2 + 6.5, fNum(10, 400), C.surface, 'center', 'middle');
          });
        });
      }
      if (id === 'gate' && z.bays) {
        var c0 = bayCells(n, z.bays)[0], g = S.gateRun, pf = g ? clamp((S.t - g.since) / g.dur, 0, 1) : 0, pd = sm('gate.prog', pf);
        if (!g) disp['gate.prog'] = 0;
        if (g) { ctx.fillStyle = C.ink; ctx.fillRect(c0.x + 1, c0.y + 1, (c0.w - 2) * pd, c0.h - 2); }
        if (a2 > 0.01 && c0.h >= 22) alpha(a2, function () {
          var txt = g ? 'suite running · batch of ' + g.n + ' · ' + Math.round(pf * 100) + '%' : 'idle, waiting for a batch';
          var tw = MW(txt, fNum(11, 500));
          var inside = (c0.w - 2) * pd > tw + 16;
          T(txt, inside ? c0.x + 8 : c0.x + (c0.w - 2) * pd + 8, c0.y + c0.h / 2 + .5, fNum(11, 500), inside ? C.surface : C['ink-2'], 'left', 'middle');
        });
      }
      var showName = r.w >= 62 && r.h >= 42;
      if ((id === 'web' || id === 'api') && r.w >= 120 && r.h >= 70) alpha(a1, function () {
        var rate = sm('rq.' + id, S.link[id === 'web' ? 'origin' : 'webapi'].rate), y = lerp(r.y + r.h * .45, r.y + z.top + 58, a2), fn = fNum(lerp(15, 17, a2), 500), txt = rate.toFixed(1);
        T(txt, r.x + z.pad, y, fn, C.ink, 'left', 'middle');
        T('req/s' + (r.w > 190 ? (id === 'web' ? ' from the CDN proxy' : ' from the web app') : ''), r.x + z.pad + MW(txt, fn) + 7, y + 1, fUI(12.5, 400), C['ink-2'], 'left', 'middle');
      });
      // header right: slots in use
      if (showName && countFits(n, r, z, lerp(13.5, 16, a2))) alpha(a1, function () {
        var ns = lerp(13.5, 16, a2), y = r.y + z.top + ns / 2 + 1;
        var txt = n.slots ? M.busy(id) + '/' + n.slots : (S.gateRun ? 'run' : 'idle');
        T(txt, r.x + r.w - z.pad, y + .5, fNum(12, 500), n.slots && M.usable(id) === 0 ? C['warn-ink'] : C.ink, 'right', 'middle');
      });
      // queue tickets
      var q = M.queueOf(id);
      if (q != null && z.bays && r.h >= 60) alpha(a1, function () {
        var y = z.bays.y + z.bays.h + lerp(4, 9, a2), th = lerp(5, 9, a2), tw = lerp(4, 7, a2), x = z.bays.x;
        if (r.w >= 150 || a2 > .5) { var f = fUI(lerp(11, 12.5, a2), 500); T('queue', x, y + th / 2 + .5, f, C['ink-2'], 'left', 'middle'); x += MW('queue', f) + 5; T(String(q), x, y + th / 2 + .5, fNum(lerp(11, 12, a2), 500), C.ink, 'left', 'middle'); x += MW(String(q), fNum(lerp(11, 12, a2), 500)) + 6; }
        var maxN = Math.floor((z.bays.x + z.bays.w - x) / (tw + 2));
        for (var i = 0; i < Math.min(q, maxN); i++) { ctx.fillStyle = C.raised; ctx.fillRect(x + i * (tw + 2), y, tw, th); ctx.strokeStyle = C['ink-2']; ctx.lineWidth = 1; ctx.strokeRect(x + i * (tw + 2) + .5, y + .5, tw - 1, th - 1); }
      });
      // meters
      var labelled = r.w >= 150 && z.pitch >= 11;
      var lw = labelled ? 30 : 0, vwid = labelled ? 44 : 0;
      alpha(1 - a2, function () { // L0 and L1: cpu bar
        if (labelled) alpha(a1, function () { T('CPU', z.cpu.x, z.cpu.y + z.cpu.h / 2 + .5, fUI(11, 500), C['ink-2'], 'left', 'middle'); T(s.cores.toFixed(1), z.cpu.x + z.cpu.w, z.cpu.y + z.cpu.h / 2 + .5, fNum(11, 500), C.ink, 'right', 'middle'); });
        meter(id + '.cpu', z.cpu.x + lw * a1, z.cpu.y, z.cpu.w - (lw + vwid) * a1, z.cpu.h, cf);
      });
      var memLabel = labelled || a2 > .5;
      var mlw = memLabel ? 30 : 0, mvw = a2 > .5 ? 96 : memLabel ? 44 : 0;
      if (memLabel) alpha(a1, function () {
        T('MEM', z.mem.x, z.mem.y + z.mem.h / 2 + .5, fUI(11, 500), C['ink-2'], 'left', 'middle');
        T(a2 > .5 ? s.mem.toFixed(1) + ' / ' + n.memTotal + ' GB' : s.mem.toFixed(1), z.mem.x + z.mem.w, z.mem.y + z.mem.h / 2 + .5, fNum(11, 500), C.ink, 'right', 'middle');
      });
      meter(id + '.mem', z.mem.x + mlw * a1, z.mem.y, z.mem.w - (mlw + mvw) * a1, z.mem.h, a2 > .5 ? s.mem / n.memTotal : mf);
      // L2: cpu sparkline
      if (a2 > 0.01 && z.spark.h > 26) alpha(a2, function () {
        var sp = z.spark, hist = s.hist.cpu, peak = Math.max.apply(null, hist.concat([0.5])), top = Math.max(1, Math.ceil(peak * 1.15 * 2) / 2);
        T('CPU', sp.x, sp.y - 8, fUI(12, 500), C['ink-2'], 'left', 'middle');
        T('cores, last 60 s', sp.x + 30, sp.y - 8, fUI(12, 400), C['ink-3'], 'left', 'middle');
        T(s.cores.toFixed(1) + ' of ' + host.cores, sp.x + sp.w, sp.y - 7.5, fNum(12, 500), C.ink, 'right', 'middle');
        ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sp.x, sp.y + sp.h + .5); ctx.lineTo(sp.x + sp.w, sp.y + sp.h + .5); ctx.stroke();
        ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(sp.x, sp.y + .5); ctx.lineTo(sp.x + sp.w, sp.y + .5); ctx.stroke(); ctx.setLineDash([]);
        T(top.toFixed(1), sp.x + 2, sp.y + 4, fNum(10, 400), C['ink-3'], 'left', 'top');
        var nH = hist.length, px = function (i) { return sp.x + sp.w * (i + (60 - nH)) / 59; }, py = function (v) { return sp.y + sp.h - sp.h * clamp(v / top, 0, 1); };
        ctx.beginPath(); hist.forEach(function (v, i) { if (i) ctx.lineTo(px(i), py(v)); else ctx.moveTo(px(i), py(v)); });
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.lineTo(px(nH - 1), sp.y + sp.h); ctx.lineTo(px(0), sp.y + sp.h); ctx.closePath(); alpha(.08, function () { ctx.fillStyle = C.ink; ctx.fill(); });
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(px(nH - 1), py(hist[nH - 1]), 3, 0, 6.3); ctx.fill();
      });
    });
  }

  // ---------- NETWORK ----------
  function port(spec) {
    var r = B(spec[0]), s = spec[1], t = spec[2];
    if (s === 'l') return { x: r.x, y: r.y + r.h * t, s: s }; if (s === 'r') return { x: r.x + r.w, y: r.y + r.h * t, s: s };
    if (s === 't') return { x: r.x + r.w * t, y: r.y, s: s }; return { x: r.x + r.w * t, y: r.y + r.h, s: s };
  }
  function route(l) {
    var sp = V.modeT < .5 ? l.L : l.P, A = port(sp.a), Bp = port(sp.b), ha = A.s === 'l' || A.s === 'r', hb = Bp.s === 'l' || Bp.s === 'r';
    if (l.kind === 'branch') return [A, { x: A.x, y: Bp.y }, Bp];
    if (ha && hb) {
      if (A.s === Bp.s) { var g = (sp.gap || 15) * cam.z, gx = A.s === 'r' ? Math.max(A.x, Bp.x) + g : Math.min(A.x, Bp.x) - g; return [A, { x: gx, y: A.y }, { x: gx, y: Bp.y }, Bp]; }
      if (Math.abs(A.y - Bp.y) < 2) return [A, { x: Bp.x, y: A.y }];
      var mx = sp.mid != null ? sx(sp.mid) : (A.x + Bp.x) / 2; return [A, { x: mx, y: A.y }, { x: mx, y: Bp.y }, Bp];
    }
    if (!ha && !hb) { if (Math.abs(A.x - Bp.x) < 4) return [A, { x: A.x, y: Bp.y }]; var my = (A.y + Bp.y) / 2; return [A, { x: A.x, y: my }, { x: Bp.x, y: my }, Bp]; }
    if (ha) return [A, { x: Bp.x, y: A.y }, Bp];
    return [A, { x: A.x, y: Bp.y }, Bp];
  }
  function polyPath(p, r) {
    ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y);
    for (var i = 1; i < p.length - 1; i++) { var d = Math.min(r, dist(p[i - 1], p[i]) / 2, dist(p[i], p[i + 1]) / 2); ctx.arcTo(p[i].x, p[i].y, p[i + 1].x, p[i + 1].y, d); }
    ctx.lineTo(p[p.length - 1].x, p[p.length - 1].y);
  }
  function dist(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
  function pathLen(p) { var L = 0; for (var i = 1; i < p.length; i++) L += dist(p[i - 1], p[i]); return L; }
  function pointAt(p, d) { for (var i = 1; i < p.length; i++) { var L = dist(p[i - 1], p[i]); if (d <= L || i === p.length - 1) { var t = L ? clamp(d / L, 0, 1) : 0; return { x: lerp(p[i - 1].x, p[i].x, t), y: lerp(p[i - 1].y, p[i].y, t) }; } d -= L; } return p[0]; }
  var LAB = {
    pub: { L: { seg: 0, t: .5, side: 't' } },
    origin: { L: { seg: 0, t: .13, side: 'r', one: true, ok: function () { return (M.LAYOUT.L.boundary[0][1] - M.LAYOUT.L.cdn[1] - M.LAYOUT.L.cdn[3]) * cam.z >= 17; } } },
    tunnel: { L: { seg: 2, t: 0, side: 't', ok: function () { return (R('ws')[0] - R('app')[0] - R('app')[2]) * cam.z >= 84; } }, P: { seg: 1, t: .4326, side: 'l', ok: function () { return (R('ws')[1] - R('app')[1] - R('app')[3]) * cam.z >= 34; } } },
    overlay: { L: { seg: 0, t: .5, side: 'r' }, P: { seg: 0, t: .5, side: 'r' } }
  };
  var LSTYLE = { public: { w: 1.7 }, tunnel: { w: 3.2 }, overlay: { w: 1.7, dash: [7, 4] }, internal: { w: 1.1 }, branch: { w: 1.1 } };
  function linkTouches(l, id) { if (!id) return true; var e = M.LINK_ENDS[l.id], set = [id].concat(M.descendants(id)); return set.indexOf(e[0]) >= 0 || set.indexOf(e[1]) >= 0 || (l.kind === 'branch' && id === 'vm'); }
  function drawNetwork() {
    var a1 = V.lod.a1, mt = Math.abs(2 * V.modeT - 1), bp = boundaryPts();
    M.LINKS.forEach(function (l) {
      var la = (l.lod ? a1 : 1) * mt; if (la <= 0.01) return;
      var p = route(l), st = LSTYLE[l.kind], ls = S.link[l.id], dim = V.sel && !linkTouches(l, V.sel) ? .32 : 1, len = pathLen(p);
      alpha(la * dim, function () {
        ctx.strokeStyle = C.net; ctx.lineWidth = st.w; ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
        if (st.dash) ctx.setLineDash(st.dash);
        alpha(l.kind === 'tunnel' ? .34 : .62, function () { polyPath(p, 8); ctx.stroke(); });
        ctx.setLineDash([]);
        if (l.kind === 'tunnel') { ctx.lineWidth = 1; [-1, 1].forEach(function (o) { var q = offsetPoly(p, o * st.w / 2); polyPath(q, 8); ctx.stroke(); }); }
        // flow: dash speed follows the measured rate
        if (!V.reduced && ls.flow > 0.015 && len > 24) {
          var ph = phase[l.id] || 0; if (!S.paused && !SOFT) { ph += (10 + 95 * ls.flow) * fdt / 1000; phase[l.id] = ph; }
          var spacing = 26, r = l.kind === 'tunnel' ? 2.1 : l.kind === 'internal' || l.kind === 'branch' ? 1.5 : 1.9;
          ctx.fillStyle = C.net;
          for (var d = ph % spacing; d < len; d += spacing) { var q = pointAt(p, d); ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, 6.3); ctx.fill(); }
        }
        // ends: port at the origin, arrowhead at the receiver
        var e = p[p.length - 1], f = p[p.length - 2], ang = Math.atan2(e.y - f.y, e.x - f.x), as = l.kind === 'branch' ? 0 : l.kind === 'internal' ? 5 : 6.5;
        ctx.fillStyle = C.net;
        if (l.kind !== 'overlay' && as) { ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x - as * Math.cos(ang - .45), e.y - as * Math.sin(ang - .45)); ctx.lineTo(e.x - as * Math.cos(ang + .45), e.y - as * Math.sin(ang + .45)); ctx.closePath(); ctx.fill(); }
        else if (l.kind === 'overlay') { ctx.beginPath(); ctx.arc(e.x, e.y, 3, 0, 6.3); ctx.fill(); }
        if (l.kind !== 'branch') { ctx.beginPath(); ctx.arc(p[0].x, p[0].y, l.kind === 'internal' ? 2.2 : 3, 0, 6.3); ctx.fill(); }
        // gate marker where the link crosses the installation boundary
        crossings(p, bp).forEach(function (c) { ctx.fillStyle = C.ground; ctx.strokeStyle = C.net; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.rect(c.x - 4, c.y - 4, 8, 8); ctx.fill(); ctx.stroke(); });
        // label
        var spec = LAB[l.id] && LAB[l.id][V.modeT < .5 ? 'L' : 'P'];
        if (spec && p[spec.seg + 1] && (!spec.ok || spec.ok())) {
          var s0 = p[spec.seg], s1 = p[spec.seg + 1], ax = lerp(s0.x, s1.x, spec.t), ay = lerp(s0.y, s1.y, spec.t), segLen = dist(s0, s1);
          var fl = fUI(12.5, 600), fr = fNum(11.5, 500), rate = fmtRate(sm('lr.' + l.id, ls.rate), l.unit), wl = MW(l.label, fl), wr = MW('000.0 ' + l.unit, fr);
          if (spec.side === 't') {
            var w = Math.max(wl, wr) + 10; if (segLen < 20 && spec.t !== 0) return; if (spec.t !== 0 && segLen < w - 14) return;
            ctx.fillStyle = C.ground; alpha(.86, function () { ctx.fillRect(ax - w / 2, ay - 37, w, 31); });
            T(l.label, ax, ay - 26, fl, C.net, 'center', 'middle'); T(rate, ax, ay - 13, fr, C.ink, 'center', 'middle');
          } else {
            if (segLen < 15) return; var two = segLen >= 40 && !spec.one, w2 = two ? Math.max(wl, wr) : wl + 8 + wr, sgn = spec.side === 'r' ? 1 : -1, x0 = ax + sgn * 9, al = sgn > 0 ? 'left' : 'right';
            ctx.fillStyle = C.ground; alpha(.86, function () { ctx.fillRect(sgn > 0 ? x0 - 3 : x0 - w2 - 3, ay - (two ? 15 : 8), w2 + 6, two ? 30 : 16); });
            if (two) { T(l.label, x0, ay - 7, fl, C.net, al, 'middle'); T(rate, x0, ay + 7, fr, C.ink, al, 'middle'); }
            else if (sgn > 0) { T(l.label, x0, ay, fl, C.net, 'left', 'middle'); T(rate, x0 + wl + 8, ay + .5, fr, C.ink, 'left', 'middle'); }
            else { T(rate, x0, ay + .5, fr, C.ink, 'right', 'middle'); T(l.label, x0 - MW(rate, fr) - 8, ay, fl, C.net, 'right', 'middle'); }
          }
        }
      });
    });
  }
  function offsetPoly(p, o) { // parallel offset for axis-aligned polylines
    return p.map(function (q, i) {
      var a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = 0, dy = 0;
      if (i > 0) { if (Math.abs(q.x - a.x) > Math.abs(q.y - a.y)) dy += o * Math.sign(q.x - a.x); else dx -= o * Math.sign(q.y - a.y); }
      if (i < p.length - 1) { if (Math.abs(b.x - q.x) > Math.abs(b.y - q.y)) dy += o * Math.sign(b.x - q.x); else dx -= o * Math.sign(b.y - q.y); }
      if (i > 0 && i < p.length - 1) { dx = clamp(dx, -Math.abs(o), Math.abs(o)); dy = clamp(dy, -Math.abs(o), Math.abs(o)); }
      return { x: q.x + dx, y: q.y + dy };
    });
  }
  function crossings(p, poly) {
    var out = [];
    for (var i = 1; i < p.length; i++) for (var j = 0; j < poly.length; j++) {
      var a = p[i - 1], b = p[i], c = poly[j], d = poly[(j + 1) % poly.length];
      var hv = Math.abs(a.y - b.y) < .5, hp = Math.abs(c.y - d.y) < .5;
      if (hv === hp) continue;
      var X = hv ? c.x : a.x, Y = hv ? a.y : c.y;
      var in1 = hv ? between(X, a.x, b.x) && between(Y, c.y, d.y) : between(Y, a.y, b.y) && between(X, c.x, d.x);
      if (in1) out.push({ x: X, y: Y });
    }
    return out;
  }
  function between(v, a, b) { return v > Math.min(a, b) + 1 && v < Math.max(a, b) - 1; }

  // ---------- STORAGE ----------
  var SEG_A = { repo: 1, images: .5, projects: .74, snap: .28, rw: 1, sys: .5 };
  function drawStorage() {
    var a1 = V.lod.a1, a2 = V.lod.a2;
    ['disk-app', 'disk-vm'].forEach(function (id) {
      var r = B(id); if (off(r)) return; var d = M.DISKS[id], z = diskZones(r), segs = diskSegs(id, z.bar);
      var bars = d.mirror ? [{ y: z.bar.y, h: (z.bar.h - 2) / 2 }, { y: z.bar.y + (z.bar.h - 2) / 2 + 2, h: (z.bar.h - 2) / 2 }] : [{ y: z.bar.y, h: z.bar.h }];
      bars.forEach(function (b) {
        segs.forEach(function (g) {
          alpha(SEG_A[g.s.id] || .6, function () { ctx.fillStyle = C.sto; ctx.fillRect(g.x, b.y, Math.max(1, g.w - 1), b.h); });
        });
        ctx.strokeStyle = C.sto; ctx.lineWidth = 1; ctx.strokeRect(z.bar.x + .5, b.y + .5, z.bar.w - 1, b.h - 1);
      });
      var ly = z.bar.y + z.bar.h + 5;
      if (ly + 12 < r.y + r.h && r.w > 120) alpha(a1, function () {
        var f = fUI(12, 500), fn = fNum(11, 400), endX = z.bar.x;
        segs.forEach(function (g) {
          var txt = g.s.name, full = txt + '  ' + Math.round(g.s.gb) + ' GB';
          var x = Math.max(g.x, endX + 8); var room = g.x + g.w - x + (g === segs[segs.length - 1] ? z.bar.x + z.bar.w - g.x - g.w : 0);
          var s = MW(full, f) <= room ? full : MW(txt, f) <= room ? txt : '';
          if (!s) return;
          ctx.fillStyle = C.sto; alpha(SEG_A[g.s.id] || .6, function () { ctx.fillRect(x, ly + 2.5, 6, 6); });
          T(s, x + 9, ly + 6, f, C['ink-2'], 'left', 'middle'); endX = x + 9 + MW(s, f);
        });
        var free = d.total - M.diskUsed(id), ft = Math.round(free) + ' GB free';
        if (z.bar.x + z.bar.w - MW(ft, fn) > endX + 14) T(ft, z.bar.x + z.bar.w, ly + 6.5, fn, C['ink-2'], 'right', 'middle');
      });
      if (d.mirror && r.h > 60 && r.w > 300) alpha(a2, function () {
        T('disk A', z.bar.x - 0, z.bar.y - 6, fNum(10, 400), C['ink-3'], 'left', 'bottom');
      });
    });
    // tethers: who writes where (app host)
    alpha(a1 * Math.abs(2 * V.modeT - 1), function () {
      var d = B('disk-app'), z = diskZones(d), segs = diskSegs('disk-app', z.bar), cod = B('coding'), rev = B('revrun'), api = B('api');
      var repo = segs.filter(function (g) { return g.s.id === 'repo'; })[0], prj = segs.filter(function (g) { return g.s.id === 'projects'; })[0];
      ctx.strokeStyle = C.sto; ctx.fillStyle = C.sto; ctx.lineWidth = 1.2; ctx.setLineDash([2, 3]);
      var x1 = clamp(cod.x + cod.w * .2, repo.x + 4, repo.x + repo.w - 4);
      ctx.beginPath(); ctx.moveTo(x1, cod.y + cod.h); ctx.lineTo(x1, z.bar.y); ctx.stroke();
      var x2 = clamp((cod.x + cod.w + rev.x) / 2, prj.x + 4, prj.x + prj.w - 4);
      ctx.beginPath(); ctx.moveTo(x2, api.y + api.h); ctx.lineTo(x2, z.bar.y); ctx.stroke();
      ctx.setLineDash([]);
      [[x1, cod.y + cod.h], [x2, api.y + api.h]].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 2.5, 0, 6.3); ctx.fill(); });
      [x1, x2].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x, z.bar.y); ctx.lineTo(x - 3.5, z.bar.y - 6); ctx.lineTo(x + 3.5, z.bar.y - 6); ctx.closePath(); ctx.fill(); });
    });
  }

  // ---------- BACKUP and the missing off-host target ----------
  function ghostLink() {
    var l = V.modeT < .5, a = port(['disk-app', l ? 'r' : 'b', l ? .5 : .25]), g = B('offsite');
    if (l) { var b = { x: g.x, y: g.y + g.h * .5 }, ar = R('app'), mx = sx(ar[0] + ar[2] + 20); return [a, { x: mx, y: a.y }, { x: mx, y: b.y }, b]; }
    return [a, { x: a.x, y: g.y }];
  }
  function drawGhost(a) {
    var r = B('offsite'); if (off(r)) return;
    alpha(a, function () {
      rrect(r.x, r.y, r.w, r.h, 4); alpha(.5, function () { ctx.fillStyle = C['crit-soft']; ctx.fill(); });
      hatch(r.x, r.y, r.w, r.h, C.crit, 9, .18);
      ctx.strokeStyle = C.crit; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]); rrect(r.x, r.y, r.w, r.h, 4); ctx.stroke(); ctx.setLineDash([]);
      var pad = clamp(r.w * .06, 4, 12);
      if (r.w > 80 && r.h > 24) {
        var f = fUI(13.5, 600), two = r.h > 40, y = two ? r.y + r.h / 2 - 9 : r.y + r.h / 2;
        var gn = ['Off-host backup target', 'Off-host backup', 'No off-host copy'].filter(function (t) { return MW(t, f) <= r.w - 2 * pad; })[0] || clip('Off-host backup', f, r.w - 2 * pad);
        T(gn, r.x + pad, y, f, C.ink, 'left', 'middle');
        if (two) T(clip(V.lod.a1 > .5 ? 'not configured: no key, no target' : 'not configured', fUI(12.5, 500), r.w - 2 * pad), r.x + pad, y + 17, fUI(12.5, 500), C.crit, 'left', 'middle');
      }
      // the link that does not exist: dashed, with a break mark
      var p = ghostLink(); ctx.strokeStyle = C.crit; ctx.lineWidth = 1.4; ctx.setLineDash([3, 5]); polyPath(p, 6); ctx.stroke(); ctx.setLineDash([]);
      var m = pointAt(p, pathLen(p) * .5); ctx.fillStyle = C.ground; ctx.beginPath(); ctx.arc(m.x, m.y, 7, 0, 6.3); ctx.fill();
      ctx.strokeStyle = C.crit; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(m.x - 4, m.y - 4); ctx.lineTo(m.x + 4, m.y + 4); ctx.moveTo(m.x + 4, m.y - 4); ctx.lineTo(m.x - 4, m.y + 4); ctx.stroke();
    });
  }
  function drawBackup() {
    var a1 = V.lod.a1;
    var r = B('disk-app'); if (!off(r)) {
      var d = M.DISKS['disk-app'], z = diskZones(r), segs = diskSegs('disk-app', z.bar), snap = segs.filter(function (g) { return g.s.snapshot; })[0];
      var bx = snap.x, bw = Math.max(3, snap.w - 1);
      ctx.fillStyle = C.raised; ctx.fillRect(bx, z.bar.y, bw, z.bar.h);
      hatch(bx, z.bar.y, bw, z.bar.h, C.bak, 4, 1);
      ctx.strokeStyle = C.bak; ctx.lineWidth = 1.6; ctx.strokeRect(bx, z.bar.y - 1.5, bw, z.bar.h + 3);
      var ly = z.bar.y - 9;
      if (r.w > 200 && ly - 6 > r.y + Math.min(r.h * .24, 18) + 9) alpha(a1, function () {
        var f = fUI(12, 600), txt = r.w > 520 ? 'only copy: manual snapshot, 23 days old, same disks' : 'only copy, same disks', w = MW(txt, f);
        var x = clamp(bx - 18, z.bar.x, z.bar.x + z.bar.w - w);
        T(txt, x, ly, f, C.bak, 'left', 'middle');
      });
    }
    var v = B('disk-vm'); if (!off(v) && v.w > 150 && v.h > 50) alpha(a1, function () {
      var z2 = diskZones(v), f = fUI(12, 600);
      T(clip('no backup, workspaces can be rebuilt', f, z2.bar.w), z2.bar.x, z2.bar.y - 9 > v.y + Math.min(v.h * .24, 18) + 12 ? z2.bar.y - 9 : z2.bar.y + z2.bar.h + (V.la.storage > .5 ? 22 : 9), f, C.bak, 'left', 'middle');
    });
  }

  // ---------- WARNINGS ----------
  function badge(x, y, sev, text, alignRight) {
    var f = fUI(12, 600), col = sev === 'crit' ? C.crit : C['warn-ink'], bg = sev === 'crit' ? C['crit-soft'] : C['warn-soft'], edge = sev === 'crit' ? C.crit : C.warn;
    var w = text ? MW(text, f) + 27 : 18, h = 18, x0 = alignRight ? x - w : x;
    rrect(x0, y - h / 2, w, h, 9); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke();
    triangle(x0 + 9, y + .5, 9, edge);
    ctx.fillStyle = bg; ctx.fillRect(x0 + 8.4, y - 2.2, 1.3, 3.4); ctx.fillRect(x0 + 8.4, y + 2.2, 1.3, 1.3);
    if (text) T(text, x0 + 18, y + .5, f, col, 'left', 'middle');
    return w;
  }
  function drawWarnings() {
    var a1 = V.lod.a1, ws = M.warnings(), byNode = {};
    ws.forEach(function (w) { (byNode[w.node] = byNode[w.node] || []).push(w); });
    Object.keys(byNode).forEach(function (id) {
      var r = B(id); if (off(r)) return; var list = byNode[id], crit = list.some(function (w) { return w.sev === 'crit'; });
      alpha(.1, function () { ctx.fillStyle = crit ? C.crit : C.warn; ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2); });
      ctx.strokeStyle = crit ? C.crit : C.warn; ctx.lineWidth = 1.5; ctx.strokeRect(r.x + .5, r.y + .5, r.w - 1, r.h - 1);
      var x = r.x + r.w - 6, text = a1 > .5 && r.w > 150 * list.length + (list.length > 1 ? 130 : 0);
      list.forEach(function (w) { x -= badge(x, r.y, w.sev, text ? w.short : '', true) + 4; });
    });
    // roll-up count on machines and enclosures: sum of the children shown inside
    ['app', 'ws', 'vm', 'stack', 'laptop'].forEach(function (id) {
      var n = byId[id], c = M.warnCount(id); if (!c) return; var r = B(id); if (off(r) || r.w < 70) return;
      var deep = M.warningsFor(id, true), sev = deep.some(function (w) { return w.sev === 'crit'; }) ? 'crit' : 'warn';
      if (n.kind === 'machine') { var h = machineHead(id, r); badge(r.x + h.pad + capsW(n.name, h.ts) + 10, r.y + h.pad + h.ts / 2, sev, String(c)); }
      else { var hh = HEAD[n.kind] * cam.z; if (hh < 17) return; alpha(Math.max(a1, clamp((hh - 19) / 2, 0, 1)), function () { badge(r.x + clamp(hh * .22, 5, 12) + MW(n.name, fUI(13.5, 600)) + 8, r.y + Math.min(hh / 2, 16), sev, String(c)); }); }
    });
  }

  // ---------- selection ----------
  function outline(id, col, w, o) { var r = B(id); ctx.strokeStyle = col; ctx.lineWidth = w; rrect(r.x - o, r.y - o, r.w + 2 * o, r.h + 2 * o, 5 + o); ctx.stroke(); }
  function drawSelection() {
    if (V.hover && V.hover !== V.sel) alpha(.55, function () { outline(V.hover, C.accent, 1.5, 2.5); });
    if (V.sel) outline(V.sel, C.accent, 2.5, 3.5);
  }

  // ---------- frame ----------
  function drawGrid() {
    var z = cam.z, step = 100; if (step * z < 14) step = 500; var sp = step * z;
    var x0 = Math.floor((cam.x - vw / 2 / z) / step) * step, y0 = Math.floor((cam.y - vh / 2 / z) / step) * step;
    ctx.lineWidth = 1; ctx.beginPath();
    for (var x = x0; sx(x) < vw; x += step) { var X = Math.round(sx(x)) + .5; ctx.moveTo(X, 0); ctx.lineTo(X, vh); }
    for (var y = y0; sy(y) < vh; y += step) { var Y = Math.round(sy(y)) + .5; ctx.moveTo(0, Y); ctx.lineTo(vw, Y); }
    ctx.strokeStyle = C.grid; alpha(clamp((sp - 12) / 30, .35, 1), function () { ctx.stroke(); });
  }
  var DRAW = { storage: drawStorage, backup: drawBackup, network: drawNetwork, perf: drawPerf, warnings: drawWarnings };
  function draw() {
    stackParams();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = C.ground; ctx.fillRect(0, 0, vw, vh);
    if (!SP) {
      drawGrid(); drawBase();
      alpha(ghostVisible(), function () { drawGhost(1); });
      LAYER_ORDER.forEach(function (k) { alpha(V.la[k], DRAW[k]); });
      drawSelection();
      return;
    }
    var sheets = sheetList(), b = B('bounds'), m = 26 * cam.z;
    sheets.forEach(function (k, i) {
      setTf(i);
      // the sheet itself
      ctx.fillStyle = i === 0 ? C.ground : C.surface;
      alpha(i === 0 ? 1 : .52 * SP.t, function () { ctx.fillRect(b.x - m, b.y - m, b.w + 2 * m, b.h + 2 * m); });
      alpha(SP.t, function () {
        ctx.strokeStyle = C[LAYER_COL[k]]; ctx.lineWidth = 1.3; ctx.strokeRect(b.x - m, b.y - m, b.w + 2 * m, b.h + 2 * m);
        var size = clamp(14 / Math.max(.5, V.stackScale), 14, 24);
        caps(LAYER_NAME[k], b.x - m + 2, b.y + b.h + m + 7, size, C[LAYER_COL[k]], 600, 'top');
      });
      if (k === 'base') { drawBase(); alpha(ghostVisible(), function () { drawGhost(1); }); }
      else {
        alpha(SP.t, drawFootprints);
        if (k === 'backup' || k === 'warnings') alpha(SP.t, function () { drawGhost(1); });
        if (k === 'storage' || k === 'backup') alpha(SP.t, function () { ['disk-app', 'disk-vm'].forEach(drawDisk); });
        if (k === 'perf') alpha(SP.t, function () { ['web', 'api', 'coding', 'revrun', 'r1', 'r2', 'r3', 'gate'].forEach(drawWork); });
        alpha(V.la[k], DRAW[k]);
      }
      if (V.sel) outline(V.sel, C.accent, 2, 3);
      if (i === 0 && V.hover && V.hover !== V.sel) alpha(.55, function () { outline(V.hover, C.accent, 1.5, 2.5); });
    });
    // pins: the selected node is the same footprint on every sheet
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (V.sel && sheets.length > 1) alpha(.7 * SP.t, function () {
      var r = B(V.sel), top = sheets.length - 1;
      ctx.strokeStyle = C.accent; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath();
      [[r.x - 3, r.y - 3], [r.x + r.w + 3, r.y - 3], [r.x + r.w + 3, r.y + r.h + 3], [r.x - 3, r.y + r.h + 3]].forEach(function (q) {
        var p0 = fromFlat(q[0], q[1], 0), p1 = fromFlat(q[0], q[1], top); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y);
      });
      ctx.stroke(); ctx.setLineDash([]);
    });
  }

  // ---------- animation state ----------
  function approach(v, target, ms) { if (V.reduced) return target; var s = fdt / ms; return v < target ? Math.min(target, v + s) : Math.max(target, v - s); }
  function step() {
    var busyAnim = false;
    var mTarget = V.mode === 'P' ? 1 : 0;
    if (V.modeRaw !== mTarget) { V.modeRaw = approach(V.modeRaw, mTarget, 420); V.modeT = smooth(V.modeRaw); busyAnim = true; }
    var sTarget = V.stack ? 1 : 0;
    if (V.stackRaw !== sTarget) { V.stackRaw = approach(V.stackRaw, sTarget, 460); busyAnim = true; }
    LAYER_ORDER.forEach(function (k) { var t = V.layers[k] ? 1 : 0; if (V.la[k] !== t) { V.la[k] = approach(V.la[k], t, 190); busyAnim = true; } });
    if (fly) {
      var k = V.reduced ? 1 : clamp((now - fly.t0) / fly.dur, 0, 1), e = ease(k);
      cam.z = Math.exp(lerp(Math.log(fly.from.z), Math.log(fly.to.z), e));
      cam.x = lerp(fly.from.x, fly.to.x, e); cam.y = lerp(fly.from.y, fly.to.y, e);
      if (k >= 1) fly = null; busyAnim = true;
    }
    if (zoomT) {
      var f = V.reduced ? 1 : 1 - Math.exp(-fdt / 70), nz = Math.exp(lerp(Math.log(cam.z), Math.log(zoomT.z), f));
      if (Math.abs(nz - zoomT.z) < zoomT.z * .002) nz = zoomT.z;
      zoomAbout(zoomT.px, zoomT.py, nz); if (nz === zoomT.z) zoomT = null; busyAnim = true;
    }
    if (inertia) {
      var d = deltaFlat(inertia.vx * fdt, inertia.vy * fdt); cam.x -= d.x / cam.z; cam.y -= d.y / cam.z;
      var dec = Math.exp(-fdt / 190); inertia.vx *= dec; inertia.vy *= dec;
      if (Math.abs(inertia.vx) + Math.abs(inertia.vy) < 0.02) inertia = null; busyAnim = true;
    }
    clampCam();
    // semantic level with a little hysteresis, then a timed cross-fade
    var L = V.lod, lv = L.level, z = cam.z;
    if (lv === 0 && z > L.th1 * 1.02) lv = 1; else if (lv >= 1 && z < L.th1 * .98) lv = 0;
    if (lv === 1 && z > L.th2 * 1.02) lv = 2; else if (lv === 2 && z < L.th2 * .98) lv = z < L.th1 * .98 ? 0 : 1;
    if (lv !== L.level) { L.level = lv; if (V.onLevel) V.onLevel(lv); }
    var t1 = lv >= 1 ? 1 : 0, t2 = lv >= 2 ? 1 : 0;
    if (L.a1 !== t1) { L.a1 = approach(L.a1, t1, 190); busyAnim = true; }
    if (L.a2 !== t2) { L.a2 = approach(L.a2, t2, 190); busyAnim = true; }
    if (busyAnim) animUntil = Math.max(animUntil, now + 60);
    notifyContext();
  }
  var lastCtx = '';
  function notifyContext() { var c = contextId() || ''; if (c !== lastCtx) { lastCtx = c; if (V.onContext) V.onContext(c || null); } }
  function clampCam() {
    var b = R('bounds'); cam.z = clamp(cam.z, V.zMin, V.zMax);
    cam.x = clamp(cam.x, b[0] - 200, b[0] + b[2] + 200); cam.y = clamp(cam.y, b[1] - 200, b[1] + b[3] + 200);
  }
  function flowing() { return V.layers.network && !V.reduced && !SOFT && !S.paused && !document.hidden; }
  function frame(t) {
    raf = 0;
    fdt = Math.min(64, Math.max(1, t - now)); now = t;
    step(); draw();
    if (now < animUntil || flowing()) request();
  }
  function request() { if (!raf) raf = requestAnimationFrame(frame); }
  function invalidate(ms) { animUntil = Math.max(animUntil, performance.now() + (ms || 0)); request(); }

  // ---------- hit testing and context ----------
  function hitFlat(x, y, slop) {
    var best = null, bd = -1;
    NODES.forEach(function (n) {
      if (n.kind === 'ghost' && ghostVisible() < .5) return;
      var b = B(n.id); if (x >= b.x - slop && x <= b.x + b.w + slop && y >= b.y - slop && y <= b.y + b.h + slop) { var d = M.path(n.id).length; if (d > bd) { bd = d; best = n.id; } }
    });
    return best;
  }
  function nodeAt(px, py, slop) {
    if (!SP) return hitFlat(px, py, slop || 0);
    for (var k = SP.n - 1; k >= 0; k--) { var p = toFlat(px, py, k), id = hitFlat(p.x, p.y, 0); if (id) return id; }
    return null;
  }
  function contextId() {
    var lv = V.lod.level; if (lv === 0) return null;
    var a = avail(), id = hitFlat(a.x + a.w / 2, a.y + a.h / 2, 0); if (!id) return null;
    if (lv === 1) { while (id && isLeaf(byId[id])) id = byId[id].parent; }
    return id;
  }

  // ---------- camera control ----------
  function zoomAbout(px, py, nz) {
    nz = clamp(nz, V.zMin, V.zMax);
    var p = toFlat(px, py, 0), wx = (p.x - vw / 2) / cam.z + cam.x, wy = (p.y - vh / 2) / cam.z + cam.y;
    cam.z = nz; cam.x = wx - (p.x - vw / 2) / nz; cam.y = wy - (p.y - vh / 2) / nz;
  }
  function flyTo(c, dur) { zoomT = null; inertia = null; fly = { from: { x: cam.x, y: cam.y, z: cam.z }, to: c, t0: performance.now(), dur: dur || 380 }; invalidate(dur || 380); }
  V.fit = function () { flyTo(camFor(null)); };
  V.focus = function (id) { if (!id) return V.fit(); flyTo(camFor(id)); };
  V.zoomBy = function (f) { var a = avail(); zoomT = { z: clamp((zoomT ? zoomT.z : cam.z) * f, V.zMin, V.zMax), px: a.x + a.w / 2, py: a.y + a.h / 2 }; fly = null; invalidate(300); };
  V.panBy = function (dx, dy) { flyTo({ x: cam.x + dx / cam.z, y: cam.y + dy / cam.z, z: cam.z }, 200); };
  V.ensureVisible = function (id) {
    var r = B(id), a = avail(), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    if (SP) return;
    if (cx > a.x + 20 && cx < a.x + a.w - 20 && cy > a.y + 20 && cy < a.y + a.h - 20 && r.y + Math.min(r.h, 60) < a.y + a.h) return;
    var tx = a.x + a.w / 2, ty = r.h > a.h ? a.y + 20 + r.h / 2 : a.y + a.h / 2;
    flyTo({ x: cam.x + (cx - tx) / cam.z, y: cam.y + (cy - ty) / cam.z, z: cam.z }, 300);
  };
  V.toLevel = function (lv) {
    if (lv === 0) return V.fit();
    var id = V.sel || contextId() || 'app';
    if (lv === 1) { while (id && isLeaf(byId[id])) id = byId[id].parent; if (byId[id].kind === 'external' || byId[id].kind === 'ghost') id = 'app'; if (byId[id].kind === 'group') id = byId[id].parent; return V.focus(id); }
    if (!isLeaf(byId[id])) { var kids = M.descendants(id).filter(function (c) { return isLeaf(byId[c]) && byId[c].kind !== 'disk'; }); id = kids.length ? kids[kids.length > 1 ? 1 : 0] : 'api'; }
    V.focus(id); V.select(id);
  };
  V.select = function (id, silent) { if (id === V.sel) return; V.sel = id || null; invalidate(); if (!silent && V.onSelect) V.onSelect(V.sel); };
  V.setLayer = function (k, on) { V.layers[k] = on; if (V.stack) fitStackSoon(); invalidate(260); };
  V.setStack = function (on) {
    if (on === V.stack) return; V.stack = on;
    if (on) { fitStackScale(); flyTo(camFor(null), 420); }
    invalidate(520); if (V.onStack) V.onStack(on);
  };
  function fitStackSoon() { fitStackScale(); }
  V.setInsets = function (ins, base, wide) { V.insets = ins; if (base) V.baseInsets = base; if (wide) V.wideInsets = wide; computeLevels(); if (V.stack) fitStackScale(); invalidate(); };
  V.setTheme = function () { readTokens(); invalidate(); };
  V.onTick = function () {
    var t = performance.now();
    Object.keys(disp).forEach(function (k) { if (k.indexOf('lr.') !== 0) ghost[k] = { from: disp[k], at: t }; });
    if (SOFT) { M.LINKS.forEach(function (l) { phase[l.id] = (phase[l.id] || 0) + 10 + 95 * S.link[l.id].flow; }); invalidate(0); return; }
    invalidate(900);
  };
  V.invalidate = invalidate; V.soft = SOFT; V.camFor = camFor; V.contextId = contextId; V.nodeAt = nodeAt; V.box = B;
  V.jump = function (id) { var c = camFor(id || null); cam.x = c.x; cam.y = c.y; cam.z = c.z; fly = null; zoomT = null; step(); V.lod.a1 = V.lod.level >= 1 ? 1 : 0; V.lod.a2 = V.lod.level >= 2 ? 1 : 0; invalidate(); notifyContext(); };
  V.settle = function () { V.stackRaw = V.stack ? 1 : 0; LAYER_ORDER.forEach(function (k) { V.la[k] = V.layers[k] ? 1 : 0; }); V.modeRaw = V.mode === 'P' ? 1 : 0; V.modeT = V.modeRaw; if (fly) { cam.x = fly.to.x; cam.y = fly.to.y; cam.z = fly.to.z; fly = null; } zoomT = null; step(); V.lod.a1 = V.lod.level >= 1 ? 1 : 0; V.lod.a2 = V.lod.level >= 2 ? 1 : 0; Object.keys(disp).forEach(function (k) { delete disp[k]; }); ghost = {}; draw(); notifyContext(); };

  V.resize = function (first) {
    var r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
    var keep = !first && V.lod.level === 0 && !V.sel;
    dpr = Math.min(window.devicePixelRatio || 1, 2); vw = r.width; vh = r.height;
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    var mode = vw < vh * .95 ? 'P' : 'L';
    if (first) { V.mode = mode; V.modeRaw = V.modeT = mode === 'P' ? 1 : 0; }
    else if (mode !== V.mode) { V.mode = mode; keep = true; }
    if (V.afterResize) V.afterResize();
    computeLevels();
    if (first) V.jump(null);
    else if (keep) { var saved = V.modeT; V.modeT = V.mode === 'P' ? 1 : 0; computeLevels(); var c = camFor(null); V.modeT = saved; flyTo(c, 420); }
    invalidate(100);
  };

  // ---------- input ----------
  var pointers = {}, drag = null, pinch = null, lastTap = { t: 0, id: null, x: 0, y: 0 };
  function local(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId); var p = local(e); pointers[e.pointerId] = p;
    fly = null; zoomT = null; inertia = null;
    var ids = Object.keys(pointers);
    if (ids.length === 1) drag = { x: p.x, y: p.y, sx: p.x, sy: p.y, moved: false, t: performance.now(), v: [], touch: e.pointerType !== 'mouse' };
    else if (ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; if (drag) drag.moved = true; }
  });
  canvas.addEventListener('pointermove', function (e) {
    var p = local(e);
    if (!pointers[e.pointerId]) { // hover
      if (e.pointerType === 'mouse') { var h = nodeAt(p.x, p.y); if (h !== V.hover) { V.hover = h; canvas.classList.toggle('over-node', !!h); invalidate(); } }
      return;
    }
    pointers[e.pointerId] = p; var ids = Object.keys(pointers);
    if (ids.length >= 2 && pinch) {
      var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      var df = deltaFlat(mx - pinch.mx, my - pinch.my); cam.x -= df.x / cam.z; cam.y -= df.y / cam.z;
      if (pinch.d > 0) zoomAbout(mx, my, cam.z * d / pinch.d);
      pinch.d = d; pinch.mx = mx; pinch.my = my; invalidate(); return;
    }
    if (drag && ids.length === 1) {
      var dx = p.x - drag.x, dy = p.y - drag.y;
      if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) > (drag.touch ? 9 : 4)) { drag.moved = true; canvas.classList.add('dragging'); dx = dy = 0; drag.x = p.x; drag.y = p.y; }
      if (drag.moved) {
        var f = deltaFlat(dx, dy); cam.x -= f.x / cam.z; cam.y -= f.y / cam.z; drag.x = p.x; drag.y = p.y;
        var t = performance.now(); drag.v.push({ dx: dx, dy: dy, t: t }); if (drag.v.length > 6) drag.v.shift();
        invalidate();
      }
    }
  });
  function endPointer(e) {
    var p = pointers[e.pointerId]; if (!p) return; delete pointers[e.pointerId];
    var ids = Object.keys(pointers);
    if (ids.length < 2) pinch = null;
    if (ids.length === 1) { var q = pointers[ids[0]]; if (drag) { drag.x = q.x; drag.y = q.y; drag.v = []; } return; }
    canvas.classList.remove('dragging');
    if (!drag) return; var d = drag; drag = null;
    if (e.type === 'pointercancel') return;
    if (!d.moved) {
      var id = nodeAt(p.x, p.y, d.touch ? 8 : 0), t = performance.now();
      var dbl = t - lastTap.t < 340 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 24;
      lastTap = { t: dbl ? 0 : t, id: id, x: p.x, y: p.y };
      if (dbl) { if (id) { V.select(id); if (V.onFocusRequest) V.onFocusRequest(id); V.focus(id); } else { zoomT = { z: clamp(cam.z * 1.8, V.zMin, V.zMax), px: p.x, py: p.y }; invalidate(300); } return; }
      V.select(id);
      return;
    }
    // inertia from the last few moves
    var tn = performance.now(), vx = 0, vy = 0, n = 0;
    d.v.forEach(function (s) { if (tn - s.t < 90) { vx += s.dx; vy += s.dy; n++; } });
    if (n && !V.reduced) { var span = Math.max(16, tn - d.v[d.v.length - n].t + 16); vx /= span; vy /= span; if (Math.hypot(vx, vy) > .25) { inertia = { vx: clamp(vx, -3, 3), vy: clamp(vy, -3, 3) }; invalidate(600); } }
  }
  canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('pointerleave', function () { if (V.hover) { V.hover = null; canvas.classList.remove('over-node'); invalidate(); } });
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault(); var p = local(e); fly = null; inertia = null;
    var dy = e.deltaY * (e.deltaMode === 1 ? 32 : 1), dx = e.deltaX * (e.deltaMode === 1 ? 32 : 1);
    var mouseWheel = !e.ctrlKey && dx === 0 && (e.deltaMode === 1 || (Math.abs(dy) >= 50 && Math.abs(dy) % 1 === 0));
    if (e.ctrlKey) { zoomT = null; zoomAbout(p.x, p.y, cam.z * Math.exp(-dy * .012)); invalidate(); }          // trackpad pinch
    else if (mouseWheel) { zoomT = { z: clamp((zoomT ? zoomT.z : cam.z) * Math.exp(-clamp(dy, -240, 240) * .0026), V.zMin, V.zMax), px: p.x, py: p.y }; invalidate(300); } // wheel notch
    else { zoomT = null; var f = deltaFlat(-dx, -dy); cam.x -= f.x / cam.z; cam.y -= f.y / cam.z; invalidate(); } // two-finger scroll pans
  }, { passive: false });
  canvas.addEventListener('keydown', function (e) {
    var k = e.key, s = 90;
    if (k === 'ArrowLeft') V.panBy(-s, 0); else if (k === 'ArrowRight') V.panBy(s, 0); else if (k === 'ArrowUp') V.panBy(0, -s); else if (k === 'ArrowDown') V.panBy(0, s);
    else if (k === 'Enter' && V.sel) V.focus(V.sel);
    else return;
    e.preventDefault();
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) invalidate(); });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function (e) { V.reduced = e.matches; invalidate(); });

  V.start = function () {
    readTokens(); M.setStamp(function () { return performance.now(); });
    V.resize(true); now = performance.now(); request();
  };
})();

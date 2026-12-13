/* Structure view prototype: installation model, layouts and the one-second simulation. */
(function () {
  'use strict';
  var SV = window.SV = window.SV || {};

  // ---------- deterministic random ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var params = new URLSearchParams(location.search);
  var rnd = mulberry32(parseInt(params.get('seed') || '20261118', 10));
  function rr(a, b) { return a + (b - a) * rnd(); }
  function ri(a, b) { return Math.floor(rr(a, b + 1)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- nodes ----------
  // kind: external | machine | vm | group | container | service | disk | ghost
  var NODES = [
    { id: 'public', kind: 'external', name: 'Public traffic', short: 'Public', sub: 'browsers, API clients' },
    { id: 'cdn', kind: 'external', name: 'CDN proxy', short: 'CDN', sub: 'TLS, cache, shield' },
    { id: 'app', kind: 'machine', name: 'App host', sub: 'rented server · 12 cores · RAID 1', cores: 12, memTotal: 64 },
    { id: 'stack', kind: 'group', name: 'Container stack', sub: 'compose project', parent: 'app' },
    { id: 'web', kind: 'container', name: 'Web app', sub: 'serves the Studio front end', parent: 'stack', memTotal: 1 },
    { id: 'api', kind: 'container', name: 'Studio API', sub: 'task server, orchestration', parent: 'stack', memTotal: 8 },
    { id: 'coding', kind: 'service', name: 'Coding runner', sub: 'runs coding tasks', parent: 'app', slots: 10, memTotal: 24 },
    { id: 'revrun', kind: 'service', name: 'Review runner', sub: 'reviews finished work', parent: 'app', slots: 5, memTotal: 10 },
    { id: 'disk-app', kind: 'disk', name: 'RAID 1 array', sub: '2 disks, mirrored', parent: 'app' },
    { id: 'ws', kind: 'machine', name: 'Workstation', sub: 'Windows · Hyper-V', cores: 16, memTotal: 64 },
    { id: 'vm', kind: 'vm', name: 'Review VM', sub: 'Debian · 12 vCPU · 50 GB', parent: 'ws', cores: 12, memTotal: 24 },
    { id: 'r1', kind: 'container', name: 'review-1', sub: 'review worker', parent: 'vm', slots: 3, memTotal: 6 },
    { id: 'r2', kind: 'container', name: 'review-2', sub: 'review worker', parent: 'vm', slots: 3, memTotal: 6 },
    { id: 'r3', kind: 'container', name: 'review-3', sub: 'review worker', parent: 'vm', slots: 2, memTotal: 4 },
    { id: 'gate', kind: 'container', name: 'Gate host', sub: 'runs the verification suites', parent: 'vm', memTotal: 8 },
    { id: 'disk-vm', kind: 'disk', name: 'Virtual disk', sub: '50 GB', parent: 'vm' },
    { id: 'laptop', kind: 'machine', name: 'Operator laptop', sub: 'overlay client', cores: 8, memTotal: 16 },
    { id: 'offsite', kind: 'ghost', name: 'Off-host backup target', sub: 'not configured' }
  ];
  var byId = {};
  NODES.forEach(function (n) { byId[n.id] = n; n.children = []; });
  NODES.forEach(function (n) { if (n.parent) byId[n.parent].children.push(n.id); });
  function path(id) { var p = []; while (id) { p.unshift(id); id = byId[id].parent; } return p; }
  function machineOf(id) { return path(id)[0]; }
  function descendants(id) { var out = []; (function w(i) { byId[i].children.forEach(function (c) { out.push(c); w(c); }); })(id); return out; }
  var KIND_LABEL = { external: 'Outside the installation', machine: 'Machine', vm: 'Virtual machine', group: 'Container stack', container: 'Container', service: 'Host service', disk: 'Storage', ghost: 'Missing piece' };

  // ---------- layouts (world units) ----------
  // Landscape: machines side by side. Portrait: machines stacked, narrower internals.
  var LAYOUT = {
    L: {
      public: [-110, 0, 220, 96], cdn: [252, 0, 250, 96],
      app: [50, 176, 720, 690], stack: [80, 260, 660, 250], web: [95, 310, 310, 185], api: [415, 310, 310, 185],
      coding: [80, 530, 425, 170], revrun: [525, 530, 215, 170], 'disk-app': [80, 726, 660, 100],
      ws: [960, 176, 760, 545], vm: [990, 260, 700, 435], r1: [1005, 310, 216, 170], r2: [1232, 310, 216, 170], r3: [1459, 310, 216, 170],
      gate: [1005, 500, 443, 170], 'disk-vm': [1459, 500, 216, 170],
      laptop: [1340, 866, 380, 120], offsite: [850, 846, 370, 130],
      boundary: [[20, 136], [1750, 136], [1750, 1036], [1260, 1036], [1260, 786], [810, 786], [810, 1036], [20, 1036]],
      bounds: [-120, -24, 1880, 1070]
    },
    P: {
      public: [10, 0, 200, 84], cdn: [275, 0, 240, 84],
      app: [30, 154, 600, 635], stack: [60, 238, 540, 224], web: [75, 286, 245, 160], api: [340, 286, 245, 160],
      coding: [60, 480, 335, 165], revrun: [415, 480, 185, 165], 'disk-app': [60, 663, 540, 100],
      ws: [30, 961, 600, 600], vm: [60, 1045, 540, 492], r1: [75, 1093, 245, 160], r2: [340, 1093, 245, 160], r3: [75, 1273, 245, 160],
      gate: [340, 1273, 245, 160], 'disk-vm': [75, 1451, 510, 70],
      laptop: [30, 1617, 400, 100], offsite: [30, 827, 330, 96],
      boundary: [[8, 118], [652, 118], [652, 1741], [8, 1741], [8, 942], [384, 942], [384, 808], [8, 808]],
      bounds: [0, -10, 660, 1761]
    }
  };

  // ---------- links ----------
  // from/to: [node, side, t]; route kinds are resolved in the view.
  var LINKS = [
    { id: 'pub', kind: 'public', label: 'HTTPS', unit: 'req/s', L: { a: ['public', 'r', .5], b: ['cdn', 'l', .5] }, P: { a: ['public', 'r', .5], b: ['cdn', 'l', .5] }, lod: 0, desc: 'public traffic' },
    { id: 'origin', kind: 'public', label: 'origin pull', unit: 'req/s', L: { a: ['cdn', 'b', .5], b: ['stack', 't', .45] }, P: { a: ['cdn', 'b', .5], b: ['stack', 't', .6204] }, lod: 0, desc: 'CDN proxy to origin, HTTPS' },
    { id: 'webapi', kind: 'internal', label: 'HTTP', unit: 'req/s', L: { a: ['web', 'r', .5], b: ['api', 'l', .5] }, P: { a: ['web', 'r', .5], b: ['api', 'l', .5] }, lod: 1, desc: 'stack-internal network' },
    { id: 'd-coding', kind: 'internal', label: 'dispatch', unit: 'msg/s', L: { a: ['api', 'b', .16], b: ['coding', 't', .905] }, P: { a: ['api', 'b', .12], b: ['coding', 't', .9236] }, lod: 1, desc: 'job dispatch, local socket' },
    { id: 'd-rev', kind: 'internal', label: 'dispatch', unit: 'msg/s', L: { a: ['api', 'b', .7], b: ['revrun', 't', .498] }, P: { a: ['api', 'b', .7], b: ['revrun', 't', .5216] }, lod: 1, desc: 'job dispatch, local socket' },
    { id: 'tunnel', kind: 'tunnel', label: 'reverse tunnel', unit: 'kB/s', L: { a: ['vm', 'l', .5287], b: ['api', 'r', .5], mid: 865 }, P: { a: ['vm', 'r', .4431], b: ['api', 'r', .5], gap: 15 }, lod: 0, desc: 'opened from the review VM, carries gate and review traffic' },
    { id: 'b-r1', kind: 'branch', unit: 'kB/s', L: { a: ['r1', 'b', .5], b: ['vm', 'l', .5287] }, P: { a: ['r1', 'b', .5], b: ['vm', 'r', .4431] }, lod: 1 },
    { id: 'b-r2', kind: 'branch', unit: 'kB/s', L: { a: ['r2', 'b', .5], b: ['vm', 'l', .5287] }, P: { a: ['r2', 'b', .5], b: ['vm', 'r', .4431] }, lod: 1 },
    { id: 'b-r3', kind: 'branch', unit: 'kB/s', L: { a: ['r3', 'b', .5], b: ['vm', 'l', .5287] }, P: { a: ['r3', 't', .5], b: ['vm', 'r', .4431] }, lod: 1 },
    { id: 'b-gate', kind: 'branch', unit: 'kB/s', L: { a: ['gate', 't', .08], b: ['vm', 'l', .5287] }, P: { a: ['gate', 't', .5], b: ['vm', 'r', .4431] }, lod: 1 },
    { id: 'overlay', kind: 'overlay', label: 'private overlay', unit: 'kB/s', L: { a: ['laptop', 't', .5], b: ['ws', 'b', .75] }, P: { a: ['laptop', 't', .5], b: ['ws', 'b', .3333] }, lod: 0, desc: 'private overlay network, peer to peer' }
  ];
  var linkById = {}; LINKS.forEach(function (l) { linkById[l.id] = l; });
  var LINK_ENDS = { pub: ['public', 'cdn'], origin: ['cdn', 'stack'], webapi: ['web', 'api'], 'd-coding': ['api', 'coding'], 'd-rev': ['api', 'revrun'], tunnel: ['vm', 'api'], 'b-r1': ['r1', 'api'], 'b-r2': ['r2', 'api'], 'b-r3': ['r3', 'api'], 'b-gate': ['gate', 'api'], overlay: ['laptop', 'ws'] };

  // ---------- storage ----------
  var DISKS = {
    'disk-app': {
      total: 960, unit: 'GB', mirror: true,
      segs: [
        { id: 'repo', name: 'Workspace repository', gb: 268, user: 'coding' },
        { id: 'images', name: 'Images and logs', gb: 142, user: 'stack' },
        { id: 'projects', name: 'Project data', gb: 310, user: 'api' },
        { id: 'snap', name: 'Manual snapshot', gb: 86, snapshot: true }
      ]
    },
    'disk-vm': {
      total: 50, unit: 'GB', mirror: false,
      segs: [
        { id: 'rw', name: 'Review workspaces', gb: 21.4, user: 'vm' },
        { id: 'sys', name: 'System and images', gb: 9.2 }
      ]
    }
  };
  function diskUsed(id) { return DISKS[id].segs.reduce(function (s, g) { return s + g.gb; }, 0); }
  function diskPct(id) { return diskUsed(id) / DISKS[id].total * 100; }

  // ---------- live state ----------
  var S = {
    t: 0, paused: false, jobSeq: 4100,
    n: {}, link: {}, events: [],
    codingQueue: [], reviewQueue: [], gateQueue: [],
    gateRun: null, r3: 'missing', r3Timer: 0,
    overlayBurst: 0, pubRate: 18
  };
  NODES.forEach(function (n) {
    S.n[n.id] = {
      cores: 0, mem: 0, hist: { cpu: [], mem: [], q: [], busy: [] },
      slots: n.slots ? Array.apply(null, Array(n.slots)).map(function () { return { job: null, at: -1e9, prev: null }; }) : null
    };
  });
  LINKS.forEach(function (l) { S.link[l.id] = { rate: 0, flow: 0, hist: [] }; });

  function newJob(kind, durA, durB) { return { id: 'T-' + (++S.jobSeq), kind: kind, since: S.t, dur: ri(durA, durB) }; }
  function log(text, node) { S.events.unshift({ t: S.t, wall: wallClock(), text: text, node: node }); if (S.events.length > 30) S.events.pop(); }
  var wallBase = Date.now();
  function wallClock() { var d = new Date(wallBase + S.t * 1000); return d.toTimeString().slice(0, 8); }
  var stamp = function () { return -1e9; }; // replaced by the view with performance.now once live

  function place(nodeId, job) {
    var sl = S.n[nodeId].slots;
    for (var i = 0; i < sl.length; i++) if (!sl[i].job) { sl[i].job = job; sl[i].at = stamp(); job.since = S.t; return true; }
    return false;
  }
  function busy(id) { var sl = S.n[id].slots; if (!sl) return 0; var c = 0; for (var i = 0; i < sl.length; i++) if (sl[i].job) c++; return c; }
  function usable(id) { if (id === 'r3' && S.r3 !== 'ok') return 0; return byId[id].slots || 0; }
  var REVIEW_POOLS = ['r1', 'r2', 'revrun', 'r3'];

  function tick() {
    S.t++;
    // arrivals into the coding queue
    // work arrives in bursts (an operator queues a batch), so the queue visibly builds and drains
    if (S.codingQueue.length < 7 && rnd() < 0.092) { var burst = ri(1, 4); for (var bi = 0; bi < burst; bi++) S.codingQueue.push(newJob('code', 22, 64)); log(burst + (burst > 1 ? ' tasks' : ' task') + ' queued for coding', 'coding'); }
    // finish coding jobs, hand to review
    S.n.coding.slots.forEach(function (sl) {
      if (sl.job && S.t - sl.job.since >= sl.job.dur) { S.reviewQueue.push(newJobFrom(sl.job, 'review', 24, 66)); sl.prev = sl.job; sl.job = null; sl.at = stamp(); }
    });
    // start coding jobs (at most two per second)
    for (var k = 0; k < 2 && S.codingQueue.length && busy('coding') < 10; k++) { var j = S.codingQueue.shift(); place('coding', j); if (k === 0 && rnd() < .5) log('Coding runner started ' + j.id, 'coding'); }
    // finish reviews, hand to gate
    REVIEW_POOLS.forEach(function (p) {
      S.n[p].slots.forEach(function (sl) {
        if (sl.job && S.t - sl.job.since >= sl.job.dur) { S.gateQueue.push(sl.job.id); sl.prev = sl.job; sl.job = null; sl.at = stamp(); }
      });
    });
    // assign reviews: the pool with the most free usable slots first
    for (var g = 0; g < 2 && S.reviewQueue.length; g++) {
      var best = null, bestFree = -9;
      REVIEW_POOLS.forEach(function (p) { var f = 1 - busy(p) / Math.max(1, usable(p)) + rnd() * .3 + (p === 'revrun' ? -.25 : 0); if (usable(p) - busy(p) > 0 && f > bestFree) { bestFree = f; best = p; } });
      if (!best) break;
      var rj = S.reviewQueue.shift(); place(best, rj);
      if (rnd() < .45) log(byId[best].name + ' picked up ' + rj.id, best);
    }
    // gate: one batch suite at a time
    if (S.gateRun) {
      if (S.t - S.gateRun.since >= S.gateRun.dur) { log('Gate passed a batch of ' + S.gateRun.n, 'gate'); S.gateRun = null; }
    } else if (S.gateQueue.length >= 2 || (S.gateQueue.length && rnd() < .12)) {
      var take = Math.min(S.gateQueue.length, 6);
      S.gateQueue.splice(0, take);
      S.gateRun = { since: S.t, dur: ri(16, 30), n: take };
    }
    // review-3 repair in progress
    if (S.r3 === 'restarting') { S.r3Timer--; if (S.r3Timer <= 0) { S.r3 = 'ok'; log('review-3 is back with the dependency installed, 2 slots usable', 'r3'); } }

    // ---- network ----
    S.pubRate = clamp(S.pubRate + rr(-3.2, 3.2) + (18 - S.pubRate) * .05, 4, 46);
    if (S.overlayBurst > 0) S.overlayBurst--; else if (rnd() < .035) S.overlayBurst = ri(5, 11);
    var vmBusy = busy('r1') + busy('r2') + busy('r3');
    setLink('pub', S.pubRate, 46);
    setLink('origin', S.pubRate * .42 + rr(-.4, .4), 20);
    setLink('webapi', S.pubRate * .3 + rr(-.3, .3), 15);
    setLink('d-coding', busy('coding') * .35 + rr(0, .3), 4);
    setLink('d-rev', busy('revrun') * .35 + rr(0, .2), 2.2);
    setLink('tunnel', 3 + vmBusy * 21 + (S.gateRun ? 58 : 0) + rr(0, 6), 240);
    ['r1', 'r2', 'r3'].forEach(function (p) { setLink('b-' + p, busy(p) * 21 + rr(0, 2), 70); });
    setLink('b-gate', (S.gateRun ? 58 : 1) + rr(0, 3), 70);
    setLink('overlay', S.overlayBurst > 0 ? rr(40, 130) : rr(.2, .7), 130);

    // ---- cpu (cores) and memory (GB) ----
    var N = S.n;
    put('coding', busy('coding') * .5 + rr(.05, .35), 1.2 + busy('coding') * 1.55 + rr(-.2, .2));
    put('revrun', busy('revrun') * .38 + rr(.03, .2), .6 + busy('revrun') * 1.1 + rr(-.1, .1));
    put('api', .28 + S.pubRate * .018 + (busy('coding') + busy('revrun')) * .03 + rr(0, .12), drift(N.api.mem || 2.7, 2.3, 3.4, .05));
    put('web', .04 + S.pubRate * .004 + rr(0, .02), drift(N.web.mem || .22, .18, .3, .008));
    put('stack', N.api.cores + N.web.cores, N.api.mem + N.web.mem);
    put('app', N.stack.cores + N.coding.cores + N.revrun.cores + .35, N.stack.mem + N.coding.mem + N.revrun.mem + 2.6);
    ['r1', 'r2', 'r3'].forEach(function (p) { put(p, (p === 'r3' && S.r3 !== 'ok' ? .02 : .06) + busy(p) * .85 + rr(0, .12), .4 + busy(p) * 1.4 + rr(-.05, .05)); });
    put('gate', S.gateRun ? rr(2.6, 3.6) : rr(.05, .14), S.gateRun ? rr(4.9, 5.6) : drift(N.gate.mem || 1.2, 1.1, 1.4, .03));
    put('vm', N.r1.cores + N.r2.cores + N.r3.cores + N.gate.cores + .3, N.r1.mem + N.r2.mem + N.r3.mem + N.gate.mem + 1.1);
    put('ws', N.vm.cores + rr(1.0, 1.5), N.vm.mem + 9.5 + rr(-.2, .2));
    put('laptop', S.overlayBurst > 0 ? rr(1.4, 2.4) : rr(.4, .8), drift(N.laptop.mem || 7.4, 6.8, 8.4, .08));

    // disk creeps as work lands
    if (rnd() < .2) DISKS['disk-app'].segs[0].gb += .01;
    if (rnd() < .2) DISKS['disk-vm'].segs[0].gb = clamp(DISKS['disk-vm'].segs[0].gb + rr(-.05, .06), 18, 26);

    // histories
    NODES.forEach(function (n) {
      var s = N[n.id], h = s.hist;
      push(h.cpu, s.cores); push(h.mem, s.mem);
      if (s.slots) push(h.busy, busy(n.id));
    });
    push(N.coding.hist.q, S.codingQueue.length);
    push(N.revrun.hist.q, S.reviewQueue.length);
    push(N.gate.hist.q, S.gateQueue.length);
  }
  function newJobFrom(job, kind, a, b) { return { id: job.id, kind: kind, since: S.t, dur: ri(a, b) }; }
  function setLink(id, rate, max) { var l = S.link[id]; l.rate = Math.max(0, rate); l.flow = clamp(l.rate / max, 0, 1); push(l.hist, l.rate); }
  function put(id, cores, mem) { S.n[id].cores = Math.max(0, cores); S.n[id].mem = Math.max(0, mem); }
  function drift(v, a, b, step) { return clamp(v + rr(-step, step), a, b); }
  function push(arr, v) { arr.push(v); if (arr.length > 60) arr.shift(); }

  // ---------- derived ----------
  function queueOf(id) { return id === 'coding' ? S.codingQueue.length : id === 'revrun' ? S.reviewQueue.length : id === 'gate' ? S.gateQueue.length : null; }
  function capacity(id) { var n = byId[id]; return n.cores || byId[machineOf(id)].cores; }
  function cpuShare(id) { // share of the enclosing machine or VM
    var n = byId[id], host = n.cores ? n : (function () { var p = n.parent; while (p && !byId[p].cores) p = byId[p].parent; return byId[p]; })();
    return S.n[id].cores / host.cores;
  }
  function memShare(id) {
    var n = byId[id]; var host = (n.kind === 'machine' || n.kind === 'vm') ? n : (function () { var p = n.parent; while (p && !(byId[p].kind === 'machine' || byId[p].kind === 'vm')) p = byId[p].parent; return byId[p]; })();
    return S.n[id].mem / host.memTotal;
  }
  function hostOf(id) { var p = byId[id].parent; while (p && !(byId[p].kind === 'machine' || byId[p].kind === 'vm')) p = byId[p].parent; return p ? byId[p] : byId[id]; }
  function slotTotals(id) { // sum over the node and its descendants
    var ids = [id].concat(descendants(id)), used = 0, total = 0, blocked = 0;
    ids.forEach(function (i) { var n = byId[i]; if (n.slots) { total += n.slots; used += busy(i); blocked += n.slots - usable(i); } });
    return { used: used, total: total, blocked: blocked };
  }
  function queueTotal(id) {
    var ids = [id].concat(descendants(id)), q = 0, any = false;
    ids.forEach(function (i) { var v = queueOf(i); if (v != null) { q += v; any = true; } });
    return any ? q : null;
  }

  function warnings() {
    var w = [];
    w.push({
      id: 'backup', sev: 'crit', node: 'disk-app', also: ['offsite'], title: 'Backup is not configured',
      short: 'no off-host backup',
      text: 'The backup feature is present but has no encryption key and no off-host target. The only copy is one manual snapshot on the same RAID array, so it does not survive losing the array or the host.',
      action: 'Create a key, add an off-host target, then schedule the first run.'
    });
    var pct = diskPct('disk-app');
    if (pct >= 80) w.push({
      id: 'disk', sev: 'warn', node: 'disk-app', title: 'Disk ' + Math.round(pct) + '% full',
      short: 'disk ' + Math.round(pct) + '% full',
      text: 'The mirrored array holds project data, the workspace repository and the manual snapshot. ' + Math.round(DISKS['disk-app'].total - diskUsed('disk-app')) + ' GB are free.',
      action: 'Prune finished workspaces or move the snapshot off the host.'
    });
    if (S.r3 !== 'ok') w.push({
      id: 'dep', sev: 'warn', node: 'r3', title: S.r3 === 'restarting' ? 'review-3 is restarting' : 'review-3 is missing a dependency',
      short: S.r3 === 'restarting' ? 'restarting' : 'missing dependency',
      text: S.r3 === 'restarting' ? 'The container is being recreated with the verification toolchain installed.' : 'The verification toolchain is not installed in this container. Its 2 slots take no work, so the review pool runs on 11 of 13 slots.',
      action: 'Rebuild the container image with the toolchain.', fix: S.r3 === 'missing'
    });
    return w;
  }
  function warningsFor(id, deep) {
    var ids = deep ? [id].concat(descendants(id)) : [id];
    return warnings().filter(function (w) { return ids.indexOf(w.node) >= 0 || (w.also && w.also.some(function (a) { return ids.indexOf(a) >= 0; })); });
  }
  function warnCount(id) { // roll-up: own node plus descendants, each warning counted once at its primary node
    var ids = [id].concat(descendants(id));
    return warnings().filter(function (w) { return ids.indexOf(w.node) >= 0; }).length;
  }
  function status(id) {
    var ws = warningsFor(id, false);
    if (id === 'offsite') return 'crit';
    if (!ws.length) return 'ok';
    return ws.some(function (w) { return w.sev === 'crit'; }) ? 'crit' : 'warn';
  }
  function fixDependency() {
    if (S.r3 !== 'missing') return;
    S.r3 = 'restarting'; S.r3Timer = 5;
    log('review-3 is being rebuilt with the verification toolchain', 'r3');
  }

  // warm up so the first frame already has a minute of history
  for (var i = 0; i < 420; i++) tick();
  S.events.length = Math.min(S.events.length, 8);

  SV.model = {
    NODES: NODES, byId: byId, LAYOUT: LAYOUT, LINKS: LINKS, linkById: linkById, LINK_ENDS: LINK_ENDS, DISKS: DISKS, KIND_LABEL: KIND_LABEL, S: S,
    tick: tick, path: path, machineOf: machineOf, descendants: descendants, busy: busy, usable: usable, queueOf: queueOf, hostOf: hostOf,
    cpuShare: cpuShare, memShare: memShare, slotTotals: slotTotals, queueTotal: queueTotal, capacity: capacity,
    diskUsed: diskUsed, diskPct: diskPct, warnings: warnings, warningsFor: warningsFor, warnCount: warnCount, status: status,
    fixDependency: fixDependency, wallClock: wallClock, setStamp: function (f) { stamp = f; }, params: params, clamp: clamp
  };
})();

/* Structure view prototype: controls, inspector, live ticker, test hooks. */
(function () {
  'use strict';
  var SV = window.SV, M = SV.model, V = SV.view, S = M.S, byId = M.byId;
  var $ = function (id) { return document.getElementById(id); };
  var app = $('app'), inspector = $('inspector'), scroll = $('inspScroll'), params = M.params;
  var phoneMq = matchMedia('(max-width: 760px)');
  function isPhone() { return phoneMq.matches; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- theme ----------
  function effectiveTheme() { return document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  function setTheme(t) { if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); V.setTheme(); drawSparks(); }
  if (params.get('theme')) document.documentElement.setAttribute('data-theme', params.get('theme'));
  $('themeBtn').addEventListener('click', function () { setTheme(effectiveTheme() === 'dark' ? 'light' : 'dark'); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { V.setTheme(); drawSparks(); });
  new MutationObserver(function () { V.setTheme(); drawSparks(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // ---------- layers ----------
  var LAYERS = [
    { k: 'perf', name: 'Perf', col: '--ink', icon: '<path d="M1.5 11V6.5h2V11zM5 11V2h2v9zM8.5 11V4.5h2V11z" fill="currentColor"/>' },
    { k: 'network', name: 'Network', col: '--net', icon: '<path d="M2.5 9.5h4v-7h3.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="2.5" cy="9.5" r="1.8" fill="currentColor"/><circle cx="10" cy="2.5" r="1.8" fill="currentColor"/>' },
    { k: 'storage', name: 'Storage', col: '--sto', icon: '<rect x="1" y="2" width="10" height="3.2" fill="currentColor"/><rect x="1" y="6.8" width="10" height="3.2" fill="currentColor" opacity=".55"/>' },
    { k: 'backup', name: 'Backup', col: '--bak', icon: '<rect x="1.5" y="1.5" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.2 1.6"/><path d="M4 8l4-4M4 5.2L5.2 4M6.8 8L8 6.8" stroke="currentColor" stroke-width="1.1"/>' },
    { k: 'warnings', name: 'Warnings', col: '--warn', icon: '<path d="M6 1l5.2 9.6H.8z" fill="currentColor"/>' }
  ];
  var layerBox = $('layers');
  LAYERS.forEach(function (l, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'layer'; b.dataset.k = l.k; b.style.setProperty('--lc', 'var(' + l.col + ')');
    b.title = 'Toggle the ' + l.name.toLowerCase() + ' layer (' + (i + 1) + ')';
    b.innerHTML = '<span class="sw"><svg viewBox="0 0 12 12" aria-hidden="true">' + l.icon + '</svg></span><span>' + l.name + '</span>' + (l.k === 'warnings' ? '<span class="cnt num" id="warnCnt">0</span>' : '');
    b.addEventListener('click', function () { setLayer(l.k, !V.layers[l.k]); });
    layerBox.appendChild(b);
  });
  function setLayer(k, on) { V.setLayer(k, on); syncLayers(); renderLegend(); }
  function syncLayers() { Array.prototype.forEach.call(layerBox.children, function (b) { b.setAttribute('aria-pressed', String(!!V.layers[b.dataset.k])); }); }
  $('stackBtn').addEventListener('click', function () { V.setStack(!V.stack); });
  V.onStack = function (on) { $('stackBtn').setAttribute('aria-pressed', String(on)); };

  // ---------- legend ----------
  function lg(svg, text) { return '<span class="lg"><svg viewBox="0 0 22 12" aria-hidden="true">' + svg + '</svg>' + text + '</span>'; }
  function renderLegend() {
    var h = '';
    h += lg('<rect x="1" y="1.5" width="20" height="9" rx="1.5" fill="none" stroke="var(--ink)" stroke-width="1.6"/>', 'machine');
    h += lg('<rect x="1" y="1.5" width="20" height="9" rx="1.5" fill="none" stroke="var(--line-strong)" stroke-width="1.2" stroke-dasharray="4 2"/>', 'virtual machine');
    h += lg('<rect x="1" y="1.5" width="20" height="9" rx="2" fill="var(--raised)" stroke="var(--line-strong)"/>', 'container');
    h += lg('<path d="M1 1.5h16l4 3.5v5.5H1z" fill="var(--raised)" stroke="var(--line-strong)"/>', 'host service');
    h += lg('<path d="M0 6h22" stroke="var(--line-strong)" stroke-width="1.3" stroke-dasharray="7 2.5 1.5 2.5"/>', 'boundary');
    if (V.layers.perf) h += lg('<rect x="1" y="2" width="6" height="8" fill="var(--ink)"/><rect x="8.5" y="2.5" width="5" height="7" fill="none" stroke="var(--line-strong)"/><rect x="16" y="4" width="4" height="5" fill="var(--raised)" stroke="var(--ink-2)"/>', 'slot in use, free, queued');
    if (V.layers.network) h += lg('<path d="M0 3.5h22" stroke="var(--net)" stroke-width="3" opacity=".45"/><path d="M0 9h22" stroke="var(--net)" stroke-width="1.6" stroke-dasharray="5 3"/>', 'tunnel, overlay; dot speed = rate');
    if (V.layers.storage) h += lg('<rect x="1" y="3" width="9" height="6" fill="var(--sto)"/><rect x="10.5" y="3" width="6" height="6" fill="var(--sto)" opacity=".5"/><rect x="1" y="3" width="20" height="6" fill="none" stroke="var(--sto)"/>', 'disk use by data');
    if (V.layers.backup) h += lg('<rect x="2" y="2" width="18" height="8" fill="none" stroke="var(--bak)" stroke-width="1.4"/><path d="M5 10l6-8M10 10l6-8M15 10l4-5" stroke="var(--bak)"/>', 'existing copy');
    if (V.layers.warnings) h += lg('<path d="M11 1l6 10H5z" fill="var(--warn)"/>', 'warning') + lg('<rect x="1" y="1.5" width="20" height="9" rx="2" fill="none" stroke="var(--crit)" stroke-width="1.4" stroke-dasharray="3 3"/>', 'missing');
    $('legend').innerHTML = h;
  }

  // ---------- crumbs, ladder, zoom ----------
  function renderCrumbs(ctxId) {
    var p = ctxId ? M.path(ctxId) : [], h;
    app.classList.toggle('has-ctx', p.length > 0);
    if (isPhone() && p.length) { // one line only: an up button and where you are
      var up = p[p.length - 2] || '';
      $('crumbs').innerHTML = '<button type="button" class="up" data-go="' + up + '" aria-label="Up to ' + esc(up ? byId[up].name : 'the installation') + '">\u2039</button><button type="button" data-go="' + p[p.length - 1] + '" aria-current="true">' + esc(byId[p[p.length - 1]].name) + '</button>';
      return;
    }
    h = '<button type="button" data-go=""' + (p.length ? '' : ' aria-current="true"') + '>Installation</button>';
    p.forEach(function (id, i) { h += '<span class="sep" aria-hidden="true">/</span><button type="button" data-go="' + id + '"' + (i === p.length - 1 ? ' aria-current="true"' : '') + '>' + esc(byId[id].name) + '</button>'; });
    $('crumbs').innerHTML = h;
  }
  $('crumbs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (isPhone()) setSheet(false); V.focus(b.dataset.go || null); });
  V.onContext = renderCrumbs;
  function renderLadder(lv) { Array.prototype.forEach.call($('ladder').children, function (b) { if (+b.dataset.level === lv) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
  V.onLevel = renderLadder;
  $('ladder').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) V.toLevel(+b.dataset.level); });
  $('zoomIn').addEventListener('click', function () { V.zoomBy(1.5); });
  $('zoomOut').addEventListener('click', function () { V.zoomBy(1 / 1.5); });
  $('zoomFit').addEventListener('click', function () { V.fit(); });

  // ---------- inspector ----------
  var TRI = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l7 12.5H1z" fill="currentColor"/><path d="M8 6v4.2M8 11.6v1.2" stroke="var(--surface)" stroke-width="1.5"/></svg>';
  function stateBadge(id) {
    if (!id) { var n = M.warnings().length; return n ? '<span class="state ' + (M.warnings().some(function (w) { return w.sev === 'crit'; }) ? 'crit' : 'warn') + '"><span class="dot"></span>' + n + ' warning' + (n > 1 ? 's' : '') + '</span>' : '<span class="state"><span class="dot"></span>All healthy</span>'; }
    if (id === 'offsite') return '<span class="state crit"><span class="dot"></span>Not configured</span>';
    var deep = M.warningsFor(id, true), own = M.status(id);
    if (id === 'r3' && S.r3 === 'restarting') return '<span class="state warn"><span class="dot"></span>Restarting</span>';
    if (own !== 'ok') return '<span class="state ' + own + '"><span class="dot"></span>' + (own === 'crit' ? 'Needs action' : 'Degraded') + '</span>';
    if (deep.length) return '<span class="state warn"><span class="dot"></span>' + deep.length + ' warning' + (deep.length > 1 ? 's' : '') + ' inside</span>';
    if (byId[id].kind === 'external') return '<span class="state off"><span class="dot"></span>Outside, not managed</span>';
    return '<span class="state"><span class="dot"></span>Healthy</span>';
  }
  function warnHtml(list, showWhere) {
    return list.map(function (w) {
      return '<div class="warnbox ' + (w.sev === 'crit' ? 'crit' : '') + '"><h4>' + TRI + esc(w.title) + '</h4><p>' + esc(w.text) + '</p>' +
        (showWhere ? '<div class="where">On <button type="button" data-go="' + w.node + '">' + esc(byId[w.node].name) + '</button>, ' + esc(byId[M.machineOf(w.node)].name) + '. ' + esc(w.action) + '</div>' : '<div class="where">' + esc(w.action) + '</div>') +
        (w.fix ? '<button type="button" class="btn" data-act="fix">Simulate the fix</button>' : '') + '</div>';
    }).join('');
  }
  function linkRows(id) {
    var set = [id].concat(M.descendants(id)), rows = '';
    M.LINKS.forEach(function (l) {
      var e = M.LINK_ENDS[l.id], out = set.indexOf(e[0]) >= 0, inn = set.indexOf(e[1]) >= 0; if (!out && !inn) return;
      if (out && inn && l.kind !== 'internal') return;
      if (l.kind === 'branch' && e[0] !== id) return; // the VM and the machine show the tunnel once, not once per container
      var name = l.kind === 'branch' ? 'reverse tunnel' : l.label, desc = l.kind === 'branch' ? 'through the VM tunnel' : l.desc;
      if (out && inn) rows += '<li><span class="arrow">&harr;</span><span class="nm">' + esc(byId[e[0]].name) + ' to ' + esc(byId[e[1]].name) + '</span><span class="v num" data-b="rate" data-l="' + l.id + '"></span></li>';
      else { var other = out ? e[1] : e[0]; rows += '<li><span class="arrow">' + (l.kind === 'overlay' ? '&harr;' : out ? '&rarr;' : '&larr;') + '</span><button type="button" class="link" data-go="' + other + '"><span class="nm">' + esc(byId[other].name) + '</span><span class="ds">' + esc(name) + '</span></button><span class="v num" data-b="rate" data-l="' + l.id + '"></span></li>'; }
    });
    return rows;
  }
  var SEG_COL = { repo: 1, images: .5, projects: .74, snap: .28, rw: 1, sys: .5 };
  function diskHtml(id) {
    var d = M.DISKS[id];
    return '<div class="diskbar" data-b="diskbar" data-id="' + id + '">' + d.segs.map(function (s) { return '<i style="background:var(--' + (s.snapshot ? 'bak' : 'sto') + ');opacity:' + (s.snapshot ? .8 : SEG_COL[s.id]) + '"></i>'; }).join('') + '</div>' +
      '<ul class="disklegend">' + d.segs.map(function (s) { return '<li><span class="sw" style="background:var(--' + (s.snapshot ? 'bak' : 'sto') + ');opacity:' + (s.snapshot ? .8 : SEG_COL[s.id]) + '"></span>' + esc(s.name) + (s.snapshot ? ' (same disks)' : '') + '<span class="v" data-b="seg" data-id="' + id + '" data-s="' + s.id + '"></span></li>'; }).join('') +
      '<li><span class="sw" style="box-shadow:inset 0 0 0 1px var(--line-strong)"></span>Free<span class="v" data-b="free" data-id="' + id + '"></span></li></ul>' +
      (d.mirror ? '<p class="note">Two disks in RAID 1. The mirror protects against one disk failing, not against deletion, corruption or losing the host.</p>' : '');
  }
  function backupHtml(id) {
    if (id === 'disk-vm' || id === 'vm') return '<p class="note">No backup. Review workspaces are checked out per review and can be rebuilt from the workspace repository.</p>';
    return '<ul class="rows"><li><span class="k">Feature</span><span class="v">present, <strong>not configured</strong></span></li><li><span class="k">Encryption key</span><span class="v">none</span></li><li><span class="k">Off-host target</span><span class="v">none</span></li><li><span class="k">Schedule</span><span class="v">none</span></li><li><span class="k">Existing copies</span><span class="v">1 manual snapshot, 23 days old, on the same RAID array</span></li></ul>';
  }
  function childRows(id, depth) {
    var h = '';
    byId[id].children.forEach(function (c) {
      var n = byId[c];
      h += '<li class="' + (depth ? 'indent' + depth : '') + '"><span class="sd" data-b="sd" data-id="' + c + '"></span><button type="button" class="link" data-go="' + c + '"><span class="nm">' + esc(n.name) + '</span><span class="ds">' + esc(M.KIND_LABEL[n.kind].toLowerCase()) + '</span></button><span class="v num" data-b="brief" data-id="' + c + '"></span></li>';
      if (n.children.length) h += childRows(c, (depth || 0) + 1);
    });
    return h;
  }
  function sec(title, body, opt) { opt = opt || {}; return '<section class="sec"><h3>' + (opt.col ? '<span class="sw" style="--lc:var(' + opt.col + ')"></span>' : '') + esc(title) + (opt.hint ? '<span class="hint"' + (opt.hintBind ? ' data-b="' + opt.hintBind + '" data-id="' + (opt.id || '') + '"' : '') + '>' + esc(opt.hint) + '</span>' : '') + '</h3>' + body + '</section>'; }
  function loadHtml(id) {
    return '<div class="vital"><span class="lbl">CPU</span><div class="meter" data-b="cpuM" data-id="' + id + '"><i></i></div><span class="val" data-b="cpuV" data-id="' + id + '"></span>' +
      '<div class="spark"><canvas data-b="spark" data-id="' + id + '" aria-label="CPU, last 60 seconds"></canvas></div></div>' +
      '<div class="vital"><span class="lbl">Memory</span><div class="meter" data-b="memM" data-id="' + id + '"><i></i></div><span class="val" data-b="memV" data-id="' + id + '"></span></div>';
  }

  var curId = undefined, warnSig = '';
  function renderInspector(id) {
    curId = id; var h = '';
    if (!id) {
      h += '<div class="insp-head"><div><h2 class="insp-title">Installation</h2><p class="insp-kind">3 machines, 1 virtual machine, 6 containers, 2 host services</p></div><div class="insp-actions"><button type="button" class="iconbtn desk-only" data-act="close" aria-label="Close the summary" title="Close (Esc)"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg></button></div></div>';
      h += '<div class="peek" data-b="peek"></div>';
      h += stateWrap(null);
      h += '<div data-b="warns" data-id=""></div>';
      h += sec('Work in flight', '<div class="vital"><span class="lbl">Slots</span><div class="meter" data-b="slotM" data-id=""><i></i></div><span class="val" data-b="slotV" data-id=""></span></div><ul class="rows" style="margin-top:6px"><li><span class="k">Coding queue</span><span class="v num" data-b="q" data-id="coding"></span></li><li><span class="k">Waiting for review</span><span class="v num" data-b="q" data-id="revrun"></span></li><li><span class="k">Waiting for the gate</span><span class="v num" data-b="q" data-id="gate"></span></li></ul>', { hint: 'sum of all runners' });
      h += sec('Machines', '<ul class="rows">' + ['app', 'ws', 'laptop'].map(function (m) { return '<li><span class="sd" data-b="sd" data-id="' + m + '"></span><button type="button" class="link" data-go="' + m + '"><span class="nm">' + esc(byId[m].name) + '</span></button><span class="v num" data-b="brief" data-id="' + m + '"></span></li>' + childRows(m, 1); }).join('') + '</ul>', { hint: 'select to inspect' });
      h += sec('Recent changes', '<ul class="events" data-b="events"></ul>', { hint: 'newest first' });
    } else {
      var n = byId[id], p = M.path(id).slice(0, -1);
      h += '<div class="insp-head"><div><h2 class="insp-title">' + esc(n.name) + '</h2><p class="insp-kind">' + esc(M.KIND_LABEL[n.kind]) + (p.length ? ' in ' + p.map(function (q) { return '<button type="button" data-go="' + q + '">' + esc(byId[q].name) + '</button>'; }).reverse().join(', ') : '') + (n.sub ? ' · ' + esc(n.sub) : '') + '</p></div>' +
        '<div class="insp-actions"><button type="button" class="btn" data-act="frame" title="Zoom the plan to this node (Enter)">Zoom to</button><button type="button" class="iconbtn" data-act="close" aria-label="Close details" title="Close (Esc)"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg></button></div></div>';
      h += '<div class="peek" data-b="peek"></div>';
      h += stateWrap(id);
      h += '<div data-b="warns" data-id="' + id + '"></div>';
      if (id === 'offsite') {
        h += '<p class="note" style="margin-top:12px">This is where a copy of the installation should live: storage outside the app host, reachable only with the backup key. Nothing is here yet.</p>';
        h += sec('Backup', backupHtml(id), { col: '--bak' });
      } else if (n.kind === 'external') {
        h += '<p class="note" style="margin-top:12px">' + (id === 'cdn' ? 'Third-party proxy in front of the app host. It terminates TLS for visitors, caches static files and forwards the rest to the origin.' : 'Visitors and API clients on the public internet. They never reach the app host directly.') + '</p>';
      } else if (n.kind === 'disk') {
        h += sec('Storage', diskHtml(id), { col: '--sto', hint: ' ', hintBind: 'diskHint', id: id });
        h += sec('Backup', backupHtml(id), { col: '--bak' });
      } else {
        h += sec('Load', loadHtml(id), { hint: n.kind === 'machine' || n.kind === 'vm' ? 'sum of what runs inside' : 'share of ' + M.hostOf(id).name });
        var st = M.slotTotals(id);
        if (n.slots) h += sec('Slots', '<div class="bays" data-b="bays" data-id="' + id + '">' + Array(n.slots + 1).join('<div class="bay"></div>') + '</div><div class="queue" data-b="queue" data-id="' + id + '"></div>', { hint: ' ', hintBind: 'slotHint', id: id });
        else if (id === 'gate') h += sec('Verification suite', '<div class="vital"><span class="lbl">Progress</span><div class="meter" data-b="gateM"><i></i></div><span class="val" data-b="gateV"></span></div><div class="queue" data-b="queue" data-id="gate"></div>', {});
        else if (st.total) h += sec('Slots', '<div class="vital"><span class="lbl">In use</span><div class="meter" data-b="slotM" data-id="' + id + '"><i></i></div><span class="val" data-b="slotV" data-id="' + id + '"></span></div>', { hint: 'sum of what runs inside' });
      }
      var lr = linkRows(id);
      if (lr) h += sec('Network', '<ul class="rows">' + lr + '</ul>', { col: '--net', hint: 'live rate' });
      if (n.kind === 'machine' || n.kind === 'vm' || n.kind === 'group') {
        if (n.children.length) h += sec('Runs here', '<ul class="rows">' + childRows(id, 0) + '</ul>', {});
        if (id === 'app') h += sec('Backup', backupHtml(id), { col: '--bak' });
        if (id === 'vm') h += sec('Backup', backupHtml(id), { col: '--bak' });
        if (id === 'laptop') h += '<p class="note" style="margin-top:16px">The operator reaches the workstation over the private overlay network. No part of the installation runs on this machine.</p>';
      } else if (n.kind === 'container' || n.kind === 'service') {
        var uses = id === 'api' ? ['disk-app', 'Project data'] : id === 'coding' ? ['disk-app', 'Workspace repository'] : (id === 'r1' || id === 'r2' || id === 'r3') ? ['disk-vm', 'Review workspaces'] : id === 'revrun' ? ['disk-app', 'Workspace repository'] : null;
        if (uses) h += sec('Storage', '<ul class="rows"><li><span class="k">Writes to</span><button type="button" class="link v" data-go="' + uses[0] + '" style="justify-content:flex-end"><span class="nm">' + uses[1] + '</span><span class="ds">on ' + esc(byId[uses[0]].name) + '</span></button></li></ul>', { col: '--sto' });
      }
    }
    scroll.innerHTML = h; scroll.scrollTop = 0; warnSig = '';
    refresh();
  }
  function stateWrap(id) { return '<div data-b="state" data-id="' + (id || '') + '"></div>'; }

  function fmtRate(v, unit) { if (unit === 'kB/s' && v >= 1000) return (v / 1000).toFixed(1) + ' MB/s'; return (v < 10 ? v.toFixed(1) : Math.round(v)) + ' ' + unit; }
  function brief(id) {
    var n = byId[id], s = S.n[id];
    if (n.kind === 'disk') return Math.round(M.diskPct(id)) + '% full';
    if (n.kind === 'machine' || n.kind === 'vm') return 'CPU ' + Math.round(M.cpuShare(id) * 100) + '%';
    if (n.slots) return M.usable(id) === 0 ? 'blocked' : M.busy(id) + '/' + n.slots + ' slots';
    if (id === 'gate') return S.gateRun ? 'suite running' : 'idle';
    if (n.kind === 'group') return s.cores.toFixed(1) + ' cores';
    return s.cores.toFixed(1) + ' cores';
  }
  function setMeter(el, f) { el.firstChild.style.width = (M.clamp(f, 0, 1) * 100).toFixed(1) + '%'; el.classList.toggle('warn', f >= .8 && f < .92); el.classList.toggle('crit', f >= .92); }
  var UPD = {
    state: function (el) { var h = stateBadge(el.dataset.id || null); if (el._h !== h) { el.innerHTML = h; el._h = h; } },
    warns: function (el) {
      var id = el.dataset.id, list = id ? M.warningsFor(id, true) : M.warnings(), sig = list.map(function (w) { return w.id + w.title; }).join('|') + (id === 'r3' ? S.r3 : '');
      if (sig === warnSig && el._done) return; warnSig = sig; el._done = true;
      var h = list.length ? warnHtml(list, !id || list.some(function (w) { return w.node !== id; })) : '';
      if (id === 'r3' && S.r3 === 'ok') h = '<div class="resolved"><span class="dot"></span>Dependency installed. Both slots take work again.</div>';
      el.innerHTML = h ? '<div style="margin-top:12px">' + h + '</div>' : '';
    },
    peek: function (el) {
      var id = curId, t;
      if (!id) { var st = M.slotTotals('app'), s2 = M.slotTotals('ws'); t = M.warnings().length + ' warnings · ' + (st.used + s2.used) + '/' + (st.total + s2.total) + ' slots in use · queue ' + S.codingQueue.length; }
      else { var ws = M.warningsFor(id, true); t = (ws.length ? ws[0].short + ' · ' : '') + brief(id) + ' · pull up for details'; }
      el.textContent = t;
    },
    cpuM: function (el) { setMeter(el, M.cpuShare(el.dataset.id)); },
    cpuV: function (el) { var id = el.dataset.id; el.innerHTML = S.n[id].cores.toFixed(1) + ' <small>of ' + M.hostOf(id).cores + ' cores</small>'; },
    memM: function (el) { var id = el.dataset.id, n = byId[id]; setMeter(el, n.kind === 'machine' || n.kind === 'vm' ? M.memShare(id) : S.n[id].mem / (n.memTotal || M.hostOf(id).memTotal)); },
    memV: function (el) { var id = el.dataset.id, n = byId[id]; el.innerHTML = S.n[id].mem.toFixed(1) + ' <small>of ' + (n.memTotal || M.hostOf(id).memTotal) + ' GB</small>'; },
    slotM: function (el) { var st = totals(el.dataset.id); setMeter(el, st.used / st.total); el.classList.remove('warn', 'crit'); },
    slotV: function (el) { var st = totals(el.dataset.id); el.innerHTML = st.used + ' <small>of ' + st.total + (st.blocked ? ', ' + st.blocked + ' blocked' : '') + '</small>'; },
    slotHint: function (el) { var id = el.dataset.id; el.textContent = M.usable(id) === 0 ? 'blocked, takes no work' : M.busy(id) + ' of ' + byId[id].slots + ' in use'; },
    q: function (el) { el.textContent = M.queueOf(el.dataset.id); },
    bays: function (el) {
      var id = el.dataset.id, sl = S.n[id].slots, blocked = M.usable(id) === 0;
      sl.forEach(function (s, i) {
        var b = el.children[i], cls = 'bay' + (blocked ? ' blocked' : s.job ? ' busy' : ''), el2 = s.job ? S.t - s.job.since : 0;
        var h = blocked ? 'n/a' : s.job ? '<b>' + s.job.id + '</b>' + Math.floor(el2 / 60) + ':' + ('0' + el2 % 60).slice(-2) : 'free';
        if (b.className !== cls) b.className = cls; if (b._h !== h) { b.innerHTML = h; b._h = h; }
      });
    },
    queue: function (el) {
      var q = M.queueOf(el.dataset.id); if (q == null) { el.innerHTML = ''; return; }
      var h = 'Queue<span class="num">' + q + '</span>' + Array(Math.min(q, 14) + 1).join('<span class="tk"></span>'); if (el._h !== h) { el.innerHTML = h; el._h = h; }
    },
    gateM: function (el) { var g = S.gateRun; setMeter(el, g ? (S.t - g.since) / g.dur : 0); el.classList.remove('warn', 'crit'); },
    gateV: function (el) { var g = S.gateRun; el.innerHTML = g ? Math.round(M.clamp((S.t - g.since) / g.dur, 0, 1) * 100) + '% <small>batch of ' + g.n + '</small>' : '<small>idle</small>'; },
    rate: function (el) { var l = M.linkById[el.dataset.l]; el.textContent = fmtRate(S.link[l.id].rate, l.unit); },
    sd: function (el) { var id = el.dataset.id, st = M.status(id), deep = M.warnCount(id); var c = 'sd' + (st !== 'ok' ? ' ' + st : deep ? ' warn' : ''); if (el.className !== c) el.className = c; },
    brief: function (el) { el.textContent = brief(el.dataset.id); },
    diskbar: function (el) { var d = M.DISKS[el.dataset.id]; d.segs.forEach(function (s, i) { el.children[i].style.width = (s.gb / d.total * 100).toFixed(2) + '%'; }); },
    seg: function (el) { var d = M.DISKS[el.dataset.id], s = d.segs.filter(function (x) { return x.id === el.dataset.s; })[0]; el.textContent = (s.gb < 100 ? s.gb.toFixed(1) : Math.round(s.gb)) + ' GB'; },
    free: function (el) { var id = el.dataset.id, f = M.DISKS[id].total - M.diskUsed(id); el.textContent = (f < 100 ? f.toFixed(1) : Math.round(f)) + ' GB'; },
    diskHint: function (el) { var id = el.dataset.id; el.textContent = Math.round(M.diskUsed(id)) + ' of ' + M.DISKS[id].total + ' GB, ' + Math.round(M.diskPct(id)) + '% full'; },
    events: function (el) {
      var h = S.events.slice(0, 7).map(function (e, i) { return '<li class="' + (S.t - e.t < 3 ? 'fresh' : '') + '"><span class="num">' + e.wall + '</span><span>' + esc(e.text) + '</span></li>'; }).join('');
      if (el._h !== h) { el.innerHTML = h; el._h = h; }
    },
    spark: function (el) { drawSpark(el); }
  };
  function totals(id) { if (id) return M.slotTotals(id); var a = M.slotTotals('app'), b = M.slotTotals('ws'); return { used: a.used + b.used, total: a.total + b.total, blocked: a.blocked + b.blocked }; }
  function refresh() {
    Array.prototype.forEach.call(scroll.querySelectorAll('[data-b]'), function (el) { var f = UPD[el.dataset.b]; if (f) f(el); });
    var ws = M.warnings(), wc = $('warnCnt'), n = ws.length; if (wc) { wc.textContent = n; wc.dataset.n = n; }
    var tt = totals(''); $('sumWarn').textContent = n ? n + ' warning' + (n > 1 ? 's' : '') : 'All healthy';
    $('sumDot').className = 'sd' + (n ? (ws.some(function (w) { return w.sev === 'crit'; }) ? ' crit' : ' warn') : '');
    $('sumSlots').textContent = tt.used + '/' + tt.total; $('sumQueue').textContent = S.codingQueue.length + S.reviewQueue.length + S.gateQueue.length;
  }
  function cssv(k) { return getComputedStyle(document.documentElement).getPropertyValue(k).trim(); }
  function drawSpark(el) {
    var id = el.dataset.id, hist = S.n[id].hist.cpu, host = M.hostOf(id), r = el.getBoundingClientRect(); if (!r.width) return;
    var d = Math.min(devicePixelRatio || 1, 2); if (el.width !== Math.round(r.width * d)) { el.width = Math.round(r.width * d); el.height = Math.round(r.height * d); }
    var c = el.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
    var w = r.width, h = r.height - 14, top = byId[id].kind === 'machine' || byId[id].kind === 'vm' ? host.cores : Math.max(1, Math.ceil(Math.max.apply(null, hist) * 1.2 * 2) / 2);
    var ink = cssv('--ink'), ink3 = cssv('--ink-3'), line = cssv('--line');
    c.strokeStyle = line; c.lineWidth = 1; c.beginPath(); c.moveTo(0, h + .5); c.lineTo(w, h + .5); c.stroke();
    c.setLineDash([2, 3]); c.beginPath(); c.moveTo(0, .5); c.lineTo(w, .5); c.moveTo(0, Math.round(h / 2) + .5); c.lineTo(w, Math.round(h / 2) + .5); c.stroke(); c.setLineDash([]);
    c.font = '400 10px "IBM Plex Mono", monospace'; c.fillStyle = ink3; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillText(top + (top === 1 ? ' core' : ' cores'), 2, 3);
    c.textBaseline = 'alphabetic'; c.fillText('60 s ago', 0, r.height - 1); c.textAlign = 'right'; c.fillText('now', w, r.height - 1);
    var n = hist.length, px = function (i) { return (w - 4) * (i + 60 - n) / 59; }, py = function (v) { return h - (h - 2) * M.clamp(v / top, 0, 1); };
    c.beginPath(); hist.forEach(function (v, i) { if (i) c.lineTo(px(i), py(v)); else c.moveTo(px(i), py(v)); }); c.strokeStyle = ink; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
    c.lineTo(px(n - 1), h); c.lineTo(px(0), h); c.closePath(); c.globalAlpha = .08; c.fillStyle = ink; c.fill(); c.globalAlpha = 1;
    c.fillStyle = cssv('--accent'); c.beginPath(); c.arc(px(n - 1), py(hist[n - 1]), 3, 0, 6.3); c.fill();
  }
  function drawSparks() { Array.prototype.forEach.call(scroll.querySelectorAll('canvas[data-b="spark"]'), drawSpark); }

  scroll.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]'), act = e.target.closest('[data-act]');
    if (go) { var id = go.dataset.go; V.select(id); V.focus(id); }
    else if (act) {
      var a = act.dataset.act;
      if (a === 'frame') { if (isPhone()) setSheet(false); V.focus(V.sel); }
      else if (a === 'close') { V.select(null); if (isPhone()) setSheet(false); else setPanel(false); }
      else if (a === 'fix') { M.fixDependency(); refresh(); V.invalidate(400); }
    }
  });
  // R8: the panel owns its vertical scroll keys
  scroll.addEventListener('keydown', function (e) {
    var k = e.key, st = scroll.scrollTop, page = scroll.clientHeight * .85;
    if (k === 'ArrowDown') scroll.scrollTop = st + 48; else if (k === 'ArrowUp') scroll.scrollTop = st - 48; else if (k === 'PageDown') scroll.scrollTop = st + page; else if (k === 'PageUp') scroll.scrollTop = st - page; else if (k === 'Home') scroll.scrollTop = 0; else if (k === 'End') scroll.scrollTop = scroll.scrollHeight; else return;
    if (e.target === scroll) e.preventDefault(); e.stopPropagation();
  });

  var panelOpen = false;
  function setPanel(open) {
    if (isPhone() || panelOpen === open) return;
    var overview = V.lod.level === 0;
    panelOpen = open; app.classList.toggle('panel-open', open); applyInsets();
    if (overview && !V.stack) V.fit(); else if (open && V.sel) V.ensureVisible(V.sel);
  }
  $('summary').addEventListener('click', function () { setPanel(true); });
  V.onSelect = function (id) {
    renderInspector(id);
    if (isPhone()) { if (id) { setSheet(true); } else setSheet(false); }
    else if (id) { if (panelOpen) V.ensureVisible(id); else setPanel(true); }
    else setPanel(false);
  };
  V.onFocusRequest = function () { if (isPhone()) setSheet(false, true); };

  // ---------- phone sheet ----------
  var PEEK = 88, sheetOpen = false;
  function setSheet(open, quiet) {
    if (!isPhone()) open = false;
    sheetOpen = open; app.classList.toggle('sheet-open', open); applyInsets();
    if (open && V.sel && !quiet) setTimeout(function () { if (V.sel) V.ensureVisible(V.sel); }, 30);
  }
  function applyInsets() {
    var ins, base;
    if (isPhone()) { base = { l: 6, t: 66, r: 6, b: PEEK + 10 }; ins = sheetOpen ? { l: 6, t: 66, r: 6, b: inspector.offsetHeight + 8 } : base; }
    else { base = { l: 14, t: 66, r: 356 + 26, b: 58 }; ins = panelOpen ? base : { l: 14, t: 66, r: 14, b: 58 }; }
    V.setInsets(ins, base, isPhone() ? base : { l: 14, t: 66, r: 14, b: 58 });
  }
  V.afterResize = function () { if (!isPhone() && sheetOpen) { sheetOpen = false; app.classList.remove('sheet-open'); } applyInsets(); };
  (function () {
    var h = $('sheetHandle'), start = null;
    function down(e) { if (!isPhone()) return; start = { y: e.clientY, open: sheetOpen, moved: false }; inspector.classList.add('dragging'); h.setPointerCapture(e.pointerId); }
    function move(e) {
      if (!start) return; var dy = e.clientY - start.y; if (Math.abs(dy) > 4) start.moved = true;
      var hgt = inspector.offsetHeight, base = start.open ? 0 : hgt - PEEK, y = Math.max(0, Math.min(hgt - PEEK, base + dy));
      inspector.style.transform = 'translateY(' + y + 'px)';
    }
    function up(e) {
      if (!start) return; var dy = e.clientY - start.y, s = start; start = null; inspector.classList.remove('dragging'); inspector.style.transform = '';
      if (!s.moved) setSheet(!s.open); else if (s.open && dy > 40) setSheet(false); else if (!s.open && dy < -40) setSheet(true); else setSheet(s.open);
    }
    h.addEventListener('pointerdown', down); h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  })();
  document.documentElement.style.setProperty('--sheet-peek', PEEK + 'px');
  scroll.addEventListener('click', function (e) { if (isPhone() && !sheetOpen && !e.target.closest('button')) setSheet(true); });

  // ---------- live ticker ----------
  var timer = 0;
  function tickOnce() {
    M.tick(); V.onTick(); refresh();
    $('clock').textContent = M.wallClock();
    var d = $('liveDot'); d.classList.add('beat'); requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.remove('beat'); }); });
  }
  function setPaused(p) {
    S.paused = p; clearInterval(timer); if (!p) timer = setInterval(tickOnce, 1000);
    $('pauseBtn').setAttribute('aria-pressed', String(p)); $('pauseBtn').setAttribute('aria-label', p ? 'Resume live updates' : 'Pause live updates');
    $('live').classList.toggle('paused', p); $('liveLabel').textContent = p ? 'Paused' : 'Live'; V.invalidate();
  }
  $('pauseBtn').addEventListener('click', function () { setPaused(!S.paused); });

  // ---------- keyboard ----------
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return; var k = e.key, tag = (e.target.tagName || '').toLowerCase();
    if (k === 'Escape') { if (V.sel) V.select(null); else if (panelOpen) setPanel(false); else if (V.stack) V.setStack(false); return; }
    if (tag === 'button' && (k === ' ' || k === 'Enter')) return;
    if (k >= '1' && k <= '5') { var l = LAYERS[+k - 1]; setLayer(l.k, !V.layers[l.k]); }
    else if (k === 's' || k === 'S') V.setStack(!V.stack);
    else if (k === 't' || k === 'T') $('themeBtn').click();
    else if (k === ' ') { setPaused(!S.paused); e.preventDefault(); }
    else if (k === '0' || k === 'f' || k === 'F') V.fit();
    else if (k === '+' || k === '=') V.zoomBy(1.5);
    else if (k === '-' || k === '_') V.zoomBy(1 / 1.5);
  });

  // ---------- boot ----------
  function boot() {
    if (params.get('layers') != null) { var want = params.get('layers').split(',').filter(Boolean); LAYERS.forEach(function (l) { V.layers[l.k] = want.indexOf(l.k) >= 0; V.la[l.k] = V.layers[l.k] ? 1 : 0; }); }
    syncLayers(); renderLegend(); renderCrumbs(null); renderLadder(0);
    V.start();
    renderInspector(null);
    $('clock').textContent = M.wallClock();
    if (params.get('select')) V.select(params.get('select'));
    if (params.get('focus')) { V.select(params.get('focus')); if (isPhone() && params.get('sheet') !== '1') setSheet(false, true); V.jump(params.get('focus')); }
    if (params.get('sheet') === '1') setSheet(true, true);
    if (params.get('panel') === '1') { setPanel(true); V.jump(params.get('focus') || null); }
    if (params.get('stack') === '1') { V.setStack(true); V.settle(); }
    setPaused(params.get('paused') === '1');
    new ResizeObserver(function () { V.resize(false); }).observe($('stage'));
  }
  var fontsReady = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('600 14px "Barlow Semi Condensed"'), document.fonts.load('500 14px "Barlow Semi Condensed"'), document.fonts.load('400 14px "Barlow Semi Condensed"'), document.fonts.load('400 12px "IBM Plex Mono"'), document.fonts.load('500 12px "IBM Plex Mono"')]) : Promise.resolve();
  var booted = false;
  function once() { if (booted) return; booted = true; boot(); }
  fontsReady.then(once, once); setTimeout(once, 1500);

  // ---------- hooks for captures and tests ----------
  window.advanceTime = function (ms) { var n = Math.max(1, Math.round(ms / 1000)); for (var i = 0; i < n; i++) { M.tick(); } V.onTick(); refresh(); V.settle(); };
  window.structureView = {
    select: function (id) { V.select(id || null); }, focus: function (id) { V.select(id || null); if (isPhone()) setSheet(false, true); V.jump(id || null); V.settle(); },
    fit: function () { V.jump(null); V.settle(); }, layers: function (list) { LAYERS.forEach(function (l) { V.layers[l.k] = list.indexOf(l.k) >= 0; }); syncLayers(); renderLegend(); V.settle(); },
    stack: function (on) { V.setStack(!!on); V.settle(); }, panel: function (open) { setPanel(!!open); V.jump(V.lod.level === 0 ? null : V.sel); V.settle(); }, sheet: function (open) { setSheet(!!open, true); V.settle(); }, pause: setPaused, fix: function () { M.fixDependency(); refresh(); },
    state: function () { return { raster: V.soft ? 'cpu' : 'browser default', level: V.lod.level, zoom: V.cam.z, selected: V.sel, layers: Object.assign({}, V.layers), stack: V.stack, warnings: M.warnings().length, t: S.t }; }
  };
})();

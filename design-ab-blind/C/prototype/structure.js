'use strict';

const $ = (id) => document.getElementById(id);
const iconPaths = {
  brand: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9m-4-11.3 8-4.5"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zm0-7v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  memory: '<rect x="2.5" y="6" width="19" height="11" rx="2"/><path d="M6 10v3m4-3v3m4-3v3m4-3v3M7 17v3m5-3v3m5-3v3"/>',
  slots: '<rect x="3" y="5" width="4" height="14" rx="1"/><rect x="10" y="5" width="4" height="14" rx="1"/><rect x="17" y="5" width="4" height="14" rx="1"/>',
  queue: '<path d="M9 5h11M9 12h8m-8 7h5M4 5v.1M4 12v.1M4 19v.1"/>',
  perf: '<path d="M3 13h4l2-6 4 11 3-7h5"/>',
  network: '<circle cx="5" cy="12" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m7 10.7 8.7-4.5M7 13.3l8.7 4.5"/>',
  storage: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v12c0 1.7 3.6 3 8 3s8-1.3 8-3v-12M4 11.5c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  backup: '<path d="M4 10a8 8 0 1 1 1.6 7M4 5v5h5m3-2v4l3 2"/>',
  warnings: '<path d="m12 3 9 16H3l9-16Zm0 6v4m0 3v.1"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.2 2.5 4.8-5"/>',
  host: '<rect x="4" y="3" width="16" height="8" rx="2"/><rect x="4" y="13" width="16" height="8" rx="2"/><path d="M8 7h.1M8 17h.1m4-10h4m-4 10h4"/>',
  workstation: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4m-5 0h10"/>',
  vm: '<rect x="3" y="4" width="14" height="13" rx="2"/><path d="M20 8v10a2 2 0 0 1-2 2H8m-1-8 3-3 3 3"/>',
  package: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9m-4-11.3 8-4.5"/>',
  web: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.1M10 6.5h.1"/>',
  runner: '<path d="m6 5 6 7-6 7m7 0h5"/>',
  gate: '<path d="M12 3 5 6v5c0 4.7 3 8.3 7 10 4-1.7 7-5.3 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  laptop: '<rect x="5" y="4" width="14" height="12" rx="2"/><path d="m5 16-3 4h20l-3-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  proxy: '<path d="m12 3 9 9-9 9-9-9 9-9Z"/><path d="M8 12h8m-3-3 3 3-3 3"/>',
  target: '<path d="M5 18h14a3 3 0 0 0 .5-6 5 5 0 0 0-9.6-1A3.5 3.5 0 0 0 5 18Z"/><path d="M4 4l16 16"/>',
  inspect: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M13 4v16m3-11h2m-2 4h2"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  play: '<path d="m9 5 10 7-10 7V5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19"/>',
  moon: '<path d="M20.6 15A9 9 0 0 1 9 3.4 9 9 0 1 0 20.6 15Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><rect x="9" y="9" width="6" height="6" rx="1"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>'
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
}

const nodes = {
  app: { name: 'App host', kind: 'Machine', icon: 'host', meta: 'Rented server · 12 cores', description: 'Runs the public Studio stack and the two host-level runners.', facts: [['Processor', '12 cores'], ['Local disks', '2 in RAID 1'], ['Disk usage', '84%']], children: ['api', 'web', 'coding', 'review', 'app-disk'], telemetry: true },
  api: { name: 'Studio API', kind: 'Container', icon: 'package', meta: 'Container', parent: 'app', group: 'Studio stack', description: 'Serves the installation API within the public Studio stack.', telemetry: true },
  web: { name: 'Web app', kind: 'Container', icon: 'web', meta: 'Container', parent: 'app', group: 'Studio stack', description: 'Serves the Studio web application behind the CDN proxy.', telemetry: true },
  coding: { name: 'Coding runner', kind: 'Host service', icon: 'runner', parent: 'app', slots: 10, description: 'Executes coding jobs on the app host.', telemetry: true },
  review: { name: 'Review runner', kind: 'Host service', icon: 'runner', parent: 'app', slots: 5, description: 'Executes review jobs on the app host.', telemetry: true },
  workstation: { name: 'Workstation', kind: 'Machine', icon: 'workstation', meta: 'Windows · Hyper-V', description: 'Hosts the review VM and receives private overlay traffic from the operator laptop.', facts: [['Operating system', 'Windows'], ['Hypervisor', 'Hyper-V']], children: ['vm'] },
  vm: { name: 'Review VM', kind: 'Virtual machine', icon: 'vm', meta: 'Debian · 12 vCPU · 50 GB', parent: 'workstation', description: 'Runs the review containers and verification gate on the Windows workstation.', facts: [['Operating system', 'Debian'], ['Compute', '12 vCPU'], ['Memory', '50 GB']], children: ['review-1', 'review-2', 'review-3', 'gate', 'vm-disk'], telemetry: true },
  'review-1': { name: 'review-1', kind: 'Container', icon: 'package', parent: 'vm', slots: 3, description: 'Processes review jobs inside the review VM.', telemetry: true },
  'review-2': { name: 'review-2', kind: 'Container', icon: 'package', parent: 'vm', slots: 3, description: 'Processes review jobs inside the review VM.', telemetry: true },
  'review-3': { name: 'review-3', kind: 'Container', icon: 'package', parent: 'vm', slots: 2, description: 'Processes review jobs inside the review VM.', telemetry: true },
  gate: { name: 'Gate host', kind: 'Container', icon: 'gate', meta: 'Verification', parent: 'vm', description: 'Runs verification suites and connects back to the app host over a reverse tunnel.', telemetry: true },
  laptop: { name: 'Operator laptop', kind: 'Machine', icon: 'laptop', meta: 'Private overlay client', description: 'Connects to the workstation over the private overlay network.', facts: [['Peer', 'Workstation'], ['Connection', 'Private overlay']] },
  public: { name: 'Public traffic', kind: 'External ingress', icon: 'globe', meta: 'Internet', description: 'Public requests reach the CDN proxy before reaching the app host.', facts: [['Next hop', 'CDN proxy']] },
  cdn: { name: 'CDN proxy', kind: 'External proxy', icon: 'proxy', meta: 'Public edge', description: 'Proxies public requests to the app host at the installation boundary.', facts: [['Upstream', 'Public traffic'], ['Destination', 'App host']] },
  'app-disk': { name: 'App host disk', kind: 'Local storage', icon: 'storage', parent: 'app', description: 'Project data, the workspace repository, and the manual snapshot share this disk.', facts: [['Layout', '2 disks in RAID 1'], ['Used', '84%'], ['Project data', 'Local'], ['Workspace repository', 'Local'], ['Manual snapshots', '1 · same disk'], ['Backup key', 'Missing'], ['Off-host target', 'Missing']] },
  'vm-disk': { name: 'Review workspaces', kind: 'Virtual storage', icon: 'storage', parent: 'vm', description: 'Review jobs use workspaces stored in the review VM.', facts: [['Location', 'Review VM']] },
  target: { name: 'Off-host target', kind: 'Backup destination', icon: 'target', meta: 'Not configured', description: 'The backup feature is present. A backup key and an off-host destination are both missing.', facts: [['Backup key', 'Missing'], ['Off-host target', 'Missing'], ['Manual snapshot', '1 · app host disk']] }
};

const layouts = {
  wide: {
    size: [1000, 571], boundary: [26, 104, 948, 442],
    bounds: { app: [54, 142, 378, 375], workstation: [549, 142, 395, 289], vm: [568, 207, 357, 206], stack: [73, 208, 340, 126] },
    labels: { stack: [85, 219, 150, 14], services: [73, 347, 161, 14] },
    rects: {
      public: [54, 29, 157, 44], cdn: [261, 29, 149, 44], target: [748, 29, 195, 44],
      app: [73, 154, 229, 41], api: [85, 250, 151, 61], web: [249, 250, 152, 61],
      coding: [73, 371, 162, 60], review: [247, 371, 166, 60], 'app-disk': [73, 459, 340, 35],
      workstation: [568, 154, 240, 41], vm: [581, 216, 222, 32],
      'review-1': [581, 257, 159, 49], 'review-2': [752, 257, 160, 49],
      'review-3': [581, 315, 159, 49], gate: [752, 315, 160, 49], 'vm-disk': [581, 377, 331, 25],
      laptop: [668, 453, 276, 64]
    },
    badges: { app: [356, 163, 50, 23], workstation: [873, 163, 50, 23] },
    performance: { app: [74, 439, 150, 14], vm: [774, 232, 150, 14] },
    tags: { public: [310, 110], tunnel: [441, 265], overlay: [797, 433], backup: [439, 446] }
  },
  compact: {
    size: [390, 667], boundary: [12, 96, 366, 554],
    bounds: { app: [26, 102, 338, 233], workstation: [26, 355, 338, 239], vm: [40, 400, 310, 181], stack: [40, 148, 310, 77] },
    labels: { stack: [50, 152, 130, 13], services: [40, 232, 130, 13] },
    rects: {
      public: [26, 16, 137, 40], cdn: [203, 16, 161, 40], target: [53, 60, 157, 26],
      app: [40, 105, 218, 39], api: [50, 173, 139, 43], web: [201, 173, 139, 43],
      coding: [40, 248, 149, 42], review: [201, 248, 149, 42], 'app-disk': [40, 302, 310, 23],
      workstation: [40, 357, 221, 40], vm: [50, 405, 222, 30],
      'review-1': [50, 439, 140, 42], 'review-2': [200, 439, 140, 42],
      'review-3': [50, 489, 140, 42], gate: [200, 489, 140, 42], 'vm-disk': [50, 542, 290, 25],
      laptop: [26, 606, 338, 35]
    },
    badges: { app: [305, 115, 46, 23], workstation: [305, 365, 46, 23] },
    performance: { app: [213, 230, 130, 14], vm: [235, 421, 112, 14] },
    tags: { public: [294, 66], tunnel: [179, 336], overlay: [221, 594], backup: [43, 289] }
  }
};

const layerDefs = [
  ['perf', 'PERF'], ['network', 'NETWORK'], ['storage', 'STORAGE'],
  ['backup', 'BACKUP'], ['warnings', 'WARNINGS']
];

const viewport = $('viewport');
const world = $('world');
const topology = $('topology');
const inspector = $('inspector');
const inspectorBody = $('inspector-body');
const narrow = matchMedia('(max-width: 760px)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const camera = { x: 0, y: 0, k: 1 };
const layers = new Set(['perf']);
const nodeElements = new Map();
const samples = new Map();
const loadIds = Object.keys(nodes).filter((id) => nodes[id].telemetry);
const runnerIds = loadIds.filter((id) => nodes[id].slots);
const recoveryTick = 50;
const capacity = runnerIds.reduce((total, id) => total + nodes[id].slots, 0);
const pointers = new Map();
let sample;
let seq = 0;
let selected = null;
let scope = 'overview';
let repairedAt = null;
let paused = false;
let layout = narrow.matches ? layouts.compact : layouts.wide;
let interaction;
let animation = 0;
let ignoreClickUntil = 0;
let wheelEnd = 0;
let cameraReady = false;
let routeFrame = 0;
let pulseStart = 0;
let pulseRoutes = [];
let mobileDetailSuppressed = false;

const boundsFor = (id) => layout.bounds[id] || layout.rects[id];
const finite = (value, min, max) => Math.min(max, Math.max(min, value));
const isRepaired = () => repairedAt !== null;
const warningCount = () => isRepaired() ? 2 : 3;
const isPhone = () => narrow.matches;

function buildSample(t) {
  for (const [index, id] of loadIds.entries()) {
    const node = nodes[id];
    const phase = index * 1.42;
    const swing = Math.sin(t * .37 + phase) * 11 + Math.cos(t * .88 + phase * 1.6) * 6;
    const unavailable = id === 'review-3' && !isRepaired();
    const cpu = unavailable ? 1 : Math.round(finite((id === 'app' ? 54 : 30 + index % 4 * 5) + swing, 3, 92));
    const rawMemory = id === 'vm' ? 31 : id === 'app' ? 22 : 1.4 + index % 4 * .58;
    const memory = unavailable ? .2 : Math.round((rawMemory + Math.sin(t * .48 + phase) * (id === 'app' || id === 'vm' ? 2.9 : .35)) * 10) / 10;
    const used = node.slots
      ? (unavailable ? 0 : finite(Math.round(node.slots * (.68 + .29 * Math.sin(t * .53 + phase))), 0, node.slots))
      : undefined;
    const history = samples.get(id) || [];
    history.push({ cpu, memory, used });
    samples.set(id, history.slice(-24));
  }
  const slots = runnerIds.reduce((total, id) => total + last(id).used, 0);
  const queue = Math.max(0, Math.round(4 + 2.4 * Math.sin(t * .47 + .4) + 2.3 * Math.cos(t * .32) + (slots - 14) * .22));
  const queueHistory = sample ? sample.queueHistory : [];
  queueHistory.push(queue);
  const traffic = {
    public: Math.max(0, Math.round(queue + 4 * Math.sin(t * 1.2) + 1)),
    overlay: t % 4 === 0 ? 1 : 0,
    tunnel: t % 3 === 0 ? 1 : 0
  };
  return { slots, queue, queueHistory: queueHistory.slice(-24), traffic };
}

function last(id) {
  return samples.get(id).at(-1);
}

function rack(el, used, total) {
  if (el.childElementCount !== total) {
    el.replaceChildren(...Array.from({ length: total }, () => document.createElement('i')));
  }
  [...el.children].forEach((cell, i) => cell.classList.toggle('used', i < used));
}

function palette() {
  return getComputedStyle(document.documentElement);
}

function spark(canvas, values, min, max, colorName) {
  if (!canvas || values.length < 2) return;
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  const color = palette().getPropertyValue(colorName).trim();
  const x = (i) => 2 + i * (width - 4) / (values.length - 1);
  const y = (value) => height - 4 - finite((value - min) / (max - min), 0, 1) * (height - 8);
  context.clearRect(0, 0, width, height);
  context.beginPath();
  values.forEach((value, i) => context.lineTo(x(i), y(value)));
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.lineJoin = 'round';
  context.stroke();
  context.lineTo(x(values.length - 1), height);
  context.lineTo(x(0), height);
  context.closePath();
  context.globalAlpha = .13;
  context.fillStyle = color;
  context.fill();
  context.globalAlpha = 1;
  context.beginPath();
  context.arc(x(values.length - 1), y(values.at(-1)), 2.3, 0, Math.PI * 2);
  context.fill();
}

function updateTelemetry() {
  $('summary-cpu').textContent = last('app').cpu;
  $('summary-memory').textContent = last('vm').memory.toFixed(1);
  $('summary-slots').textContent = sample.slots;
  $('summary-queue').textContent = sample.queue;
  rack($('summary-rack'), sample.slots, capacity);
  spark($('trend-cpu'), samples.get('app').map((item) => item.cpu), 26, 78, '--gold');
  spark($('trend-memory'), samples.get('vm').map((item) => item.memory), 26, 36, '--mint');
  spark($('trend-queue'), sample.queueHistory, 0, 10, '--gold');
  $('feed-time').textContent = `Sample ${String(seq + 1).padStart(2, '0')} · 1 Hz`;
  for (const el of inspectorBody.querySelectorAll('[data-traffic]')) {
    const count = sample.traffic[el.dataset.traffic];
    el.textContent = el.dataset.traffic === 'public' ? `${count} req/s` : `${count} evt/s`;
  }

  for (const [id, button] of nodeElements) {
    const node = nodes[id];
    const metadata = button.querySelector('.node-meta');
    if (!metadata) continue;
    if (node.slots) {
      metadata.textContent = layers.has('perf') ? `${last(id).used} / ${node.slots} slots` : `${node.slots} slots`;
    } else if (node.telemetry && scope !== 'overview' && !node.children && layers.has('perf')) {
      metadata.textContent = `${last(id).cpu}% CPU · ${last(id).memory.toFixed(1)} GB`;
    } else {
      metadata.textContent = node.meta || '';
    }
  }

  for (const id of ['app', 'vm']) {
    const el = topology.querySelector(`[data-perf="${id}"]`);
    if (!el) continue;
    el.firstElementChild.textContent = `${last(id).cpu}% CPU`;
    const history = samples.get(id).slice(-8);
    [...el.lastElementChild.children].forEach((bar, i) => {
      bar.style.height = `${2 + history[i].cpu / 9}px`;
    });
  }
  updateDetailMetrics();
}

function updateDetailMetrics() {
  if (!selected || !nodes[selected].telemetry || !layers.has('perf')) return;
  const metrics = last(selected);
  const cpu = $('detail-cpu');
  if (!cpu) return;
  cpu.textContent = `${metrics.cpu}%`;
  $('detail-memory').textContent = `${metrics.memory.toFixed(1)} GB`;
  const history = samples.get(selected);
  spark($('detail-trend-cpu'), history.map((item) => item.cpu), 0, 80, '--gold');
  spark($('detail-trend-memory'), history.map((item) => item.memory), 0, Math.max(1, ...history.map((item) => item.memory)) * 1.2, '--mint');
  if (nodes[selected].slots) {
    $('detail-used').textContent = `${metrics.used} / ${nodes[selected].slots} in use`;
    rack($('detail-rack'), metrics.used, nodes[selected].slots);
  }
}

function pos(el, rect) {
  ['x', 'y', 'w', 'h'].forEach((key, i) => el.style.setProperty(`--${key}`, `${rect[i]}px`));
  el.classList.add('placed');
  return el;
}

function placed(tag, classes, rect, html = '') {
  const el = document.createElement(tag);
  el.className = classes;
  el.innerHTML = html;
  pos(el, rect);
  topology.append(el);
  return el;
}

function createNode(id) {
  const node = nodes[id];
  const isDisk = id.endsWith('-disk');
  const machine = node.kind === 'Machine' && id !== 'laptop';
  const external = ['public', 'cdn', 'target'].includes(id);
  const classes = isDisk ? 'disk' : `node ${machine ? 'host' : ''} ${id === 'vm' ? 'vm' : ''} ${external ? 'external' : ''} ${id === 'laptop' ? 'laptop' : ''}`;
  const html = isDisk ? '' : `<span class="node-icon">${icon(node.icon)}</span><span class="node-label"><span class="node-name">${node.name}</span><span class="node-meta"></span></span><i class="dot"></i>`;
  const el = placed('button', classes, layout.rects[id], html);
  el.type = 'button';
  el.dataset.node = id;
  el.setAttribute('aria-label', node.name);
  el.setAttribute('aria-pressed', 'false');
  el.title = `Inspect ${node.name}`;
  el.addEventListener('click', () => {
    if (performance.now() < ignoreClickUntil) return;
    focusNode(id, true);
  });
  nodeElements.set(id, el);
}

function initMap() {
  for (const [id, rect] of Object.entries(layout.bounds)) {
    const group = placed('div', `group ${['vm', 'stack'].includes(id) ? 'inner' : ''}`, rect);
    group.dataset.group = id;
  }
  placed('div', 'group-label', layout.labels.stack, 'Studio stack');
  placed('div', 'group-label', layout.labels.services, 'Host services');
  for (const id of Object.keys(nodes)) createNode(id);
  for (const [id, rect] of Object.entries(layout.badges)) {
    const badge = placed('div', 'health', rect);
    badge.dataset.badge = id;
  }
  for (const [id, rect] of Object.entries(layout.performance)) {
    const bars = '<i></i>'.repeat(8);
    const el = placed('div', 'inline-perf', rect, `<span></span><span class="strip" aria-hidden="true">${bars}</span>`);
    el.dataset.perf = id;
  }
  for (const [id, label, family] of [
    ['public', 'Public ingress', 'network'], ['tunnel', 'Reverse tunnel', 'network'],
    ['overlay', 'Private overlay', 'network'], ['backup', 'Off-host unavailable', 'backup']
  ]) {
    const el = placed('div', `route-label ${family}-label`, layout.tags[id], label);
    el.dataset.tag = id;
    el.dataset.family = family;
  }
  updateLayout();
}

function updateLayout() {
  layout = isPhone() ? layouts.compact : layouts.wide;
  world.style.setProperty('--world-width', `${layout.size[0]}px`);
  world.style.setProperty('--world-height', `${layout.size[1]}px`);
  ['x', 'y', 'width', 'height'].forEach((key, i) => world.style.setProperty(`--boundary-${key}`, `${layout.boundary[i]}px`));
  for (const [id, el] of nodeElements) pos(el, layout.rects[id]);
  for (const el of topology.querySelectorAll('[data-group]')) pos(el, layout.bounds[el.dataset.group]);
  for (const [id, el] of Object.entries({ stack: topology.querySelectorAll('.group-label')[0], services: topology.querySelectorAll('.group-label')[1] })) pos(el, layout.labels[id]);
  for (const el of topology.querySelectorAll('[data-badge]')) pos(el, layout.badges[el.dataset.badge]);
  for (const el of topology.querySelectorAll('[data-perf]')) pos(el, layout.performance[el.dataset.perf]);
  for (const el of topology.querySelectorAll('[data-tag]')) pos(el, layout.tags[el.dataset.tag]);
  const pixelRatio = Math.max(2, window.devicePixelRatio || 1);
  [$('routes').width, $('routes').height] = layout.size.map((size) => Math.round(size * pixelRatio));
  updateRoutes();
}

function updateMapLayers() {
  const showWarnings = layers.has('warnings');
  for (const button of $('layers').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(layers.has(button.dataset.layer)));
  }
  $('layer-warning-count').textContent = warningCount();
  for (const el of topology.querySelectorAll('[data-perf]')) el.hidden = !layers.has('perf');
  for (const el of topology.querySelectorAll('[data-tag]')) el.hidden = !layers.has(el.dataset.family);
  nodeElements.get('target').hidden = !layers.has('backup');
  for (const [id, button] of nodeElements) {
    let health = 'online';
    if (['public', 'cdn', 'target'].includes(id)) health = 'external';
    if (id === 'review-3' && !isRepaired()) health = 'warning';
    button.dataset.health = health;
    button.classList.toggle('has-warning', showWarnings && health === 'warning');
    button.setAttribute('aria-pressed', String(selected === id));
  }
  const appBadge = topology.querySelector('[data-badge="app"]');
  appBadge.textContent = showWarnings ? '2 OPEN' : 'ATTENTION';
  appBadge.dataset.health = 'warning';
  const workstationBadge = topology.querySelector('[data-badge="workstation"]');
  workstationBadge.textContent = isRepaired() ? 'ONLINE' : showWarnings ? '1 OPEN' : 'DEGRADED';
  workstationBadge.dataset.health = isRepaired() ? 'online' : 'warning';
  for (const id of ['app', 'workstation', 'vm']) {
    const group = topology.querySelector(`[data-group="${id}"]`);
    group.classList.toggle('has-warning', showWarnings && (id === 'app' || !isRepaired()));
  }
  const disk = nodeElements.get('app-disk');
  const storage = layers.has('storage');
  const backup = layers.has('backup');
  disk.dataset.layerInk = backup ? 'backup' : storage ? 'storage' : showWarnings ? 'warnings' : '';
  if (backup && storage) {
    disk.innerHTML = `${icon('backup')} <span>Local data + same-disk snapshot</span> <strong>84%</strong>`;
  } else if (backup) {
    disk.innerHTML = `${icon('backup')} <span>1 manual snapshot · same disk</span> <strong>NO KEY</strong>`;
  } else if (storage) {
    disk.innerHTML = `${icon('storage')} <span>Project data</span> <span>· Workspace repository</span> <strong>84%</strong>`;
  } else if (showWarnings) {
    disk.innerHTML = `${icon('storage')} <span>84% used</span> <strong>Backup unconfigured</strong>`;
  } else {
    disk.innerHTML = `${icon('storage')} <span>RAID 1 · 2 disks</span><span class="disk-track"><i></i></span><strong>84% used</strong>`;
  }
  const vmDisk = nodeElements.get('vm-disk');
  vmDisk.dataset.layerInk = storage ? 'storage' : '';
  vmDisk.innerHTML = `${icon('storage')} <span>${storage ? 'Review workspaces · VM-local disk' : 'Review workspaces'}</span>`;
  const key = [{ id: 'boundary', text: 'System boundary' }];
  if (layers.has('perf')) key.push({ id: 'perf', text: 'Live load' });
  if (layers.has('network')) key.push({ id: 'network', text: 'Traffic direction' }, { id: 'overlay', text: 'Private overlay' });
  if (storage) key.push({ id: 'storage', text: 'Local data' });
  if (backup) key.push({ id: 'backup', text: 'Backup gap' });
  if (showWarnings) key.push({ id: 'warning', text: `${warningCount()} open warnings` });
  $('map-key').innerHTML = key.map((item) => `<span><i class="key-${item.id}"></i>${item.text}</span>`).join('');
  drawRoutes();
}

function updateRoutes() {
  pulseRoutes = isPhone() ? [
    { kind: 'public', points: [[163, 36], [203, 36]], arrow: true },
    { kind: 'public', points: [[286, 56], [286, 85], [249, 85], [249, 102]], arrow: true },
    { kind: 'overlay', points: [[293, 606], [293, 594]], arrow: false },
    { kind: 'tunnel', points: [[350, 478], [374, 478], [374, 345], [134, 345], [134, 335]], arrow: true },
    { kind: 'backup', points: [[40, 313], [20, 313], [20, 73], [53, 73]], arrow: false },
    { kind: 'storage', points: [[74, 302], [74, 290]], arrow: false },
    { kind: 'storage', points: [[269, 542], [269, 531]], arrow: false }
  ] : [
    { kind: 'public', points: [[211, 51], [261, 51]], arrow: true },
    { kind: 'public', points: [[334, 73], [334, 95], [288, 95], [288, 142]], arrow: true },
    { kind: 'overlay', points: [[781, 453], [781, 431]], arrow: false },
    { kind: 'tunnel', points: [[568, 291], [496, 291], [496, 280], [432, 280]], arrow: true },
    { kind: 'backup', points: [[413, 476], [517, 476], [517, 51], [748, 51]], arrow: false },
    { kind: 'storage', points: [[153, 459], [153, 432]], arrow: false },
    { kind: 'storage', points: [[830, 377], [830, 364]], arrow: false }
  ];
  drawRoutes();
}

function drawRoutes(pulse = -1) {
  const cvs = $('routes');
  const context = cvs.getContext('2d');
  const css = palette();
  const color = (name) => css.getPropertyValue(name).trim();
  const ratio = cvs.width / layout.size[0];
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, ...layout.size);
  context.lineJoin = 'round';
  for (const route of pulseRoutes) {
    const { kind, points, arrow } = route;
    if ((kind === 'backup' || kind === 'storage') && !layers.has(kind)) continue;
    const network = ['public', 'overlay', 'tunnel'].includes(kind);
    const active = network ? layers.has('network') : true;
    const ink = active ? color(network ? '--mint' : kind === 'storage' ? '--violet' : '--orange') : color('--wire');
    context.strokeStyle = ink;
    context.fillStyle = ink;
    context.lineWidth = active ? 1.6 : 1.2;
    context.globalAlpha = active ? 1 : .73;
    context.setLineDash(kind === 'overlay' ? [4, 3] : kind === 'backup' ? [2, 4] : kind === 'tunnel' ? [8, 3, 2, 3] : []);
    context.beginPath();
    points.forEach(([x, y]) => context.lineTo(x, y));
    context.stroke();
    context.setLineDash([]);
    if (arrow) {
      const [endX, endY] = points.at(-1);
      const [prevX, prevY] = points.at(-2);
      const angle = Math.atan2(endY - prevY, endX - prevX);
      context.beginPath();
      context.moveTo(endX, endY);
      context.lineTo(endX - Math.cos(angle - .46) * 7, endY - Math.sin(angle - .46) * 7);
      context.lineTo(endX - Math.cos(angle + .46) * 7, endY - Math.sin(angle + .46) * 7);
      context.closePath();
      context.fill();
    }
    if (network && active && pulse >= 0 && sample?.traffic[kind] > 0) {
      const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
      let distance = pulse * lengths.reduce((sum, length) => sum + length, 0);
      for (const [i, length] of lengths.entries()) {
        if (distance <= length) {
          const [x, y] = points[i];
          const [nextX, nextY] = points[i + 1];
          context.beginPath();
          context.globalAlpha = Math.min(1, (1 - pulse) * 5, pulse * 7);
          context.arc(x + (nextX - x) * distance / length, y + (nextY - y) * distance / length, 3, 0, Math.PI * 2);
          context.fill();
          break;
        }
        distance -= length;
      }
    }
    context.globalAlpha = 1;
  }
}

function runPulse(now) {
  const progress = (now - pulseStart) / 620;
  if (progress >= 1 || paused || !layers.has('network')) {
    drawRoutes();
    routeFrame = 0;
    return;
  }
  drawRoutes(Math.max(0, progress));
  routeFrame = requestAnimationFrame(runPulse);
}

const signals = [
  { id: 'app-disk', title: 'Disk at 84%', text: 'App host · RAID 1', layer: 'storage' },
  { id: 'target', title: 'Backup unconfigured', text: 'Missing key and off-host target', layer: 'backup' },
  { id: 'review-3', title: 'Dependency missing', text: 'review-3 · 2 slots unavailable' }
];

const networkFacts = [
  { kind: 'public', title: 'Public ingress', description: 'Public traffic → CDN proxy → App host', ids: ['public', 'cdn', 'app', 'api', 'web'] },
  { kind: 'overlay', title: 'Private overlay', description: 'Operator laptop ↔ Workstation', ids: ['laptop', 'workstation'] },
  { kind: 'tunnel', title: 'Reverse tunnel', description: 'Review VM → App host · Gate connection', ids: ['workstation', 'vm', 'gate', 'app'] }
];

function section(title, content, count = '') {
  return `<section class="inspect-section"><h3 class="section-label">${title}${count ? `<span>${count}</span>` : ''}</h3>${content}</section>`;
}

function signalList(items) {
  return `<ul class="signal-list">${items.map((signal) => {
    const repaired = signal.id === 'review-3' && isRepaired();
    return `<li><button type="button" class="signal ${repaired ? 'is-resolved' : ''}" data-open="${signal.id}" data-signal>
      <span class="signal-symbol">${icon(repaired ? 'check' : 'warnings')}</span>
      <span><strong>${repaired ? 'Dependency restored' : signal.title}</strong>
      <small>${repaired ? 'review-3 · 2 slots available' : signal.text}</small></span>${icon('right')}
    </button></li>`;
  }).join('')}</ul>`;
}

function scopeList(ids) {
  return `<ul class="scope-list">${ids.map((id) => {
    const item = nodes[id];
    return `<li><button type="button" class="scope-row" data-open="${id}">${icon(item.icon)}<span>
      <strong>${item.name}</strong><small>${item.slots ? `${item.slots} slots · ` : ''}${item.kind}</small></span>${icon('right')}</button></li>`;
  }).join('')}</ul>`;
}

function factsList(facts) {
  return `<ul class="fact-list">${facts.map(([label, value]) => `<li><span>${label}</span><strong>${value}</strong></li>`).join('')}</ul>`;
}

function connectionList(items) {
  return `<ul class="connections">${items.map((item) => `<li><i></i><div><strong>${item.title}</strong><small>${item.description}</small></div><b data-traffic="${item.kind}"></b></li>`).join('')}</ul>`;
}

function metricsSection(node) {
  if (!layers.has('perf') || !node.telemetry) return '';
  return section('Live load', `
    <div class="metric-detail-grid">
      <div class="detail-metric"><span>CPU load</span><strong id="detail-cpu"></strong><canvas id="detail-trend-cpu" width="180" height="34" aria-hidden="true"></canvas></div>
      <div class="detail-metric"><span>Memory</span><strong id="detail-memory"></strong><canvas id="detail-trend-memory" width="180" height="34" aria-hidden="true"></canvas></div>
    </div>
    ${node.slots ? '<div class="detail-slots"><div><span>Runner slots</span><b id="detail-used"></b></div><div class="detail-rack" id="detail-rack" aria-hidden="true"></div></div>' : ''}`);
}

function installInspector() {
  const fleet = [['3', 'Machines'], ['1', 'VM'], ['6', 'Containers']];
  const fleetRow = `<dl class="fleet">${fleet.map(([count, label]) => `<div><dt>${label}</dt><dd>${count}</dd></div>`).join('')}</dl>`;
  let content = `<div class="inspect-head"><div class="inspect-icon">${icon('brand')}</div><div>
    <div class="detail-kind">Overview</div><h2 id="inspector-title">Installation</h2></div></div>`;
  content += `<div class="inspect-fleet">${fleetRow}</div>`;
  content += section('Attention', signalList(signals), `${warningCount()} OPEN`);
  if (layers.has('network')) content += section('Network paths', connectionList(networkFacts));
  if (layers.has('storage')) content += section('Storage locations', scopeList(['app-disk', 'vm-disk']));
  if (layers.has('backup')) content += section('Backup coverage', scopeList(['target', 'app-disk']));
  content += section('Machines', scopeList(['app', 'workstation', 'laptop']));
  return content;
}

function nodeInspector(id) {
  const node = nodes[id];
  const parent = node.parent && nodes[node.parent];
  const location = node.group ? `${parent.name} / ${node.group}` : parent?.name;
  let content = `<div class="inspect-head"><div class="inspect-icon">${icon(node.icon)}</div><div>
    <div class="detail-kind">${node.kind}</div><h2 id="inspector-title">${node.name}</h2></div></div>
    <p class="inspect-description">${node.description}</p>`;
  if (id === 'review-3') {
    content += isRepaired()
      ? `<div class="health-message resolved" role="status"><strong>Dependency restored</strong>The 2 review slots returned to service at sample ${repairedAt + 1}.</div>`
      : '<div class="health-message"><strong>Dependency missing</strong>Both review slots are unavailable. The simulation restores them automatically after 50 seconds.<button type="button" class="resolve" data-resolve>Apply simulated fix</button></div>';
  }
  if (id === 'target') content += '<div class="health-message"><strong>Backup unconfigured</strong>The manual snapshot shares the app host disk and would be lost with it.</div>';
  if (id === 'app-disk') content += '<div class="health-message"><strong>Disk at 84%</strong>Project data, workspace repository, and the only snapshot all occupy the same RAID volume.</div>';
  content += metricsSection(node);
  const facts = [...(node.facts || [])];
  if (location) facts.unshift(['Location', location]);
  if (node.slots) facts.push(['Configured slots', node.slots]);
  if (id === 'review-3') facts.push(['Dispatchable slots', isRepaired() ? '2 of 2' : '0 of 2']);
  if (facts.length) content += section('Inventory', factsList(facts));
  const childrenWithWarnings = { app: ['app-disk', 'target'], workstation: ['review-3'], vm: ['review-3'] };
  if (childrenWithWarnings[id]) content += section('Attention', signalList(signals.filter((signal) => childrenWithWarnings[id].includes(signal.id))));
  const connections = networkFacts.filter((fact) => fact.ids.includes(id));
  if (layers.has('network') && connections.length) content += section('Network paths', connectionList(connections));
  if (node.children) content += section('Inside ' + node.name, scopeList(node.children));
  return content;
}

function renderInspector() {
  const previousScroll = inspectorBody.scrollTop;
  inspector.dataset.detail = String(Boolean(selected) && !mobileDetailSuppressed);
  $('close-inspector').hidden = !selected;
  document.body.classList.toggle('has-sheet', isPhone() && Boolean(selected) && !mobileDetailSuppressed);
  inspectorBody.innerHTML = selected ? nodeInspector(selected) : installInspector();
  inspectorBody.scrollTop = previousScroll;
  updateDetailMetrics();
}

function renderScope() {
  const names = [];
  for (let id = selected; id; id = nodes[id].parent) names.unshift(id);
  const crumbs = [{ name: 'Installation', id: '' }, ...names.map((id) => ({ name: nodes[id].name, id }))];
  $('breadcrumbs').innerHTML = crumbs.map((crumb, index) => `${index ? '<span class="crumb-divider" aria-hidden="true">/</span>' : ''}<button type="button" data-crumb="${crumb.id}" ${index === crumbs.length - 1 ? 'aria-current="location"' : ''}>${crumb.name}</button>`).join('');
  viewport.dataset.scope = scope;
}

function scopeFor(id) {
  if (!id) return 'overview';
  const node = nodes[id];
  if (node.kind === 'Machine') return 'machine';
  if (node.kind === 'Virtual machine') return 'vm';
  if (node.kind === 'Container') return 'container';
  return 'resource';
}

function updateSelection(id, newScope, showMobile) {
  if (selected === id && scope === newScope && !(showMobile && mobileDetailSuppressed)) return false;
  const changed = selected !== id;
  selected = id;
  scope = newScope;
  if (showMobile || !id) mobileDetailSuppressed = false;
  else if (changed) mobileDetailSuppressed = true;
  renderScope();
  renderInspector();
  if (changed) inspectorBody.scrollTop = 0;
  updateMapLayers();
  updateTelemetry();
  return true;
}

function toggleLayer(id, force = !layers.has(id)) {
  if (force) layers.add(id);
  else layers.delete(id);
  if (id === 'backup' && !force && selected === 'target') {
    focusNode(null, true);
    return;
  }
  updateMapLayers();
  renderInspector();
  updateTelemetry();
}

function repair(manual = false) {
  if (isRepaired()) return;
  repairedAt = seq;
  if (manual) {
    const history = samples.get('review-3');
    history[history.length - 1] = { cpu: 8, memory: .8, used: 0 };
  }
  renderInspector();
  updateMapLayers();
  updateTelemetry();
  if (manual && selected === 'review-3') {
    const message = inspectorBody.querySelector('.health-message');
    message.tabIndex = -1;
    message.focus({ preventScroll: true });
  }
}

function tick() {
  if (paused) return;
  seq += 1;
  const recovering = seq === recoveryTick && !isRepaired();
  if (recovering) repairedAt = seq;
  sample = buildSample(seq);
  if (recovering) {
    renderInspector();
    updateMapLayers();
  }
  const dot = $('feed-dot');
  if (!reduceMotion.matches) {
    dot.classList.remove('flash');
    requestAnimationFrame(() => dot.classList.add('flash'));
    if (layers.has('network') && Object.values(sample.traffic).some(Boolean)) {
      cancelAnimationFrame(routeFrame);
      pulseStart = performance.now();
      routeFrame = requestAnimationFrame(runPulse);
    }
  }
  updateTelemetry();
}

function renderPause() {
  $('pause').innerHTML = icon(paused ? 'play' : 'pause');
  const label = paused ? 'Resume simulation' : 'Pause simulation';
  $('pause').setAttribute('aria-label', label);
  $('pause').title = label;
  $('feed-status').textContent = paused ? 'Simulation paused' : 'Simulation live';
  $('feed-dot').dataset.paused = String(paused);
}

function renderTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('theme').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
  $('theme').setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
  if (sample) {
    updateTelemetry();
    drawRoutes();
  }
}

function frame() {
  const width = viewport.clientWidth;
  const fullHeight = viewport.clientHeight;
  let height = fullHeight;
  if (isPhone() && document.body.classList.contains('has-sheet')) {
    const visible = inspector.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
    height = finite(visible, 145, fullHeight);
  }
  return { width, height, fullHeight };
}

function fitCamera() {
  const { width, fullHeight } = frame();
  const [worldWidth, worldHeight] = layout.size;
  const padding = isPhone() ? 12 : 20;
  const k = Math.min((width - padding) / worldWidth, (fullHeight - padding) / worldHeight);
  return { x: (width - worldWidth * k) / 2, y: (fullHeight - worldHeight * k) / 2, k };
}

function centered(rect, scale) {
  const { width, height } = frame();
  const [x, y, w, h] = rect;
  return { x: width / 2 - (x + w / 2) * scale, y: height / 2 - (y + h / 2) * scale, k: scale };
}

function nodeCamera(id) {
  if (!id) return fitCamera();
  const rect = boundsFor(id);
  const fit = fitCamera().k;
  const { width, height } = frame();
  const [, , w, h] = rect;
  const scope = scopeFor(id);
  if (['machine', 'vm'].includes(scope) && id !== 'laptop') {
    const fitted = Math.min((width - 52) / w, (height - 36) / h);
    const scale = scope === 'vm' ? finite(fitted, fit * 1.82, fit * 2.04) : finite(fitted, fit * 1.36, fit * 1.76);
    const [x, y] = rect;
    return centered(!isPhone() && scope === 'vm' ? [x, y - 18, w, h] : rect, scale);
  }
  if (['app-disk', 'vm-disk'].includes(id)) return centered(rect, Math.min(fit * 1.85, (width - 24) / w));
  if (!isPhone() && scope === 'container') {
    const node = nodes[id];
    const parentRect = node.group ? layout.bounds.stack : boundsFor(node.parent);
    const [parentX, parentY, parentWidth, parentHeight] = parentRect;
    const [x, y] = rect;
    const centerX = (parentX + parentWidth / 2) * .8 + (x + w / 2) * .2;
    const centerY = (parentY + parentHeight / 2) * .6 + (y + h / 2) * .4 - (node.parent === 'vm' ? 16 : 0);
    const scale = Math.min(fit * 2.36, (width - 58) / parentWidth);
    return centered([centerX, centerY, 0, 0], scale);
  }
  const scale = Math.max(fit * 1.45, Math.min(fit * 2.54, (width - 38) / w));
  return centered(rect, scale);
}

function drawCamera() {
  world.style.transform = `translate(${camera.x}px, ${camera.y}px) scale(${camera.k})`;
  const ratio = camera.k / fitCamera().k;
  const scopeName = { overview: 'Overview', machine: 'Machine', vm: 'Virtual machine', container: 'Container', resource: 'Detail' }[scope];
  $('zoom-readout').textContent = `${scopeName} · ${Math.round(ratio * 100)}%`;
  $('zoom-out').disabled = ratio <= .77;
  $('zoom-in').disabled = ratio >= 3.98;
}

function glide(target, shouldAnimate = true) {
  cancelAnimationFrame(animation);
  if (!shouldAnimate || reduceMotion.matches || !cameraReady) {
    Object.assign(camera, target);
    drawCamera();
    return;
  }
  const from = { ...camera };
  const began = performance.now();
  function step(now) {
    const progress = Math.min(1, (now - began) / 330);
    const eased = 1 - (1 - progress) ** 3;
    for (const key of ['x', 'y', 'k']) camera[key] = from[key] + (target[key] - from[key]) * eased;
    drawCamera();
    if (progress < 1) animation = requestAnimationFrame(step);
  }
  animation = requestAnimationFrame(step);
}

function focusNode(id, shouldAnimate) {
  window.clearTimeout(wheelEnd);
  if (isPhone() && window.scrollY > 72) window.scrollTo(0, 0);
  if (!updateSelection(id, scopeFor(id), true)) {
    updateMapLayers();
    renderInspector();
    updateTelemetry();
  }
  glide(nodeCamera(id), shouldAnimate);
}

function worldPoint(p) {
  return { x: (p.x - camera.x) / camera.k, y: (p.y - camera.y) / camera.k };
}

function position(event) {
  const rect = viewport.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function inside(point, rect, padding = 0) {
  const [x, y, w, h] = rect;
  return point.x >= x - padding && point.x <= x + w + padding && point.y >= y - padding && point.y <= y + h + padding;
}

function nearest(point, ids) {
  return ids.map((id) => {
    const [x, y, w, h] = boundsFor(id);
    const dx = Math.max(x - point.x, 0, point.x - x - w);
    const dy = Math.max(y - point.y, 0, point.y - y - h);
    return { id, distance: Math.hypot(dx, dy) };
  }).sort((a, b) => a.distance - b.distance)[0];
}

function semanticAt(p) {
  const ratio = camera.k / fitCamera().k;
  if (ratio < 1.22) {
    updateSelection(null, 'overview', false);
    drawCamera();
    return;
  }
  const point = worldPoint(p);
  const host = nearest(point, ['app', 'workstation', 'laptop']);
  const detailed = ratio >= 2.08;
  let id = host.id;
  if (detailed) {
    const candidates = id === 'app' ? ['api', 'web', 'coding', 'review'] : id === 'workstation' ? ['review-1', 'review-2', 'review-3', 'gate'] : [];
    if (candidates.length) {
      const leaf = nearest(point, candidates);
      if (leaf.distance <= 110) id = leaf.id;
    }
  }
  if (id === 'workstation' && ratio >= 1.72 && inside(point, boundsFor('vm'), 22)) id = 'vm';
  updateSelection(id, scopeFor(id), false);
  drawCamera();
}

function limitPan() {
  const { width, height } = frame();
  const [worldWidth, worldHeight] = layout.size;
  const marginX = Math.min(width * .35, worldWidth * camera.k * .38);
  const marginY = Math.min(height * .35, worldHeight * camera.k * .38);
  camera.x = finite(camera.x, marginX - worldWidth * camera.k, width - marginX);
  camera.y = finite(camera.y, marginY - worldHeight * camera.k, height - marginY);
}

function zoomAt(nextK, point, worldAnchor = worldPoint(point)) {
  const base = fitCamera().k;
  camera.k = finite(nextK, base * .76, base * 4);
  camera.x = point.x - worldAnchor.x * camera.k;
  camera.y = point.y - worldAnchor.y * camera.k;
  limitPan();
  drawCamera();
}

function changedByWheel(event) {
  event.preventDefault();
  cancelAnimationFrame(animation);
  const point = position(event);
  if (event.shiftKey && !event.ctrlKey) {
    camera.x -= (event.deltaX || event.deltaY) * (event.deltaMode === 1 ? 16 : 1);
    limitPan();
    drawCamera();
    return;
  }
  if (!event.ctrlKey && Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
    camera.x -= event.deltaX;
    camera.y -= event.deltaY;
    limitPan();
    drawCamera();
    return;
  }
  const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 220 : 1;
  zoomAt(camera.k * Math.exp(-finite(event.deltaY * multiplier, -180, 180) * .0027), point);
  window.clearTimeout(wheelEnd);
  wheelEnd = window.setTimeout(() => semanticAt(point), 120);
}

function centerOf(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function beginPointer(event) {
  if ((event.pointerType === 'mouse' && event.button !== 0) || pointers.size === 2) return;
  cancelAnimationFrame(animation);
  const point = position(event);
  pointers.set(event.pointerId, point);
  if (pointers.size === 1) {
    interaction = { type: 'pending', start: point, x: camera.x, y: camera.y };
  } else {
    const [a, b] = pointers.values();
    const center = centerOf(a, b);
    interaction = { type: 'zoom', dist: Math.max(distance(a, b), 1), scale: camera.k, anchor: worldPoint(center), center };
    for (const id of pointers.keys()) viewport.setPointerCapture(id);
    viewport.classList.add('is-dragging');
  }
}

function movePointer(event) {
  if (!pointers.has(event.pointerId)) return;
  const p = position(event);
  pointers.set(event.pointerId, p);
  if (pointers.size === 2 && interaction.type === 'zoom') {
    const [a, b] = pointers.values();
    const center = centerOf(a, b);
    zoomAt(interaction.scale * distance(a, b) / interaction.dist, center, interaction.anchor);
    interaction.center = center;
  } else {
    const { start, x, y } = interaction;
    const dx = p.x - start.x;
    const dy = p.y - start.y;
    if (interaction.type === 'pending' && Math.hypot(dx, dy) < 5) return;
    interaction.type = 'pan';
    viewport.classList.add('is-dragging');
    if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId);
    camera.x = x + dx;
    camera.y = y + dy;
    limitPan();
    drawCamera();
  }
}

function endPointer(event) {
  if (!pointers.has(event.pointerId)) return;
  pointers.delete(event.pointerId);
  if (interaction.type === 'zoom') semanticAt(interaction.center);
  if (interaction.type !== 'pending') ignoreClickUntil = performance.now() + 100;
  if (pointers.size) {
    interaction = { type: 'pan', start: [...pointers.values()][0], x: camera.x, y: camera.y };
  } else {
    interaction = null;
    viewport.classList.remove('is-dragging');
  }
}

function centerZoom(factor) {
  cancelAnimationFrame(animation);
  const { width, height } = frame();
  const point = { x: width / 2, y: height / 2 };
  zoomAt(camera.k * factor, point);
  semanticAt(point);
}

function onKeyboard(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === '+' || event.key === '=') centerZoom(1.3);
  else if (event.key === '-') centerZoom(1 / 1.3);
  else if (event.key === 'Home' || event.key === '0') focusNode(null, true);
  else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
    cancelAnimationFrame(animation);
    const step = event.shiftKey ? 90 : 35;
    if (event.key === 'ArrowLeft') camera.x += step;
    if (event.key === 'ArrowRight') camera.x -= step;
    if (event.key === 'ArrowUp') camera.y += step;
    if (event.key === 'ArrowDown') camera.y -= step;
    limitPan();
    drawCamera();
  } else return;
  event.preventDefault();
}

for (const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('beforeend', icon(el.dataset.icon));
for (const [id, name] of [['zoom-in', 'plus'], ['zoom-out', 'minus'], ['fit', 'fit'], ['close-inspector', 'close']]) $(id).innerHTML = icon(name);
for (const [id, label] of layerDefs) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'layer';
  button.dataset.layer = id;
  button.innerHTML = `${icon(id)}${label}${id === 'warnings' ? '<span class="layer-count" id="layer-warning-count" aria-hidden="true"></span>' : ''}`;
  button.addEventListener('click', () => toggleLayer(id));
  $('layers').append(button);
}

$('inspector-body').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-resolve')) {
    repair(true);
  } else if (button.dataset.open) {
    const id = button.dataset.open;
    if (button.hasAttribute('data-signal')) {
      layers.add('warnings');
      const signal = signals.find((item) => item.id === id);
      if (signal?.layer) layers.add(signal.layer);
    }
    focusNode(id, true);
    if (event.detail === 0) {
      const heading = $('inspector-title');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
});

$('breadcrumbs').addEventListener('click', (event) => {
  const button = event.target.closest('[data-crumb]');
  if (!button) return;
  focusNode(button.dataset.crumb || null, true);
  if (event.detail === 0) $('breadcrumbs').querySelector('[aria-current]').focus({ preventScroll: true });
});
$('fit').addEventListener('click', () => focusNode(null, true));
$('zoom-in').addEventListener('click', () => centerZoom(1.3));
$('zoom-out').addEventListener('click', () => centerZoom(1 / 1.3));
$('close-inspector').addEventListener('click', () => {
  focusNode(null, true);
  viewport.focus({ preventScroll: true });
});
$('pause').addEventListener('click', () => {
  paused = !paused;
  renderPause();
});
$('theme').addEventListener('click', () => renderTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
viewport.addEventListener('wheel', changedByWheel, { passive: false });
viewport.addEventListener('pointerdown', beginPointer);
window.addEventListener('pointermove', movePointer);
window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);
viewport.addEventListener('keydown', onKeyboard);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && selected) {
    focusNode(null, true);
    viewport.focus({ preventScroll: true });
  }
});

for (let back = -23; back <= 0; back += 1) sample = buildSample(back);
initMap();
renderTheme('dark');
renderPause();
renderScope();
renderInspector();
updateMapLayers();
updateTelemetry();
glide(fitCamera(), false);
cameraReady = true;
narrow.addEventListener('change', () => {
  updateLayout();
  renderInspector();
  glide(nodeCamera(selected), false);
});
new ResizeObserver(() => {
  if (!pointers.size) glide(nodeCamera(selected), false);
}).observe(viewport);
window.setInterval(tick, 1000);

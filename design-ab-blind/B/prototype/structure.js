"use strict";

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const { equipment, parent, clamp } = installation;
  const viewport = $("#viewport");
  const world = $("#world");
  const workspace = $(".workspace");
  const panel = $("#inspector");
  const inspectContent = $("#inspect-content");
  const mobile = matchMedia("(max-width: 760px)");
  const prefersDark = matchMedia("(prefers-color-scheme: dark)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const layers = { perf: false, network: true, storage: false, backup: false, warnings: true };
  const topicLabels = { perf: "Performance", network: "Network", storage: "Storage", backup: "Backup", warnings: "Warnings" };
  const camera = { x: 0, y: 0, scale: 1 };
  const listeners = new Map();
  let layout;
  let mapPlates = [];
  let bindings;
  let cameraAnimation = 0;
  let wheelDestination = null;
  let sheet = false;
  let selected = null;
  let topic = "warnings";
  let location = { level: "overview", id: null };
  let paused = false;
  let overrideTheme = false;
  let pointerDragged = false;
  let ignoreClickUntil = 0;
  let returnFocus = null;
  let lastViewport = null;
  let layoutPosition = null;

  const warningIcon = '<i class="warning-icon" aria-hidden="true">!</i>';
  const statusDot = '<i class="status-dot" aria-hidden="true"></i>';
  const readSpan = (key) => '<span data-read="' + key + '"></span>';
  const slotBank = (id) => '<span class="slotbank" data-slots="' + id + '" aria-hidden="true"></span>';
  const rail = (key, cssClass = "rail") => '<span class="' + cssClass + '" aria-hidden="true"><i data-bar="' + key + '"></i></span>';
  const titleText = (id) => '<span><span class="node-name">' + equipment[id].name + '</span><span class="node-sub">' + equipment[id].sub + '</span></span>';
  const button = (id, classes, contents) => '<button type="button" class="' + classes + '" data-node="' + id + '" data-open="' + id + '" aria-label="' + equipment[id].name + '" aria-pressed="false">' + contents + '</button>';

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const next = theme === "dark" ? "light" : "dark";
    $("#theme").setAttribute("aria-label", "Use " + next + " theme");
    $("#theme").title = "Use " + next + " theme";
    if (bindings) paintValues();
  }

  function announce(message) {
    $("#announcement").textContent = message;
  }

  function box(id, relativeTo, contents, className, node = false) {
    const [x, y, width, height] = layout.boxes[id];
    const relative = relativeTo ? layout.boxes[relativeTo] : [-1, -1];
    const position = 'left:' + (x - relative[0] - 1) + 'px;top:' + (y - relative[1] - 1) + 'px;width:' + width + 'px;height:' + height + 'px';
    if (node) {
      return button(id, "placed " + className, contents).replace(" data-node=", ' style="' + position + '" data-node=');
    }
    return '<div class="placed ' + className + '" style="' + position + '"' + (equipment[id] ? ' data-owner="' + id + '"' : "") + '>' + contents + '</div>';
  }

  function external(id) {
    const item = equipment[id];
    return box(id, null, '<i class="endpoint" aria-hidden="true"></i><span><span class="external-name">' + item.name +
      '</span><span class="external-sub">' + item.sub + '</span></span>', "external", true);
  }

  function workload(id) {
    const item = equipment[id];
    const isReview = id === "review-2";
    const isControl = id === "api" || id === "web";
    const flags = isReview ? '<span class="warning-only" data-dependency-flag>' + warningIcon + '</span>' : "";
    const readout = item.max ?
      slotBank(id) + '<span class="leaf-read">' + readSpan(id + ".used") + '/' + item.max + '</span>' :
      '<span class="leaf-kind">' + item.sub + '</span><span class="leaf-read read-cpu">' + readSpan(id + ".cpu") + '% CPU</span>';
    const contents = '<span class="leaf-top"><i class="leaf-light" aria-hidden="true"></i><span class="leaf-label">' + item.name + '</span>' + flags + '</span>' +
      '<span class="leaf-bottom">' + readout + '</span>' + rail(id + ".cpu", "leaf-meter");
    return box(id, parent[id], contents, "leaf" + (isControl ? " control" : "") + (item.max ? "" : " secondary"), true);
  }

  function meters(id) {
    return '<div class="machine-meters" aria-hidden="true">' +
      '<span class="metric"><span>CPU</span>' + rail(id + ".cpu") + '<span>' + readSpan(id + ".cpu") + '%</span></span>' +
      '<span class="metric"><span>MEM</span>' + rail(id + ".mem") + '<span>' + readSpan(id + ".mem") + '%</span></span></div>';
  }

  function disk(id) {
    const appDisk = id === "disk";
    const name = appDisk ? "RAID 1 volume" : "VM storage";
    const description = appDisk ?
      '<small class="storage-default">2 mirrored disks</small><small class="storage-show">Project data · Workspace repo</small>' :
      '<small>Local to the review VM</small>';
    const state = appDisk ?
      '<span class="disk-usage"><span class="disk-read">84% used</span><span class="rail"><i></i></span><span class="snapshot-cue backup-show">1 local snapshot</span></span>' : "";
    const title = appDisk ? name : '<span class="storage-default">' + name + '</span><span class="storage-show">Review workspaces</span>';
    return box(id, parent[id], '<i class="layer-icon storage" aria-hidden="true"></i><span class="disk-copy"><strong>' + title +
      '</strong>' + description + '</span>' + state, "disk", true);
  }

  function rack(id) {
    const appRack = id === "app";
    const icon = '<i class="rack-symbol' + (appRack ? "" : " workstation-symbol") + '" aria-hidden="true"><i></i>' +
      (appRack ? '<i></i><i></i>' : '') + '</i>';
    const backupFlag = appRack ? '<span class="rack-status rack-status-backup backup-show">Backup needs setup</span>' : "";
    const header = button(id, "rack-header", icon + titleText(id) + '<span class="rack-status">' + equipment[id].flag + '</span>' + backupFlag) + meters(id);
    const appContents = () => (
      box("stack", "app", button("stack", "stack-title map-cap", "Container stack") + workload("api") + workload("web"), "stack") +
      box("serviceCaption", "app", "Host services", "svc-group map-cap") + workload("coding") + workload("host-review") + disk("disk")
    );
    const vmContents = () => box("vm", "workstation",
      button("vm", "vm-header", '<i class="vm-symbol" aria-hidden="true"></i>' + titleText("vm") + '<span class="vm-flag map-cap">Virtual machine</span>') +
      meters("vm") + ["review-1", "review-2", "review-3", "gate"].map(workload).join("") + disk("workspaces"), "vm"
    );
    return box(id, null, header + (appRack ? appContents() : vmContents()), "rack");
  }

  function network() {
    const routes = layout.wires.map(route => '<path class="wire ' + (route.style ?? "") + '" d="' + route.path + '"' +
      (route.tip ? ' marker-end="url(#arrow)"' : "") + '/>' +
      (route.ports ?? []).map(([x, y]) => '<circle class="port" cx="' + x + '" cy="' + y + '" r="2.5"/>').join(""));
    const svg = '<svg aria-hidden="true" class="net-lines" xmlns="http://www.w3.org/2000/svg" width="' + layout.width + '" height="' + layout.height +
      '"><defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto" viewBox="0 0 6 6"><path fill="currentColor" d="M0 0 L6 3 L0 6 Z"/></marker></defs>' +
      routes.join("") + '</svg>';
    const labels = layout.labels.map(([x, y, width, name, sub]) =>
      '<span class="placed route-label" style="left:' + x + 'px;top:' + y + 'px;width:' + width + 'px">' +
      name + (sub ? '<small>' + sub + '</small>' : "") + '</span>');
    return svg + labels.join("");
  }

  function drawMap() {
    layout = mobile.matches ? installation.phone : installation.desktop;
    world.style.width = layout.width + "px";
    world.style.height = layout.height + "px";
    world.innerHTML = box("boundary", null, '<span class="boundary-label map-cap">Installation boundary</span>', "boundary") +
      ["public", "cdn", "laptop"].map(external).join("") + rack("app") + rack("workstation") + network();
    mapPlates = all(".leaf, .disk, .external", world);
    setLayerAttributes();
    paintSelection();
  }

  function setLayerAttributes() {
    Object.entries(layers).forEach(([layer, enabled]) => {
      world.toggleAttribute("data-show-" + layer, enabled);
      $('[data-layer="' + layer + '"]').setAttribute("aria-pressed", String(enabled));
    });
  }

  function paintSelection() {
    all("[data-node]", world).forEach(node => {
      const isSelected = node.dataset.node === selected;
      node.classList.toggle("is-selected", isSelected && !node.parentElement.matches('[data-owner="' + selected + '"]'));
      node.setAttribute("aria-pressed", String(isSelected));
    });
    all("[data-owner]", world).forEach(node => node.classList.toggle("is-selected", node.dataset.owner === selected));
  }

  const title = (kicker, name, sub = "", content = "") =>
    '<header class="inspect-head"><div class="inspect-kicker">' + kicker + '</div><h2 id="inspector-title">' + name + '</h2>' +
    (sub ? '<p>' + sub + '</p>' : "") + content +
    '<button type="button" class="icon-button inspect-close" data-close aria-label="Close inspector">×</button></header>';
  const section = (name, content, classes = "") =>
    '<section class="inspect-section ' + classes + '">' + (name ? '<h3>' + name + '</h3>' : "") + content + '</section>';
  const action = (message, data) => '<button type="button" class="section-action" ' + data + '>' + message + '</button>';
  const factTable = (rows) => '<dl class="facts">' + rows.map(([term, value]) => '<div><dt>' + term + '</dt><dd>' + value + '</dd></div>').join("") + '</dl>';
  const status = (label, warning = false) => '<span class="labelled-status' + (warning ? " is-warning" : "") + '">' +
    (warning ? warningIcon : statusDot) + label + '</span>';
  const path = (id) => {
    const ids = [id];
    while (parent[ids[0]]) ids.unshift(parent[ids[0]]);
    return ids;
  };

  function warnings() {
    const active = installation.activeWarnings();
    return '<div class="section-heading"><h3>Active warnings</h3><span class="section-count">' + active.length + ' open</span></div>' +
      '<div class="alerts">' + active.map(({ title, context, target, topic: route }) =>
        '<button type="button" class="alert-row" ' + (route ? 'data-topic="' + route + '"' : 'data-open="' + target + '"') + '>' +
        warningIcon + '<span><strong>' + title + '</strong><small>' + context + '</small></span><span class="chev" aria-hidden="true">›</span></button>').join("") + '</div>';
  }

  function events() {
    const fixed = installation.repairedAt !== null;
    const time = fixed ? installation.repairedAt : 0;
    const stamp = String(Math.floor(time / 60)).padStart(2, "0") + ":" + String(time % 60).padStart(2, "0");
    const description = fixed ? "review-2 is ready. Its three slots are available again." : "review-2 is waiting for a dependency.";
    return '<div class="event"><time datetime="PT' + time + 'S">T+' + stamp + '</time><strong>' +
      (fixed ? "Dependency restored" : "Dependency check failed") + '</strong><p>' + description + '</p></div>';
  }

  function routes() {
    return installation.paths.network.map(([name, description, line]) =>
      '<div class="legend-row"><i class="legend-line ' + line + '" aria-hidden="true"></i><div><strong>' + name +
      '</strong><small>' + description + '</small></div></div>').join("");
  }

  function overview() {
    const networkSummary = layers.network ? section("Connection paths", routes(), "route-index") : "";
    const warningSummary = layers.warnings ? section("", warnings()) : "";
    return title("Overview", "Installation", "2 hosts · 1 virtual machine") + warningSummary +
      networkSummary + section("Latest event", events());
  }

  function performancePanel() {
    const rows = ["app", "workstation", "vm"].map(id => [
      '<button class="cell-link" data-open="' + id + '">' + equipment[id].name + '</button>',
      readSpan(id + ".cpu") + '% / ' + readSpan(id + ".mem") + '%'
    ]);
    return title("Layer", "Performance", "CPU, memory and runner capacity.") +
      section("CPU / memory", factTable(rows)) +
      section("Runner slots", '<strong>' + readSpan("total.used") + ' / ' + readSpan("total.max") + ' in use</strong>' +
        '<div class="slots-detail">' + slotBank("total") + '</div><p class="slot-note">' + (installation.repairedAt === null ?
          "Three of the provisioned slots are blocked on review-2." : "All provisioned slots are available for scheduling.") +
        '</p>') + section("Queue", '<p>' + readSpan("total.queue") + ' pending jobs across the runners and gate.</p>');
  }

  function topicPanel(id, explicit) {
    switch (id) {
      case "perf": return performancePanel();
      case "network":
        return title("Layer", "Network", "Public ingress, operator access and gate traffic.") +
          section("Connection paths", routes()) +
          section("Installation boundary", '<p>The CDN proxy and operator laptop sit outside the managed installation.</p>');
      case "storage":
        return title("Layer", "Storage", "Project data lives on the app host. Review workspaces stay inside the guest.") +
          section("App host", factTable([["Layout", "2 disks · RAID 1"], ["Used / free", "84% / 16%"], ["Contents", "Project data · Workspace repo"]]) +
            action("Inspect RAID 1 volume", 'data-open="disk"')) +
          section("Review VM", '<p>Review workspaces are local to the Debian guest.</p>' + action("Inspect VM storage", 'data-open="workspaces"'));
      case "backup":
        return title("Layer", "Backup", "Backup feature present", status("Not configured", true)) +
          section("Configuration", factTable([["Backup key", "Missing"], ["Off-host target", "None"], ["Manual snapshots", "1"]])) +
          section("Snapshot location", '<div class="alert-inline">The manual snapshot shares the app host’s RAID 1 volume with project data. A loss of that volume makes the snapshot unavailable too.</div>' +
            action("Locate the snapshot", 'data-open="disk"'));
      case "warnings":
        if (explicit) return title("Layer", "Warnings", "Current conditions and recovery.") +
          section("", warnings()) + section("Latest event", events());
        return overview();
      default:
        return overview();
    }
  }

  function chart(id, metric, label) {
    const key = id + "." + metric;
    return '<div class="metric-tile"><span>' + label + '</span><strong>' + readSpan(key) +
      '%</strong><canvas width="174" height="36" data-chart="' + key + '" data-max="100" aria-hidden="true"></canvas></div>';
  }

  function nodePanel(id) {
    const node = equipment[id];
    const blocked = id === "review-2" && installation.repairedAt === null;
    const health = blocked ? status("Dependency missing", true) :
      id === "disk" ? status("84% used · backup needs setup", true) :
      (id in installation.meters ? status(id === "review-2" ? "Ready · dependency restored" : "Operational") : "");
    const locationText = path(id).slice(0, -1).map(key => equipment[key].name).join(" / ");
    const parentTrail = locationText ? '<div class="inspect-path">' + locationText + '</div>' : "";
    const warning = blocked ? section("Dependency",
      '<div class="repair-row"><div class="alert-inline">Three slots are blocked until the simulated dependency is restored.</div>' +
      action("Simulate repair", "data-repair") + '</div>') : "";
    const metrics = id in installation.meters ?
      section("Live telemetry", '<div class="metrics-grid">' + chart(id, "cpu", "CPU") + chart(id, "mem", "Memory") +
        '</div><div class="sample-key">Last 30 samples · 0–100%</div>') : "";
    const queue = Object.hasOwn(installation.meters[id] ?? {}, "queue") ?
      factTable([["Pending jobs", readSpan(id + ".queue")]]) : "";
    const slots = node.max ?
      section("Runner capacity", '<strong>' + readSpan(id + ".used") + ' / ' + node.max + ' slots in use</strong>' + slotBank(id) +
        (blocked ? '<p class="slot-note">All three slots are blocked.</p>' : '<p class="slot-note">Filled bays are in use.</p>') + queue, "slots-detail") :
      (queue ? section("Queue", queue) : "");
    const facts = node.facts ? section("Configuration", factTable(node.facts)) : "";
    const children = node.children ? section("Inside " + node.name,
      '<div class="child-list">' + node.children.map(child => '<button data-open="' + child + '" class="cell-link">' +
        equipment[child].name + ' <span aria-hidden="true">›</span></button>').join("") + '</div>') : "";
    const ownEvent = id === "review-2" && !blocked ? section("Latest event", events()) : "";
    return title(node.kind, node.name, node.description, parentTrail + health) + warning + metrics + slots + facts + children + ownEvent;
  }

  function renderInspector({ preserveScroll = false } = {}) {
    const scroll = panel.scrollTop;
    inspectContent.innerHTML = selected ? nodePanel(selected) : topicPanel(topic, sheet);
    panel.classList.toggle("open", sheet);
    const close = $("[data-close]", panel);
    close.hidden = !selected && !sheet && topic === "warnings";
    refreshBindings();
    paintValues();
    panel.scrollTop = preserveScroll ? scroll : 0;
  }

  function refreshBindings() {
    bindings = {
      readings: all("[data-read]"),
      banks: all("[data-slots]").map(element => {
        const id = element.dataset.slots;
        const parts = installation.slots(id);
        if (element.children.length !== parts.length) {
          element.replaceChildren(...parts.map(() => document.createElement("i")));
        }
        return [id, ...element.children];
      }),
      bars: all("[data-bar]"),
      charts: all("[data-chart]").map(element => [element, element.getContext("2d")]),
      dependency: $('[data-node="review-2"]', world),
      flags: all("[data-dependency-flag]", world)
    };
  }

  function paintChart(canvas, context, shade, rule) {
    if (!context) return;
    const { width, height } = canvas;
    const values = installation.history[canvas.dataset.chart] ?? [];
    const max = +canvas.dataset.max;
    const points = values.map((value, i) => [1 + (i * (width - 2) / Math.max(1, values.length - 1)), height - 2 - (value / max) * (height - 4)]);
    context.clearRect(0, 0, width, height);
    context.fillStyle = rule;
    context.fillRect(0, height - 1, width, 1);
    context.lineWidth = height > 20 ? 2.5 : 1.6;
    context.strokeStyle = shade;
    context.beginPath();
    points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
    context.stroke();
    if (points.length) {
      const [x, y] = points.at(-1);
      context.fillStyle = shade;
      context.fillRect(x - 1.4, y - 1.4, 2.8, 2.8);
    }
  }

  function paintValues() {
    const css = getComputedStyle(document.documentElement);
    const rule = css.getPropertyValue("--studio-line");
    const shade = css.getPropertyValue("--studio-teal-mid");
    bindings.readings.forEach(element => {
      const next = String(installation.read(element.dataset.read));
      if (element.textContent !== next) element.textContent = next;
    });
    bindings.banks.forEach(([id, ...cells]) => {
      installation.slots(id).forEach((state, i) => {
        if (cells[i].className !== state) cells[i].className = state;
      });
    });
    bindings.bars.forEach(bar => {
      bar.style.transform = "scaleX(" + (installation.read(bar.dataset.bar) / 100) + ")";
    });
    bindings.charts.forEach(([canvas, context]) => paintChart(canvas, context, shade, rule));
    const blocked = installation.repairedAt === null;
    bindings.dependency.classList.toggle("degraded", blocked);
    bindings.flags.forEach(flag => { flag.hidden = !blocked; });
  }

  function repairFeedback() {
    const restore = panel.contains(document.activeElement) && document.activeElement.matches("[data-repair]");
    renderInspector({ preserveScroll: true });
    if (restore) panel.focus({ preventScroll: true });
    announce("review-2 dependency restored. Three runner slots are available again.");
  }

  function runSample() {
    if (paused) return;
    const repaired = installation.sample();
    if (repaired) repairFeedback();
    else paintValues();
    const tick = $(".sample-tick");
    tick.classList.remove("ticked");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => tick.classList.add("ticked"));
    });
  }

  function overviewScale(fullHeight = false) {
    const availableHeight = fullHeight ? workspace.clientHeight - $(".mapbar").offsetHeight - $(".mapfoot").offsetHeight : viewport.clientHeight;
    const margin = mobile.matches ? 10 : 30;
    return Math.max(.15, Math.min((viewport.clientWidth - margin) / layout.width, (availableHeight - margin) / layout.height, 1.29));
  }

  function constrain(state) {
    const keepX = Math.min(72, viewport.clientWidth * .25);
    const keepY = Math.min(72, viewport.clientHeight * .25);
    return {
      scale: state.scale,
      x: clamp(state.x, keepX - layout.width * state.scale, viewport.clientWidth - keepX),
      y: clamp(state.y, keepY - layout.height * state.scale, viewport.clientHeight - keepY)
    };
  }

  function cullPartialLabels() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    for (const plate of mapPlates) {
      const id = plate.dataset.node;
      const [x, y, w, h] = layout.boxes[id];
      const left = x * camera.scale + camera.x;
      const top = y * camera.scale + camera.y;
      const clipped = left < 0 || top < 0 || left + w * camera.scale > width || top + h * camera.scale > height;
      plate.toggleAttribute("data-edge-cut", location.level === "workload" && id !== location.id && clipped);
    }
  }

  function drawCamera(state) {
    Object.assign(camera, state);
    world.style.transform = 'translate(' + camera.x + 'px,' + camera.y + 'px) scale(' + camera.scale + ')';
    const relative = camera.scale / overviewScale(true);
    const ratio = Math.round(relative * 100) + "%";
    if ($("#zoom-readout").value !== ratio) $("#zoom-readout").value = ratio;
    $("#zoom-out").disabled = camera.scale <= limits()[0] + .001;
    $("#zoom-in").disabled = camera.scale >= limits()[1] - .001;
    cullPartialLabels();
  }

  function stopCamera() {
    cancelAnimationFrame(cameraAnimation);
    wheelDestination = null;
  }

  function moveCamera(target, animated = false, anchor = null) {
    stopCamera();
    const end = constrain(target);
    if (!animated || reduced.matches) {
      drawCamera(end);
      if (anchor) locate(anchor);
      return;
    }
    if (anchor) wheelDestination = { anchor, scale: end.scale };
    const from = { ...camera };
    const started = performance.now();
    const duration = anchor ? 135 : 300;
    function frame(now) {
      const progress = Math.min((now - started) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      drawCamera({
        x: from.x + (end.x - from.x) * eased,
        y: from.y + (end.y - from.y) * eased,
        scale: from.scale + (end.scale - from.scale) * eased
      });
      if (anchor) locate(anchor);
      if (progress < 1) cameraAnimation = requestAnimationFrame(frame);
      else wheelDestination = null;
    }
    cameraAnimation = requestAnimationFrame(frame);
  }

  function limits() {
    return [Math.min(overviewScale(true) * .71, overviewScale()), Math.max(overviewScale(true) * 3.6, 1.75)];
  }

  function levelFor(id) {
    return ["app", "workstation", "vm", "stack"].includes(id) ? "machine" : "workload";
  }

  function setLocation(level, id = null) {
    if (location.level === level && location.id === id) return;
    location = { level, id };
    world.dataset.level = level;
    if (id) world.dataset.focus = id;
    else delete world.dataset.focus;
    world.toggleAttribute("data-zoomed-workload", Boolean(id && level === "workload" && levelFor(id) === "workload"));
    cullPartialLabels();
    renderBreadcrumbs();
  }

  function renderBreadcrumbs() {
    const ids = location.id ? path(location.id) : [];
    const crumbs = ['<button type="button" data-frame="installation">Installation</button>'];
    ids.forEach((id, i) => {
      const last = i === ids.length - 1;
      crumbs.push(last ? '<span aria-current="location">' + equipment[id].name + '</span>' :
        '<button type="button" data-frame="' + id + '">' + equipment[id].name + '</button>');
    });
    if (!ids.length) crumbs.push('<span aria-current="location">Overview</span>');
    $("#breadcrumbs").innerHTML = crumbs.join('<span class="trail-divider" aria-hidden="true">/</span>');
  }

  function fitMap(animated = true) {
    const scale = overviewScale();
    setLocation("overview");
    moveCamera({
      scale,
      x: (viewport.clientWidth - layout.width * scale) / 2,
      y: (viewport.clientHeight - layout.height * scale) / 2
    }, animated);
  }

  function frameNode(id, animated = true) {
    const [x, y, width, height] = layout.boxes[id];
    const level = levelFor(id);
    const base = overviewScale(true);
    const framed = Math.min((viewport.clientWidth - 30) / width, (viewport.clientHeight - 28) / height);
    const scale = level === "machine" ?
      clamp(framed, base * (mobile.matches ? 1.16 : 1.24), base * 1.72) :
      Math.min(base * (mobile.matches ? 2.05 : 2.86), (viewport.clientWidth - 42) / width, (viewport.clientHeight - 18) / height);
    setLocation(level, id);
    moveCamera({
      scale,
      x: viewport.clientWidth / 2 - (x + width / 2) * scale,
      y: viewport.clientHeight / 2 - (y + height / 2) * scale
    }, animated);
  }

  function pointAt(point) {
    return { x: (point.x - camera.x) / camera.scale, y: (point.y - camera.y) / camera.scale };
  }

  function locate(point) {
    const ratio = camera.scale / overviewScale(true);
    const level = ratio < 1.16 ? "overview" : ratio < 1.83 ? "machine" : "workload";
    if (level === "overview") return setLocation(level);
    const { x, y } = pointAt(point);
    const inside = (id) => {
      const [left, top, w, h] = layout.boxes[id];
      return x >= left && y >= top && x <= left + w && y <= top + h;
    };
    if (level === "workload") {
      const id = Object.keys(equipment).filter(key => levelFor(key) === "workload").find(inside);
      if (id) return setLocation(level, id);
    }
    const machine = ["vm", "stack", "app", "workstation"].find(inside);
    if (machine) setLocation(level, machine);
    else if (location.id && level !== location.level) setLocation(level, path(location.id)[0]);
    else if (!location.id) {
      const [appX, appY] = layout.boxes.app;
      const [pcX, pcY] = layout.boxes.workstation;
      setLocation(level, Math.hypot(appX - x, appY - y) <= Math.hypot(pcX - x, pcY - y) ? "app" : "workstation");
    }
  }

  function centerPoint() {
    return { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 };
  }

  function zoom(factor, point = centerPoint(), animated = true) {
    const [min, max] = limits();
    const sameAnchor = wheelDestination && Math.hypot(point.x - wheelDestination.anchor.x, point.y - wheelDestination.anchor.y) < 16;
    const currentScale = sameAnchor ? wheelDestination.scale : camera.scale;
    const scale = clamp(currentScale * factor, min, max);
    const origin = pointAt(point);
    moveCamera({ scale, x: point.x - origin.x * scale, y: point.y - origin.y * scale }, animated, point);
  }

  function openNode(id, source) {
    if (!equipment[id]) return;
    if (!panel.contains(source)) returnFocus = source;
    selected = id;
    sheet = true;
    renderInspector();
    paintSelection();
    frameNode(id);
    layoutPosition = id;
    lastViewport = { w: viewport.clientWidth, h: viewport.clientHeight };
    panel.focus({ preventScroll: true });
  }

  function returnToMap({ fit = false, restore = true } = {}) {
    const hadSheet = sheet;
    const position = layoutPosition;
    selected = null;
    sheet = false;
    topic = "warnings";
    renderInspector();
    paintSelection();
    if (fit) {
      layoutPosition = null;
      fitMap();
    } else if (mobile.matches && hadSheet) {
      if (position) frameNode(position);
      else fitMap();
    }
    lastViewport = { w: viewport.clientWidth, h: viewport.clientHeight };
    if (restore && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    else if (restore) viewport.focus({ preventScroll: true });
  }

  function showTopic(id, source) {
    if (!panel.contains(source)) returnFocus = source;
    selected = null;
    sheet = true;
    topic = id;
    renderInspector();
    paintSelection();
    if (mobile.matches) {
      layoutPosition = null;
      fitMap();
    }
    lastViewport = { w: viewport.clientWidth, h: viewport.clientHeight };
    panel.focus({ preventScroll: true });
  }

  function detailedTopic() {
    const toggled = ["perf", "storage", "backup", "network", "warnings"].find(key => layers[key]);
    return toggled ?? "overview";
  }

  function setLayer(id) {
    layers[id] = !layers[id];
    setLayerAttributes();
    topic = layers[id] ? id : (layers.warnings ? "warnings" : detailedTopic());
    if (!selected) renderInspector();
    announce(topicLabels[id] + (layers[id] ? " layer on" : " layer off"));
  }

  function eventPoint(event) {
    const rect = viewport.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function startPointer(event) {
    if (event.button !== 0 && event.button !== 1) return;
    stopCamera();
    const point = eventPoint(event);
    listeners.set(event.pointerId, { ...point, initialX: point.x, initialY: point.y });
    if (listeners.size === 1) pointerDragged = false;
    else {
      pointerDragged = true;
      viewport.classList.add("dragging");
      listeners.forEach((_, id) => viewport.setPointerCapture(id));
    }
  }

  function dragPointer(event) {
    const previous = listeners.get(event.pointerId);
    if (!previous) return;
    const point = eventPoint(event);
    const rest = [...listeners.entries()].find(([id]) => id !== event.pointerId)?.[1];
    listeners.set(event.pointerId, { ...previous, ...point });
    if (rest) {
      const oldCenter = { x: (previous.x + rest.x) / 2, y: (previous.y + rest.y) / 2 };
      const newCenter = { x: (point.x + rest.x) / 2, y: (point.y + rest.y) / 2 };
      const previousDistance = Math.hypot(previous.x - rest.x, previous.y - rest.y);
      const newDistance = Math.hypot(point.x - rest.x, point.y - rest.y);
      const scale = clamp(camera.scale * newDistance / Math.max(1, previousDistance), ...limits());
      const origin = pointAt(oldCenter);
      moveCamera({ scale, x: newCenter.x - origin.x * scale, y: newCenter.y - origin.y * scale });
      layoutPosition = null;
      locate(newCenter);
    } else if (pointerDragged || Math.hypot(point.x - previous.initialX, point.y - previous.initialY) > 5) {
      if (!pointerDragged) {
        pointerDragged = true;
        viewport.setPointerCapture(event.pointerId);
        viewport.classList.add("dragging");
      }
      moveCamera({ ...camera, x: camera.x + point.x - previous.x, y: camera.y + point.y - previous.y });
      layoutPosition = null;
      locate(centerPoint());
    }
  }

  function endPointer(event) {
    if (!listeners.delete(event.pointerId)) return;
    if (listeners.size === 0) {
      if (pointerDragged) ignoreClickUntil = performance.now() + 130;
      viewport.classList.remove("dragging");
    }
  }

  function handleWheel(event) {
    event.preventDefault();
    layoutPosition = null;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1;
    if (!event.ctrlKey && (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.1)) {
      const horizontal = event.deltaX || event.deltaY;
      moveCamera({ ...camera, x: camera.x - horizontal * unit, y: camera.y - (event.shiftKey ? 0 : event.deltaY * unit) });
      locate(centerPoint());
    } else {
      const speed = event.ctrlKey ? .012 : .0025;
      const coarse = !event.ctrlKey && (event.deltaMode !== 0 || Math.abs(event.deltaY) >= 48);
      zoom(Math.exp(clamp(-event.deltaY * unit * speed, -.42, .42)), eventPoint(event), coarse);
    }
  }

  function mapKeys(event) {
    const directions = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    if (directions[event.key]) {
      const [x, y] = directions[event.key];
      moveCamera({ ...camera, x: camera.x + x * 38, y: camera.y + y * 38 });
      locate(centerPoint());
    } else if (event.key === "+" || event.key === "=") zoom(1.24);
    else if (event.key === "-" || event.key === "_") zoom(1 / 1.24);
    else if (event.key === "0") returnToMap({ fit: true, restore: false });
    else if (event.key.toLowerCase() === "f" && (selected || location.id)) {
      frameNode(selected || location.id);
    } else return;
    layoutPosition = null;
    event.preventDefault();
  }

  function panelKeys(event) {
    const scroll = {
      ArrowUp: -32, ArrowDown: 32, PageUp: -panel.clientHeight, PageDown: panel.clientHeight,
      Home: -panel.scrollHeight, End: panel.scrollHeight
    }[event.key];
    if (scroll === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    panel.scrollBy(0, scroll);
  }

  function onResize() {
    if (!layout || viewport.clientWidth === 0 || viewport.clientHeight === 0) return;
    const next = { w: viewport.clientWidth, h: viewport.clientHeight };
    if (lastViewport?.w === next.w && lastViewport?.h === next.h) return;
    const previous = lastViewport;
    lastViewport = next;
    if (layoutPosition) frameNode(layoutPosition, false);
    else if (location.level === "overview" || !previous) fitMap(false);
    else moveCamera({ ...camera, x: camera.x + (next.w - previous.w) / 2, y: camera.y + (next.h - previous.h) / 2 });
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (world.contains(target) && performance.now() < ignoreClickUntil && event.detail !== 0) return;
    const { open, frame, layer, topic: layerTopic } = target.dataset;
    if (open) openNode(open, target);
    else if (frame === "installation" || target.id === "fit") returnToMap({ fit: true, restore: false });
    else if (frame) openNode(frame, target);
    else if (layer) setLayer(layer);
    else if (layerTopic) {
      if (!layers[layerTopic]) setLayer(layerTopic);
      showTopic(layerTopic, target);
    }
    else if (target.id === "open-warnings") {
      if (!layers.warnings) setLayer("warnings");
      showTopic("warnings", target);
    }
    else if (target.id === "layer-info") showTopic(topic === "overview" ? detailedTopic() : topic, target);
    else if (target.id === "theme") {
      overrideTheme = true;
      setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    } else if (target.id === "pause") {
      paused = !paused;
      $("#pause i").className = "icon " + (paused ? "play" : "pause");
      $("#pause").setAttribute("aria-label", paused ? "Resume simulation" : "Pause simulation");
      $("#pause").title = paused ? "Resume simulation" : "Pause simulation";
      $("#live-state").classList.toggle("is-paused", paused);
      $("#live-label").textContent = paused ? "Simulation paused" : "Live simulation";
      $("#sample-text").textContent = paused ? "Paused" : "1 s sampling";
      $("#sample-status").setAttribute("aria-label", paused ? "Sampling paused" : "Sampling every second");
    } else if (target.id === "zoom-in" || target.id === "zoom-out") {
      layoutPosition = null;
      zoom(target.id === "zoom-in" ? 1.24 : 1 / 1.24);
    } else if (target.hasAttribute("data-repair")) {
      if (installation.fixDependency()) repairFeedback();
    } else if (target.hasAttribute("data-close")) returnToMap();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && (sheet || selected || location.level !== "overview")) {
      event.preventDefault();
      returnToMap({ fit: true });
    }
  });
  viewport.addEventListener("keydown", mapKeys);
  viewport.addEventListener("focusin", (event) => {
    const node = event.target;
    if (!node.matches("[data-node]:focus-visible")) return;
    const outer = viewport.getBoundingClientRect();
    const inner = node.getBoundingClientRect();
    const outside = inner.left < outer.left || inner.top < outer.top || inner.right > outer.right || inner.bottom > outer.bottom;
    if (outside) {
      moveCamera({
        ...camera,
        x: camera.x + (outer.left + outer.right - inner.left - inner.right) / 2,
        y: camera.y + (outer.top + outer.bottom - inner.top - inner.bottom) / 2
      });
      locate(centerPoint());
    }
  });
  panel.addEventListener("keydown", panelKeys);
  viewport.addEventListener("wheel", handleWheel, { passive: false });
  viewport.addEventListener("pointerdown", startPointer);
  viewport.addEventListener("pointermove", dragPointer);
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => viewport.addEventListener(type, endPointer));
  viewport.addEventListener("pointerleave", (event) => {
    if (!viewport.hasPointerCapture(event.pointerId)) endPointer(event);
  });
  viewport.addEventListener("dblclick", (event) => {
    if (event.target.closest("button")) return;
    zoom(1.32, eventPoint(event));
  });
  mobile.addEventListener("change", () => {
    drawMap();
    refreshBindings();
    paintValues();
    lastViewport = null;
    onResize();
  });
  prefersDark.addEventListener("change", () => {
    if (!overrideTheme) setTheme(prefersDark.matches ? "dark" : "light");
  });

  setTheme(prefersDark.matches ? "dark" : "light");
  drawMap();
  renderInspector();
  onResize();
  new ResizeObserver(onResize).observe(viewport);
  setInterval(runSample, 1000);
})();

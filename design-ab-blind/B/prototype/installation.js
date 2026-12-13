"use strict";

const installation = (() => {
  const equipment = {
    public: { name: "Public traffic", kind: "External origin", sub: "Internet", description: "Public requests enter through the CDN proxy.", facts: [["Route", "CDN proxy → App host"]] },
    cdn: { name: "CDN proxy", kind: "External proxy", sub: "Public ingress", description: "Receives incoming public traffic and forwards it to the app host.", facts: [["Upstream", "Public traffic"], ["Downstream", "App host"]] },
    laptop: { name: "Operator laptop", kind: "External machine", sub: "Operator access", description: "The operator reaches the workstation over the private overlay network.", facts: [["Path", "Private overlay"], ["Peer", "Workstation"]] },
    app: { name: "App host", kind: "Physical machine", sub: "Rented server · 12 cores", flag: "4 workloads", description: "Runs the Studio container stack and two runner services directly on the rented server.", facts: [["Compute", "12 cores"], ["Storage", "2 disks · RAID 1"], ["Disk used", "84%"]], children: ["stack", "coding", "host-review", "disk"] },
    stack: { name: "Container stack", kind: "Container group", description: "The application containers share the app host. Both runner services run directly on the host.", children: ["api", "web"] },
    api: { name: "Studio API", kind: "Container", sub: "Control plane", description: "Serves the Agent Studio API and coordinates the installation.", facts: [["Group", "Container stack"], ["Machine", "App host"]] },
    web: { name: "Web app", kind: "Container", sub: "Operator UI", description: "Serves the operator web application on the app host.", facts: [["Group", "Container stack"], ["Machine", "App host"]] },
    coding: { name: "Coding runner", kind: "Host service", max: 10, description: "Executes coding jobs directly on the app host.", facts: [["Machine", "App host"], ["Execution", "Host service"]] },
    "host-review": { name: "Review runner", kind: "Host service", max: 5, description: "Executes review jobs directly on the app host.", facts: [["Machine", "App host"], ["Execution", "Host service"]] },
    disk: { name: "RAID 1 volume", kind: "Host storage", description: "The app host keeps project data, the workspace repository, and its manual snapshot on the same mirrored volume.", facts: [["Volume", "2 mirrored disks"], ["Used", "84%"], ["Free", "16%"], ["Backup key", "Missing"], ["Off-host target", "None"], ["Manual snapshots", "1 · same volume"]] },
    workstation: { name: "Workstation", kind: "Physical machine", sub: "Windows · Hyper-V", flag: "1 virtual machine", description: "The Windows workstation uses Hyper-V to host the Debian review VM.", facts: [["Platform", "Windows"], ["Hypervisor", "Hyper-V"], ["Operator access", "Private overlay"]], children: ["vm"] },
    vm: { name: "Review VM", kind: "Virtual machine", sub: "Debian · 12 vCPU · 50 GB", description: "Runs three review containers and the gate host. The gate reaches the app host over a reverse tunnel.", facts: [["Guest", "Debian"], ["Compute", "12 vCPU"], ["Memory allocation", "50 GB"]], children: ["review-1", "review-2", "review-3", "gate", "workspaces"] },
    "review-1": { name: "review-1", kind: "Container", max: 3, description: "Executes review jobs in the Debian review VM.", facts: [["Guest", "Review VM"], ["Machine", "Workstation"]] },
    "review-2": { name: "review-2", kind: "Container", max: 3, description: "Executes review jobs in the Debian review VM.", facts: [["Guest", "Review VM"], ["Machine", "Workstation"]] },
    "review-3": { name: "review-3", kind: "Container", max: 2, description: "Executes review jobs in the Debian review VM.", facts: [["Guest", "Review VM"], ["Machine", "Workstation"]] },
    gate: { name: "Gate host", kind: "Container", sub: "Verification suites", description: "Runs verification suites and connects back to the app host through the review VM’s reverse tunnel.", facts: [["Guest", "Review VM"], ["Path", "Reverse tunnel → App host"]] },
    workspaces: { name: "Review workspaces", kind: "VM storage", description: "Review jobs use workspaces stored inside the Debian review VM.", facts: [["Scope", "Review VM"], ["Workloads", "Review containers"]] }
  };

  const parent = {
    stack: "app", api: "stack", web: "stack", coding: "app", "host-review": "app", disk: "app",
    vm: "workstation", "review-1": "vm", "review-2": "vm", "review-3": "vm", gate: "vm", workspaces: "vm"
  };

  const desktop = {
    width: 1050, height: 566,
    boxes: {
      boundary: [25, 131, 1000, 417],
      public: [59, 24, 143, 52], cdn: [247, 24, 162, 52], laptop: [746, 24, 237, 52],
      app: [56, 161, 391, 362], stack: [73, 230, 357, 88], api: [82, 260, 165, 48], web: [256, 260, 165, 48],
      serviceCaption: [73, 331, 355, 20], coding: [73, 355, 173, 60], "host-review": [256, 355, 174, 60], disk: [73, 431, 357, 68],
      workstation: [581, 161, 413, 362], vm: [598, 230, 379, 269],
      "review-1": [608, 288, 174, 59], "review-2": [792, 288, 175, 59], "review-3": [608, 356, 174, 59], gate: [792, 356, 175, 59],
      workspaces: [608, 431, 359, 57]
    },
    wires: [
      { path: "M202 50 H247", tip: true },
      { path: "M329 76 V113 H224 V161", tip: true, ports: [[329, 76]] },
      { path: "M864 76 V110 H850 V161", style: "overlay", tip: true, ports: [[864, 76]] },
      { path: "M598 270 H447", style: "tunnel", tip: true, ports: [[598, 270]] }
    ],
    labels: [
      [224, 88, 97, "Public ingress"], [874, 101, 125, "Private overlay"],
      [457, 221, 123, "Reverse tunnel", "Gate → app host"]
    ]
  };

  const phone = {
    width: 376, height: 572,
    boxes: {
      boundary: [8, 74, 358, 493],
      public: [15, 6, 102, 47], cdn: [134, 6, 91, 47], laptop: [236, 6, 124, 47],
      app: [18, 96, 326, 209], stack: [25, 143, 312, 64], api: [32, 158, 146, 47], web: [183, 158, 147, 47],
      serviceCaption: [25, 210, 300, 20], coding: [25, 213, 153, 47], "host-review": [183, 213, 154, 47], disk: [25, 265, 312, 35],
      workstation: [18, 328, 326, 228], vm: [25, 375, 312, 172],
      "review-1": [32, 416, 146, 47], "review-2": [183, 416, 147, 47], "review-3": [32, 466, 146, 47], gate: [183, 466, 147, 47],
      workspaces: [32, 517, 298, 25]
    },
    wires: [
      { path: "M117 29 H134", tip: true },
      { path: "M181 53 V62 H209 V96", tip: true, ports: [[181, 53]] },
      { path: "M300 53 V60 H356 V353 H344", style: "overlay", tip: true, ports: [[300, 53]] },
      { path: "M337 396 H341 V316 H231 V305", style: "tunnel", tip: true, ports: [[337, 396]] }
    ],
    labels: [[115, 77, 91, "Public ingress"], [254, 64, 96, "Private overlay"], [236, 306, 104, "Reverse tunnel"]]
  };

  const paths = {
    network: [
      ["Public ingress", "Public traffic → CDN proxy → App host", ""],
      ["Private overlay", "Operator laptop ↔ Workstation", "dotted"],
      ["Reverse tunnel", "Review VM → App host, for the gate", "dashed"]
    ]
  };

  const meters = {
    app: { cpu: 47, mem: 64 },
    workstation: { cpu: 37, mem: 67 },
    vm: { cpu: 51, mem: 72 },
    api: { cpu: 19, mem: 28 },
    web: { cpu: 8, mem: 14 },
    coding: { cpu: 76, mem: 62, used: 7, queue: 3 },
    "host-review": { cpu: 42, mem: 55, used: 3, queue: 1 },
    "review-1": { cpu: 58, mem: 60, used: 2, queue: 1 },
    "review-2": { cpu: 4, mem: 22, used: 0, queue: 0 },
    "review-3": { cpu: 43, mem: 48, used: 1, queue: 1 },
    gate: { cpu: 32, mem: 42, queue: 0 }
  };
  const capacity = Object.keys(meters).filter(id => equipment[id].max);
  const history = {};
  const alertList = [
    { target: "disk", icon: "!", title: "Disk at 84%", context: "App host · RAID 1 volume", detail: "The mirrored volume has 16% capacity free." },
    { target: "disk", icon: "!", title: "Backup needs setup", context: "App host · No key or off-host target", detail: "The only snapshot is stored on the same RAID 1 volume.", topic: "backup" },
    { target: "review-2", icon: "!", title: "Dependency missing", context: "review-2 · 3 slots blocked", detail: "The simulated container stays unavailable until its dependency is restored." }
  ];
  const slotChanges = [1, 1, -1, 1, -1, -1, 1, -1];
  const queueChanges = [1, -1, 1, 1, -1, -1, -1, 1];
  let tick = 0;
  let repairedAt = null;

  const ages = Math.PI / 7;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const sum = (keys, key) => keys.reduce((total, id) => total + (meters[id][key] ?? 0), 0);

  function activeWarnings() {
    return repairedAt === null ? alertList : alertList.slice(0, 2);
  }

  function read(key) {
    const [id, metric] = key.split(".");
    if (id === "total") {
      if (metric === "max") return capacity.reduce((total, runner) => total + equipment[runner].max, 0);
      if (metric === "warnings") return activeWarnings().length;
      return sum(Object.keys(meters), metric);
    }
    if (metric === "blocked") return id === "review-2" && repairedAt === null ? equipment[id].max : 0;
    return meters[id]?.[metric] ?? equipment[id]?.[metric] ?? 0;
  }

  function record() {
    const ids = ["total", ...Object.keys(meters)];
    for (const id of ids) {
      for (const metric of (id === "total" ? ["queue"] : ["cpu", "mem"])) {
        const key = id + "." + metric;
        const values = history[key] ??= [];
        values.push(read(key));
        if (values.length > 30) values.shift();
      }
    }
  }

  function fixDependency(addToHistory = true) {
    if (repairedAt !== null) return false;
    repairedAt = tick;
    meters["review-2"].cpu = 38;
    meters["review-2"].mem = 39;
    if (addToHistory) record();
    return true;
  }

  function changeOne(metric, change, canRun, offset) {
    const candidates = metric === "queue" ? [...capacity, "gate"] : capacity;
    for (let i = 0; i < candidates.length; i++) {
      const id = candidates[(tick + offset + i) % candidates.length];
      if (!canRun(id)) continue;
      const max = metric === "queue" ? 6 : equipment[id].max;
      const next = clamp(meters[id][metric] + change, 0, max);
      if (next === meters[id][metric]) continue;
      meters[id][metric] = next;
      break;
    }
  }

  function sample() {
    tick++;
    let repaired = false;
    if (tick === 45) repaired = fixDependency(false);
    const canRun = id => id !== "review-2" || repairedAt !== null;
    Object.entries(meters).forEach(([id, value], index) => {
      const running = canRun(id);
      value.cpu = clamp(value.cpu + Math.round(Math.sin((tick + index * 2) * ages) * (running ? 5 : 1)), running ? 4 : 2, running ? 94 : 8);
      value.mem = clamp(value.mem + Math.round(Math.cos((tick + index * 2.5) * ages) * 2), 10, 91);
    });
    changeOne("used", slotChanges[(tick - 1) % slotChanges.length], canRun, 0);
    changeOne("queue", queueChanges[(tick - 1) % queueChanges.length], canRun, 2);
    record();
    return repaired;
  }

  function slots(id) {
    if (id === "total") return capacity.flatMap(slots);
    const filled = read(id + ".used");
    const blocked = read(id + ".blocked");
    return Array.from({ length: equipment[id].max }, (_, i) =>
      blocked ? "blocked" : i < filled ? "occupied" : "empty");
  }

  // A repeatable lead-in makes the first chart legible on page load.
  for (let i = 0; i < 29; i++) {
    sample();
  }
  tick = 0;
  Object.assign(meters.coding, { used: 7, queue: 3 });
  Object.assign(meters["host-review"], { used: 3, queue: 1 });
  Object.assign(meters["review-1"], { used: 2, queue: 1 });
  Object.assign(meters["review-3"], { used: 1, queue: 1 });
  meters.gate.queue = 0;
  record();

  return {
    equipment, parent, desktop, phone, paths, meters, history, activeWarnings, read, sample, slots, fixDependency, clamp,
    get tick() { return tick; }, get repairedAt() { return repairedAt; }
  };
})();

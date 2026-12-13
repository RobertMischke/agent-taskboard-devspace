const paths = {
  logo: "M3 9 12 4l9 5-9 5z M3 13l9 5 9-5 M3 17l9 5 9-5",
  layers: "M3 7l9-5 9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5",
  board: "M3 4h18v16H3z M9 4v16 M15 4v16",
  file: "M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 15h6",
  activity: "M2 12h5l3-8 4 16 3-8h5",
  users:
    "M15 19v-2c0-4-11-4-11 0v2 M13 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M16 5c4 0 4 6 0 6 M17 14q4 0 4 5",
  bell: "M4 17h16l-2-3V9a6 6 0 0 0-12 0v5z M10 20h4",
  shapes:
    "M3 4h7v7H3z M14 11l4-7 4 7z M11 18a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M15 15h6v6h-6z",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M15 15l6 6",
  down: "m7 10 5 5 5-5",
  right: "m9 6 6 6-6 6",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  external: "M7 17 18 6 M8 6h10v10",
  panel: "M3 4h18v16H3z M15 4v16",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
  menu: "M3 6h18 M3 12h18 M3 18h18",
  machine: "M3 4h18v7H3z M3 13h18v7H3z M6 7h1m-1 9h1",
  terminal: "M3 4h18v16H3z M6 8l4 4-4 4 M12 16h5",
  check: "m4 12 5 5L20 6",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2",
  branch:
    "M6 5v14 M6 16q11-1 11-10 M8 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M19 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  more: "M5 11v2m7-2v2m7-2v2",
  x: "M5 5l14 14M19 5 5 19",
  filter: "M3 6h18M6 12h12M9 18h6",
  flow: "M3 6h5l8 12h5 M3 18h5l8-12h5",
  cards: "M3 4h7v16H3zM14 4h7v16h-7z",
  compact: "M4 5h16M4 10h16M4 15h16M4 20h16",
  plus: "M12 4v16M4 12h16",
  sort: "M8 4v16m-4-4 4 4 4-4M15 5h6m-6 5h4m-4 5h2",
  shield: "M12 2 4 5v6q0 7 8 11 8-4 8-11V5z M8 11l3 3 5-6",
  code: "m8 6-6 6 6 6m8-12 6 6-6 6",
  star: "M12 2v20M2 12h20M5 5l14 14M19 5 5 19",
  gem: "M12 2q1 9 10 10-9 1-10 10Q11 13 2 12q9-1 10-10z",
  box: "M3 7 12 2l9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",
  key: "M13 8a5 5 0 1 1 3 5l-8 8H4v-4l8-8",
  command:
    "M8 8h8v8H8z M8 8H5a3 3 0 1 1 3-3z M16 8V5a3 3 0 1 1 3 3z M16 16h3a3 3 0 1 1-3 3z M8 16v3a3 3 0 1 1-3-3z",
  help: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9 8q3-4 6 0 1 3-3 5v1m0 3v.2",
  folder: "M3 6h6l2 2h10v12H3z",
  flag: "M5 21V4q4-2 8 0t7 0v9q-3 2-7 0t-8 0",
  scope: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  minus: "M5 12h14",
  pause: "M8 4v16M16 4v16",
  play: "m6 3 14 9-14 9z",
  alert: "m12 3 10 17H2z M12 9v5m0 2v1",
  user: "M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M4 20v-2c0-6 16-6 16 0v2",
  list: "M8 6h13M8 12h13M8 18h13M3 6h1m-1 6h1m-1 6h1",
  book: "M3 4h6q3 0 3 2 0-2 3-2h6v15h-6q-3 0-3 2 0-2-3-2H3z M12 6v15",
};
const esc = (t) =>
  String(t ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const icon = (n) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n] || paths.box}"/></svg>`;
const act = (a, v = "") => `data-act="${a}" data-v="${esc(v)}"`;
const btn = (label, a, v = "", i = "", cls = "", extra = "") =>
  `<button class="btn ${cls}" ${act(a, v)} ${extra}>${i ? icon(i) : ""}${label}</button>`;
const ib = (label, a, i, v = "", cls = "") =>
  `<button class="iconbtn ${cls}" aria-label="${esc(label)}" title="${esc(label)}" ${act(a, v)}>${icon(i)}</button>`;
const dot = (t) => `<i aria-hidden="true" class="dot tone-${t}"></i>`;
const cli = (n) =>
  `<span class="cli cli-${n}">${icon({ Codex: "code", Claude: "star", Gemini: "gem" }[n])}${n}</span>`;
const state = (l, t = tone[l] || "neutral") =>
  `<span class="state tone-${t}">${icon({ success: "check", warning: "clock", review: "shield", danger: "alert", running: "play", info: "activity", neutral: "box" }[t])}${esc(l)}</span>`;
const chip = (x) => `<span class="chip">${x}</span>`;
const head = (title, desc, tools = "", parent = projects[project]) =>
  `<header class="pagehead"><div class="crumb">${icon("layers")} Workspace ${icon("right")} ${esc(parent)}</div><div class="headrow"><div><h1>${esc(title)}</h1><p>${esc(desc)}</p></div>${tools}</div></header>`;
const sec = (title, aside = "") =>
  `<div class="section-head"><h2>${title}</h2>${aside}</div>`;
const block = (title, body) =>
  `<section class="block"><h3>${title}</h3>${body}</section>`;
const facts = (rows) =>
  `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const tabs = (names, sel, action) =>
  `<div class="tabs" role="group" aria-label="${esc(action)} views">${names.map((n) => `<button class="${sel === n ? "selected" : ""}" aria-pressed="${sel === n}" ${act(action, n)}>${esc(n)}</button>`).join("")}</div>`;
const outline = (names, counts, sel, a) =>
  `<nav class="outline" aria-label="Section outline">${names.map((n, i) => `<button class="${n === sel ? "current" : ""}" aria-pressed="${n === sel}" ${act(a, n)}>${esc(n)}${counts ? `<span class="num">${counts[i]}</span>` : ""}</button>`).join("")}</nav>`;
const empty = (title, desc) =>
  `<div class="empty">${icon("box")}<strong>${esc(title)}</strong><span>${esc(desc)}</span></div>`;
const tl = (events) =>
  `<div class="timeline">${events.map(([t, l, s]) => `<div class="event"><span class="pin">${dot(s || "neutral")}</span><time>${t} UTC</time><b>${esc(l)}</b></div>`).join("")}</div>`;
const cardEvents = (c) => {
  let finished = ["Pass", "Integrated"].includes(c.state);
  return [
    [c.at, c.reason, tone[c.state]],
    ...(finished
      ? [
          ["08:25", "Remote Review finished checking the evidence", "info"],
          ["08:14", "Core step produced the result files", "neutral"],
        ]
      : c.state === "Running"
        ? [
            ["09:21", "Core step started on coding-host-01", "info"],
            ["09:20", "Isolated worktree prepared", "neutral"],
          ]
        : []),
    ["08:02", "Card added to the project", "neutral"],
  ];
};
const taskCard = (c) =>
  `<button class="task ${S.card === c && !S.hidden ? "selected" : ""}" ${act("card", c.key)} aria-pressed="${S.card === c && !S.hidden}"><span class="cardline"><span class="key">${c.key}</span><span class="owner" title="${esc(c.owner)}">${icon(c.owner === longOwner ? "terminal" : "user")}<span class="truncate">${esc(c.owner)}</span></span></span><span class="task-title">${esc(c.title)}</span><span>${state(c.state)}</span><span class="task-note">${esc(c.reason)}</span><span class="cardfoot">${cli(c.cli)}<span class="micro">${c.at} UTC</span></span></button>`;
const initials = (name) =>
  name
    .split(" ")
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const menuItems = (items) =>
  `<div class="menuitems">${items.map(([label, a, v, i, disabled]) => `<button ${act(a, v)} ${disabled ? "disabled" : ""}>${i ? icon(i) : ""}${esc(label)}</button>`).join("")}</div>`;
const field = (label, name, attrs = "", value = "") =>
  `<label class="field">${esc(label)}<input name="${name}" ${attrs} value="${esc(value)}"></label>`;
const meter = (value, total) =>
  `<meter class="native-meter" value="${value}" max="${total}" aria-label="${value} of ${total}"></meter>`;
function grid(label, columns, rows, sel, action, sortAction = "sort") {
  return `<table class="ledger" aria-label="${esc(label)}"><thead><tr>${columns.map(([k, l, cl]) => `<th class="${cl || ""}" scope="col" ${k && S.sort === k ? `aria-sort="${S.reverse ? "descending" : "ascending"}"` : ""}>${k ? `<button ${act(sortAction, k)}>${esc(l)} ${icon("sort")}</button>` : l}</th>`).join("")}<th scope="col" class="morecol"><span class="sr">Actions</span></th></tr></thead><tbody>${rows.map(({ id, cells }) => `<tr class="${id === sel && !S.hidden ? "chosen" : ""}">${cells.map((v, i) => `<td class="${columns[i][2] || ""}">${i === 0 ? `<button class="rowname" ${act(action, id)}>${v}</button>` : v}</td>`).join("")}<td>${ib("Actions for " + id, "rowmenu", "more", action + "|" + id)}</td></tr>`).join("")}</tbody></table>`;
}
const sorted = (rows) =>
  S.sort
    ? [...rows].sort(
        (a, b) =>
          String(a[S.sort] || "").localeCompare(String(b[S.sort] || "")) *
          (S.reverse ? -1 : 1),
      )
    : rows;
function flowGraphic() {
  const groups = stages(),
    placements = [15, 246, 477, 708],
    hues = ["neutral", "running", "review", "success"];
  const node = (x, i) =>
    `<g class="node tone-${hues[i]}" role="button" tabindex="0" aria-label="Show ${stageNames[i]}, ${groups[i].length} cards" ${act("stage", stageNames[i])}><rect class="nodebox" x="${x}" y="53" width="157" height="61" rx="6"/><circle class="mark" cx="${x + 13}" cy="70" r="3.5"/><text class="nodelabel" x="${x + 23}" y="75">${stageNames[i]}</text><text class="major" x="${x + 12}" y="100">${String(groups[i].length).padStart(2, "0")}</text><text class="mutetxt" x="${x + 47}" y="99">${groups[i].length === 1 ? "card" : "cards"}</text></g>`;
  return diagram(
    "Execution map",
    "flow",
    `<svg class="plot" viewBox="0 0 882 143" aria-label="Project card flow from queue to delivery"><g class="tone-running"><path class="trace" stroke-width="3" d="M70 53V38Q70 26 82 26H290Q303 26 303 39V53"/><circle class="station" stroke-width="2.5" cx="170" cy="26" r="4"/></g><g class="tone-info"><path class="trace" stroke-width="2.5" d="M172 84H214Q222 84 228 78L248 58Q254 52 265 52H346Q357 52 363 45L377 31Q383 25 392 25H497Q515 25 515 43V53"/><circle class="station" stroke-width="2.5" cx="432" cy="25" r="4"/></g><g class="tone-review"><path class="trace" stroke-width="3" d="M403 84H432Q441 84 449 92l18 18q7 7 17 7h110q10 0 17-7l19-19q7-7 17-7h61"/><circle class="station" stroke-width="2.5" cx="671" cy="84" r="4"/></g><g class="tone-success"><path class="trace" stroke-width="2.5" stroke-dasharray="5 5" d="M577 53V41Q577 34 586 34h172q10 0 10 11v8"/></g><text class="mutetxt" x="108" y="16">pickup</text><text class="mutetxt" x="393" y="16">handoff</text><text class="mutetxt" x="622" y="24">acceptance gate</text>${placements.map(node).join("")}</svg>`,
    compactDiagram(
      stageNames.map((n, i) => [
        n,
        groups[i].length + " " + (groups[i].length === 1 ? "card" : "cards"),
        hues[i],
        "stage",
        n,
      ]),
      "pipeline",
    ),
    `${records.length} cards · 4 stages`,
    "Card transition",
    "Owner gate",
  );
}
function compactDiagram(data, kind) {
  const host = kind === "hosts";
  const pos = host
    ? [
        [145, 6],
        [145, 63],
        [145, 120],
      ]
    : [
        [4, 8],
        [175, 8],
        [175, 99],
        [4, 99],
      ];
  const traces = host
    ? `<rect class="nodebox" x="2" y="62" width="85" height="42" rx="5"/><text x="8" y="79" class="nodelabel">Task Server</text><text x="8" y="95" class="mutetxt">3 leases</text><path class="trace tone-info" stroke-width="2" d="M87 83h14q9 0 9-10V39q0-12 12-12h23M87 83h58"/><path class="trace tone-review" stroke-width="2" stroke-dasharray="4 4" d="M99 83q11 0 11 12v35q0 13 12 13h23"/>`
    : `<path class="trace tone-running" stroke-width="2.8" d="M136 29h39"/><circle class="station tone-running" stroke-width="2" cx="156" cy="29" r="3"/><path class="trace tone-info" stroke-width="2.8" d="M269 51v12q0 9-9 9h-41q-10 0-10 10v17"/><text class="mutetxt" x="120" y="74">handoff</text><path class="trace tone-review" stroke-width="2.8" stroke-dasharray="4 4" d="M175 122h-39"/>`;
  return `<svg class="plot" viewBox="0 0 312 ${host ? 170 : 155}" aria-label="${host ? "Host topology" : "Card flow"}">${traces}${data
    .map(([n, v, h, a, id], i) => {
      const [x, y] = pos[i];
      return `<g tabindex="0" role="button" aria-label="Inspect ${n}" ${act(a, id)} class="node tone-${h}"><rect class="nodebox" x="${x}" y="${y}" width="${host ? 162 : 132}" height="45" rx="5"/><circle class="mark" cx="${x + 10}" cy="${y + 14}" r="3"/><text class="nodelabel" x="${x + 19}" y="${y + 19}">${n}</text><text x="${x + 11}" y="${y + 35}">${v}</text></g>`;
    })
    .join("")}</svg>`;
}
function diagram(title, i, svg, mobile, meta, l1, l2) {
  return `<figure class="diagram"><div class="diagram-head"><h2>${icon(i)} ${title}</h2><span class="micro">${meta}</span></div><div class="diagram-paper"><svg class="paper-grid" aria-hidden="true"><defs><pattern id="coordinate-grid" x="0" y="0" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="5.5" cy="5.5" r=".8"/></pattern></defs><rect width="100%" height="100%" fill="url(#coordinate-grid)"/></svg><div class="diagram-wide">${svg}</div><div class="diagram-mobile">${mobile}</div></div><figcaption class="diagram-foot"><span class="legend"><i class="swatch"></i>${l1} <i class="swatch gated"></i>${l2}</span><span class="diagkey">Select a node ${icon("external")}</span></figcaption></figure>`;
}
function hostGraphic() {
  const hh = relevantHosts();
  const nodes = hh
    .map(
      (h, i) =>
        `<g role="button" tabindex="0" class="node" ${act("host", h.id)} aria-label="Inspect ${h.name}"><rect class="nodebox" x="538" y="${17 + i * 69}" width="248" height="52" rx="6"/><circle class="mark tone-${i === 2 ? "neutral" : "info"}" cx="554" cy="${36 + i * 69}" r="4"/><text class="nodelabel" x="569" y="${41 + i * 69}">${h.name}</text><text x="552" y="${57 + i * 69}" class="mutetxt">${h.slots} slots · ${h.rtt}</text></g>`,
    )
    .join("");
  return diagram(
    "Installation topology",
    "branch",
    `<svg class="plot" viewBox="0 0 820 222" aria-label="Task server connected to coding, review and deployment hosts"><g class="tone-info"><path class="trace" stroke-width="2.5" d="M251 112h97q14 0 24-10l46-45q12-14 27-14h93"/><circle class="station" stroke-width="2.5" cx="476" cy="43" r="4"/></g><g class="tone-running"><path class="trace" stroke-width="2.5" d="M251 112h287"/><circle class="station" stroke-width="2.5" cx="476" cy="112" r="4"/></g><g class="tone-review"><path class="trace" stroke-width="2.5" stroke-dasharray="6 5" d="M251 112h97q14 0 24 10l46 45q12 14 27 14h93"/></g><text class="mutetxt" x="398" y="30">claim / report</text><text class="mutetxt" x="399" y="101">review lease</text><text class="mutetxt" x="422" y="202">stage deploy</text><rect class="nodebox" x="26" y="77" width="225" height="71" rx="6"/><text class="nodelabel" x="42" y="103">Task Server</text><text x="42" y="127">Task queue · 3 host leases</text>${nodes}</svg>`,
    compactDiagram(
      hh.map((h) => [
        h.name,
        h.slots + " slots",
        h.state === "Busy" ? "running" : "neutral",
        "host",
        h.id,
      ]),
      "hosts",
    ),
    "3 hosts · 4 slots",
    "Active lease",
    "Idle route",
  );
}

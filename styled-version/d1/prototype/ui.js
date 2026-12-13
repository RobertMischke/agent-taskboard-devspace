const shapes = {
  board: "M3 4h18v16H3z M9 4v16 M15 4v16 M5.5 8h1 M11.5 8h1 M17.5 8h1",
  pulse: "M2 12h4l3-7 5 14 3-7h5",
  bell: "M5 16c2-2 2-4 2-7a5 5 0 0 1 10 0c0 3 0 5 2 7z M10 20h4",
  shield: "M12 3l8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6z M9 12l2 2 4-5",
  layers: "M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5",
  file: "M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6",
  folder: "M3 6h6l2 2h10v12H3z",
  chevron: "M9 5l7 7-7 7",
  down: "M6 9l6 6 6-6",
  arrow: "M4 12h15 M14 6l6 6-6 6",
  open: "M6 18L18 6 M8 6h10v10",
  menu: "M3 6h18 M3 12h18 M3 18h18",
  sun: "M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0 M12 1v3 M12 20v3 M1 12h3 M20 12h3 M4 4l2 2 M18 18l2 2 M4 20l2-2 M18 6l2-2",
  calendar: "M4 6h16v15H4z M8 3v5 M16 3v5 M4 11h16",
  more: "M4 12h2 M11 12h2 M18 12h2",
  filter: "M3 6h10 M17 6h4 M3 17h3 M11 17h10 M14 3v6 M8 14v6",
  clock: "M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0 M12 6v6l4 2",
  bot: "M4 8h16v11H4z M12 4v4 M8 12v2 M16 12v2",
  user: "M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0 M4 21v-2a8 5 0 0 1 16 0v2",
  check: "M4 12l5 5L20 6",
  search: "M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0 M15 15l6 6",
  plus: "M12 4v16 M4 12h16",
  close: "M5 5l14 14 M19 5L5 19",
  codex: "M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 4l-4 16",
  claude: "M12 2v20 M2 12h20 M5 5l14 14 M5 19L19 5 M8 3l8 18 M3 16l18-8",
  gemini: "M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z",
  copilot: "M3 8l7-2 2 4 2-4 7 2-1 6h-5l-3-3-3 3H4z M5 16v3l7 2 7-2v-3",
  branch:
    "M6 5v14 M6 15c9 0 12-2 12-10 M4 4a2 2 0 1 0 4 0 2 2 0 0 0-4 0 M4 20a2 2 0 1 0 4 0 2 2 0 0 0-4 0 M16 4a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
  host: "M3 4h18v7H3z M3 14h18v7H3z M6 7h1 M6 17h1",
  info: "M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0 M12 11v6 M12 7v.5",
  zoom: "M3 6h18 M3 12h13 M3 18h8",
  key: "M2 10a5 5 0 1 0 10 0 5 5 0 0 0-10 0 M12 10h10 M18 10v4",
  inbox: "M3 14l4-9h10l4 9v6H3z M3 14h6l1 3h4l1-3h6",
  flag: "M5 21V4 M5 5h14l-3 4 3 4H5",
};
function icon(name) {
  return (
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    shapes[name] +
    '"/></svg>'
  );
}
const logo =
  '<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M3 7 16 0l13 7v6l-13 7-7-4v4l7 4 13-7v6l-13 8-13-8V11l13 7 7-4V10l-7 4z"/></svg>';
function btn(label, act, opt = {}) {
  const body =
    (opt.icon ? icon(opt.icon) : "") +
    esc(label) +
    (opt.after ? icon(opt.after) : "");
  const cls = "btn " + (opt.primary ? "primary" : "") + " " + (opt.cls || "");
  return opt.href
    ? '<a class="' + cls + '" href="' + opt.href + '">' + body + "</a>"
    : '<button class="' +
        cls +
        '" data-act="' +
        act +
        '" ' +
        (opt.disabled ? "disabled" : "") +
        " " +
        (opt.attrs || "") +
        ">" +
        body +
        "</button>";
}
function iconbtn(name, label, act, cls = "") {
  return (
    '<button class="iconbtn ' +
    cls +
    '" aria-label="' +
    esc(label) +
    '" title="' +
    esc(label) +
    '" data-act="' +
    act +
    '">' +
    icon(name) +
    "</button>"
  );
}
function status(label, tone = stateTone(label), boxed = false) {
  return (
    '<span class="status tone-' +
    tone +
    (boxed ? " box" : "") +
    '"><i class="dot"></i>' +
    esc(label) +
    "</span>"
  );
}
function cli(name) {
  return (
    '<span class="cli cli-' +
    name.toLowerCase() +
    '">' +
    icon(name.toLowerCase()) +
    esc(name) +
    "</span>"
  );
}
function facts(list) {
  return (
    '<dl class="facts">' +
    list
      .map(
        ([k, v]) => "<div><dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>",
      )
      .join("") +
    "</dl>"
  );
}
function options(keys, active) {
  return keys
    .map(
      (k) =>
        "<option " +
        (k === active ? "selected" : "") +
        ">" +
        esc(k) +
        "</option>",
    )
    .join("");
}
function seg(keys, active, action, label) {
  return (
    '<div class="segment" role="group" aria-label="' +
    label +
    '">' +
    keys
      .map(
        (k) =>
          '<button data-act="' +
          action +
          '" data-value="' +
          esc(k) +
          '" aria-pressed="' +
          (k === active) +
          '">' +
          esc(k) +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function tabs(keys, active, action) {
  return (
    '<div class="tabs" role="tablist" aria-label="Views">' +
    keys
      .map(
        (k) =>
          '<button id="tab-' +
          slug(k) +
          '" role="tab" aria-controls="tabcontent" tabindex="' +
          (k === active ? "0" : "-1") +
          '" aria-selected="' +
          (k === active) +
          '" data-act="' +
          action +
          '" data-value="' +
          esc(k) +
          '">' +
          esc(k) +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function empty(title, desc) {
  return (
    '<div class="empty">' +
    icon("inbox") +
    "<strong>" +
    esc(title) +
    "</strong><p>" +
    esc(desc) +
    "</p></div>"
  );
}
function slug(v) {
  return v.toLowerCase().replaceAll(" ", "-");
}
function navItem(p) {
  return (
    '<a class="navitem" ' +
    (page === p || (p === "board" && page === "detail")
      ? 'aria-current="page"'
      : "") +
    ' href="' +
    url(p) +
    '">' +
    icon(pages[p][1]) +
    pages[p][0] +
    (p === "needs" ? '<span class="count">' + needs.length + "</span>" : "") +
    "</a>"
  );
}
function nav() {
  return (
    '<nav aria-label="Workspace"><div class="raillabel label">Workspace</div>' +
    ["board", "needs", "operations", "access"].map(navItem).join("") +
    '</nav><nav aria-label="Reference"><div class="raillabel label">Reference</div>' +
    navItem("components") +
    "</nav>"
  );
}
function outline(items, action, active = "") {
  return items
    .map(
      ([k, label, n, tone]) =>
        '<button class="outline-entry" data-act="' +
        action +
        '" data-value="' +
        esc(k) +
        '" ' +
        (active ? 'aria-pressed="' + (k === active) + '"' : "") +
        ">" +
        (tone ? '<i class="dot tone-' + tone + '"></i>' : "") +
        "<span>" +
        esc(label) +
        '</span><span class="meta">' +
        esc(n) +
        "</span></button>",
    )
    .join("");
}
function heading(title, desc, action = "", crumb = "") {
  return (
    '<header class="head"><div class="bread">' +
    icon("folder") +
    esc(page === "access" ? "Workspace" : projects[project][0]) +
    "<span>/</span>" +
    esc(crumb || pages[page][0]) +
    '</div><div class="split"><div class="grow"><h1>' +
    esc(title) +
    "</h1><p>" +
    esc(desc) +
    "</p></div>" +
    action +
    "</div></header>"
  );
}
function toastMarkup(msg, act = "dismiss-toast") {
  return (
    '<span class="tone-success status">' +
    icon("check") +
    "</span><span>" +
    esc(msg) +
    "</span>" +
    iconbtn("close", "Dismiss notification", act)
  );
}
function card(c) {
  return (
    '<a class="task" href="' +
    taskUrl(c) +
    '" data-card="' +
    c.id +
    '"><div class="cardtop"><span class="key">' +
    key(c) +
    '</span><span class="owner" title="' +
    esc(c.owner) +
    '">' +
    icon(c.owner === "Operator" ? "user" : "bot") +
    '<span class="truncate">' +
    esc(c.owner === account ? c.owner.slice(0, -11) : c.owner) +
    "</span>" +
    (c.owner === account ? '<span class="owner-tail">-automation</span>' : "") +
    "</span></div><h4>" +
    esc(c.title) +
    '</h4><div class="cardbody">' +
    status(c.state, stateTone(c.state), true) +
    '<span class="reason">' +
    esc(c.reason) +
    '</span></div><div class="cardextra meta">' +
    esc(c.area) +
    " · " +
    projects[project][2] +
    '</div><div class="cardfacts">' +
    esc(c.note) +
    '</div><div class="taskfoot">' +
    cli(c.cli) +
    '<span class="meta">' +
    c.time +
    "</span></div></a>"
  );
}
function layout() {
  return (
    '<a class="skip" href="#main">Skip to content</a><div class="shell"><header class="top">' +
    iconbtn("menu", "Open navigation", "nav", "mobile") +
    '<a class="brand" href="' +
    url("board") +
    '">' +
    logo +
    '<span>Agent Studio</span></a><span class="crumb wide"><span>/</span> Workspace <span>/</span></span><button class="picker" data-act="projects" aria-haspopup="menu"><span class="projectmark">' +
    projects[project][1] +
    '</span><span class="wide">' +
    projects[project][0] +
    "</span>" +
    icon("down") +
    '</button><div class="end row"><span class="meta wide">' +
    snapshot +
    " · UTC</span>" +
    iconbtn("bell", "Open Needs you", "needs") +
    iconbtn("sun", "Switch theme", "theme") +
    '</div></header><aside class="rail">' +
    nav() +
    '<div id="outline"></div><div class="railbottom"><div class="row">' +
    status("Connected", "success") +
    '</div><div class="meta">Studio · local workspace</div></div></aside><main id="main" class="main" tabindex="-1"><div class="inner" id="view"></div></main><footer class="usage"><span class="label">Usage</span>' +
    ["Codex", "Claude", "Gemini", "Copilot"]
      .map(
        (n, i) =>
          '<button class="' +
          (i > 1 ? "wide" : "") +
          '" data-act="usage" data-value="' +
          n +
          '">' +
          cli(n) +
          " <b>" +
          [38, 64, 12, 21][i] +
          "%</b></button>",
      )
      .join("") +
    '<span class="meta wide">5h window</span><span class="end meta">' +
    icon("host") +
    (jobs.some((c) => c.state === "Running") ? "1" : "0") +
    '/1 slot</span></footer></div><div id="menu" class="menu" role="menu" hidden></div><dialog id="dialog" class="modal" aria-labelledby="dialogtitle"></dialog><div id="toast" class="toast live" role="status" hidden></div>'
  );
}

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const href = (pg, p = project, key = "") =>
  `${pg}.html?project=${encodeURIComponent(p)}${key ? "&card=" + encodeURIComponent(key) : ""}`;
const go = (pg, key = "") => {
  location.href = href(pg, project, key);
};
const navKeys = ["workspace", "board", "attention", "operations", "access"];
const navLabel = (k) => (k === "attention" ? "Queue" : pages[k][0]);
const railBtn = (k) =>
  `<button class="railbutton ${page === k || (k === "board" && page === "detail") ? "active" : ""}" ${act("go", k)} title="${pages[k][0]}" aria-label="${pages[k][0]}" ${k === page ? 'aria-current="page"' : ""}>${icon(pages[k][1])}<span>${navLabel(k)}</span></button>`;
function shell() {
  document.title = pages[page][0] + " · Agent Studio";
  document.querySelector("#app").innerHTML =
    `<a class="skip" href="#canvas">Skip to canvas</a><div class="shell"><header class="top"><button class="iconbtn mobile-only" ${act("nav")} aria-label="Navigation">${icon("menu")}</button><div class="brand"><span class="logo">${icon("logo")}</span><span class="brandlabel">Agent Studio</span></div><span class="division"></span><button class="project" ${act("projects")} aria-label="Switch project"><span class="projmark">${project}</span>${projects[project]}${icon("down")}</button><span class="grow"></span><button class="command" aria-label="Open command palette" ${act("palette")}>${icon("search")}<span class="commandlabel">Find anything</span><kbd>⌘ K</kbd></button><button class="btn flat" ${act("go", "attention")} aria-label="Needs you, ${attention.length} items">${icon("bell")}<span class="needs-label">Needs you</span><span class="num">${attention.length}</span></button>${ib("Switch theme", "theme", "sun")}<button class="person" ${act("account")} aria-label="Mara Lindqvist, account">ML</button></header><div class="mainrow"><nav class="rail" aria-label="Studio destinations">${navKeys.map(railBtn).join("")}<div class="railbreak"></div>${railBtn("components")}<button class="railbutton end" ${act("help")}>${icon("help")}Keys</button></nav><main class="desk" id="canvas" tabindex="-1"><div class="pane"></div></main><div class="handle" role="separator" tabindex="0" aria-label="Resize inspector" aria-orientation="vertical" aria-valuemin="240" aria-valuemax="420" aria-valuenow="302"></div><aside class="detail" aria-label="Inspector" tabindex="-1"><div class="inspecttop"><span class="flex">${icon("panel")}<b>Inspector</b></span>${ib("Close inspector", "closeInspect", "x", "", "detail-close")}</div><div class="detail-inner"></div></aside><button class="sheetback" tabindex="-1" aria-label="Close inspector" ${act("closeInspect")}></button></div><footer class="foot"><span class="flex">${dot("success")}<span>Connected</span></span><span class="division desktop-status"></span><span class="usage-label">Usage · 5h</span>${[
      ["Codex", 38],
      ["Claude", 24],
      ["Gemini", 12],
    ]
      .map(
        ([n, v]) =>
          `<button class="usage cli cli-${n}" ${act("usage", n)} aria-label="Inspect ${n} usage, ${v} percent">${cli(n)}${meter(v, 100)}<span>${v}%</span></button>`,
      )
      .join(
        "",
      )}<span class="grow"></span><time>09:24 UTC</time></footer></div><dialog class="dialog" aria-labelledby="dialog-title"></dialog><div class="popover" hidden></div><div class="toast" role="status" aria-live="polite"></div>`;
  render();
  const remembered = Number(readStorage("studio-inspector-width"));
  if (remembered) setWidth(remembered);
}
const selectorFor = (a, v) =>
  `[data-act="${CSS.escape(a)}"][data-v="${CSS.escape(v || "")}"]`;
let opener = null,
  sheetOrigin = null,
  toastTimer,
  commands = [],
  menuOwner = null;
function findOpener(ref) {
  return ref?.isConnected
    ? ref
    : ref?.dataset.act
      ? $(selectorFor(ref.dataset.act, ref.dataset.v))
      : null;
}
function restore(ref) {
  findOpener(ref)?.focus({ preventScroll: true });
}
function render() {
  let ref = document.activeElement;
  $(".pane").innerHTML = views[page]();
  $(".detail-inner").innerHTML = inspector();
  $(".detail").classList.toggle("open", S.sheet);
  $(".detail").hidden = S.hidden && !S.sheet;
  $(".handle").hidden = S.hidden;
  const modal = phone() && S.sheet;
  $(".sheetback").classList.toggle("show", modal);
  for (const s of [".top", ".rail", ".desk", ".foot"]) $(s).inert = modal;
  if (modal) {
    $(".detail").setAttribute("aria-modal", "true");
    $(".detail").setAttribute("role", "dialog");
  } else {
    $(".detail").removeAttribute("aria-modal");
    $(".detail").removeAttribute("role");
  }
  if ((S.hidden || phone()) && !S.sheet)
    $(".crumb").insertAdjacentHTML(
      "beforeend",
      ib("Show inspector", "showInspect", "panel", "", "reopen"),
    );
  restore(ref);
}
function openInspect(kind) {
  sheetOrigin = document.activeElement.closest(".popover")
    ? menuOwner
    : document.activeElement;
  S.detailKind = kind;
  S.hidden = false;
  S.sheet = phone();
  render();
  $(".detail").focus({ preventScroll: true });
}
function closeInspect() {
  S.sheet = false;
  S.hidden = true;
  render();
  restore(sheetOrigin);
  if (
    document.activeElement === document.body ||
    $(".detail").contains(document.activeElement)
  )
    $(".reopen")?.focus();
}
function dialog(title, html) {
  closeMenu();
  const d = $("dialog");
  if (!d.open) opener = document.activeElement;
  d.innerHTML = `<header><h2 id="dialog-title">${esc(title)}</h2>${ib("Close dialog", "closeDialog", "x")}</header>${html}`;
  if (!d.open) d.showModal();
  (
    d.querySelector("[autofocus],input:not(:disabled),select") ||
    d.querySelector("button")
  ).focus();
}
function dismiss() {
  const d = $("dialog");
  if (d.open) d.close();
}
function closeMenu(focus = false) {
  const m = $(".popover");
  if (m) m.hidden = true;
  if (focus) restore(menuOwner);
}
function pop(el, items) {
  if (!el) return;
  closeMenu();
  menuOwner = el;
  const m = $(".popover");
  m.innerHTML = menuItems(items);
  m.hidden = false;
  m.setAttribute("role", "menu");
  m.setAttribute("aria-label", "Actions");
  m.querySelectorAll("button").forEach((b) =>
    b.setAttribute("role", "menuitem"),
  );
  let b = el.getBoundingClientRect(),
    w = m.offsetWidth,
    h = m.offsetHeight;
  m.style.left = Math.max(0, Math.min(b.left, innerWidth - w)) + "px";
  m.style.top =
    (b.bottom + h > innerHeight ? Math.max(0, b.top - h) : b.bottom) + "px";
  m.querySelector("button:enabled")?.focus();
}
function notify(msg, undo = false) {
  let e = $(".toast");
  clearTimeout(toastTimer);
  e.innerHTML = `${icon("bell")}<span>${esc(msg)}</span>${undo ? btn("Undo", "undo", "", "", "tight") : ""}${ib("Dismiss notification", "clearToast", "x")}`;
  toastTimer = setTimeout(() => e.replaceChildren(), 6000);
}
function palette() {
  commands = [
    ...Object.entries(pages).map(([p, [label, i]]) => [
      label,
      "go",
      p,
      i,
      "Page",
    ]),
    ...records.map((c) => [
      c.key + " · " + c.title,
      "openCard",
      c.key,
      "file",
      "Card",
    ]),
    ...Object.entries(projects).map(([p, n]) => [
      "Switch to " + n,
      "switchProject",
      p,
      "folder",
      "Project",
    ]),
    ...relevantHosts().map((h) => [
      "Inspect " + h.name,
      "findHost",
      h.id,
      "machine",
      "Host",
    ]),
    ...Object.entries(directory).flatMap(([g, rs]) =>
      rs.map((r) => [
        "Inspect " + r.name,
        "findEntry",
        g + "|" + r.id,
        "users",
        "Directory",
      ]),
    ),
    ["Toggle light / dark", "theme", "", "sun", "Appearance"],
    ["Open inspector", "showInspect", "", "panel", "Panel"],
    ["Keyboard shortcuts", "help", "", "command", "Help"],
    ...["Cards", "Compact", "Flow"].map((x) => [
      x + " zoom",
      "findZoom",
      x,
      "scope",
      "Board",
    ]),
    ["Filter lanes", "findFilter", "", "filter", "Board"],
    ...activeLanes().map((l) => ["Frame " + l, "findLane", l, "board", "Lane"]),
    ...catalog.map((l) => [
      l + " components",
      "findSection",
      l,
      "shapes",
      "Components",
    ]),
    ...["Codex", "Claude", "Gemini"].map((n) => [
      n + " usage window",
      "usage",
      n,
      "activity",
      "Quota",
    ]),
    ["Invite person", "findInvite", "", "plus", "Access"],
  ];
  dialog(
    "Command palette",
    `<label class="field">Search commands and records<input id="cmd" type="search" autocomplete="off" placeholder="Page, card, person or host" autofocus></label><div class="menuitems" id="matches"></div>`,
  );
  updateMatches();
}
function updateMatches() {
  const q = $("#cmd").value.toLowerCase();
  const list = commands.filter((c) =>
    (c[0] + " " + c[4]).toLowerCase().includes(q),
  );
  $("#matches").innerHTML =
    list
      .map(
        ([l, a, v, i, k]) =>
          `<button ${act(a, v)}>${icon(i)}${esc(l)}<small>${esc(k)}</small></button>`,
      )
      .join("") || empty("No matches", "Try a card key, page name or host.");
}
function setWidth(v) {
  let st = getComputedStyle(document.documentElement);
  let min = parseFloat(st.getPropertyValue("--studio-inspector-min")),
    max = parseFloat(st.getPropertyValue("--studio-inspector-max"));
  const px = Math.round(Math.min(max, Math.max(min, v)));
  $(".detail").style.setProperty("--studio-inspector-width", px + "px");
  $(".handle").setAttribute("aria-valuenow", px);
  writeStorage("studio-inspector-width", px);
}
function openRole(group, id) {
  S.group = group;
  S.entry = directory[group].find((r) => r.id === id) || directory[group][0];
  openInspect("entry");
}
function handle(a, v, el) {
  if (!["rowmenu", "filter", "projects", "account"].includes(a)) closeMenu();
  if (
    $("dialog").open &&
    !["inviteSubmit", "palette", "confirm", "help"].includes(a)
  )
    dismiss();
  switch (a) {
    case "go":
      go(v);
      break;
    case "openCard":
      go("detail", v);
      break;
    case "theme": {
      let root = document.documentElement;
      let next = root.dataset.studioTheme === "dark" ? "light" : "dark";
      root.dataset.studioTheme = next;
      writeStorage("studio-workbench-theme", next);
      render();
      break;
    }
    case "usage": {
      const used = { Codex: 38, Claude: 24, Gemini: 12 }[v];
      dialog(
        v + " usage",
        facts([
          ["Five-hour window", used + "% used"],
          ["Window remaining", 100 - used + "%"],
          ["Sample time", "09:24 UTC"],
          ["Source", "Runner quota report"],
        ]),
      );
      break;
    }
    case "nav":
      dialog(
        "Navigate",
        menuItems(Object.entries(pages).map(([k, [l, i]]) => [l, "go", k, i])),
      );
      break;
    case "palette":
      palette();
      break;
    case "help":
      dialog(
        "Keyboard shortcuts",
        facts([
          ["Find anything", "Ctrl / ⌘ K"],
          ["Move between controls", "Tab / Shift Tab"],
          ["Choose command", "↑ / ↓ then Enter"],
          ["Board zoom", "− / +"],
          ["Resize focused divider", "← / →"],
          ["Close panel or menu", "Esc"],
        ]),
      );
      break;
    case "projects":
      pop(
        el,
        Object.entries(projects).map(([key, name]) => [
          name + " · " + key,
          "switchProject",
          key,
          key === project ? "check" : "folder",
        ]),
      );
      break;
    case "switchProject":
      location.href = href(page, v);
      break;
    case "account":
      pop(el, [
        ["Mara Lindqvist · Owner", "findEntry", "People|mara", "user"],
        ["Keyboard shortcuts", "help", "", "command"],
      ]);
      break;
    case "card":
    case "inspectClaim": {
      if (a === "inspectClaim" && project !== "AGT") {
        location.href = href("detail", "AGT", v);
        break;
      }
      S.card = records.find((c) => c.key === v) || records[0];
      openInspect("card");
      break;
    }
    case "host":
      S.host = hosts.find((h) => h.id === v) || hosts[0];
      openInspect("host");
      break;
    case "entry": {
      let pair = Object.entries(directory).find(([, rows]) =>
        rows.some((r) => r.id === v),
      );
      if (pair) openRole(pair[0], v);
      break;
    }
    case "findHost":
      if (page === "operations") handle("host", v);
      else
        location.href = href("operations") + "&host=" + encodeURIComponent(v);
      break;
    case "findEntry": {
      let [g, id] = v.split("|");
      if (page === "access") openRole(g, id);
      else location.href = href("access") + "&entry=" + encodeURIComponent(id);
      break;
    }
    case "closeInspect":
      closeInspect();
      break;
    case "showInspect":
      openInspect(S.detailKind);
      break;
    case "tab":
      S.tab = v;
      render();
      break;
    case "stage":
      if (page !== "board") {
        location.href = href("board") + "&stage=" + encodeURIComponent(v);
        break;
      }
      S.scope = S.scope === v ? "All stages" : v;
      S.filter = "All lanes";
      render();
      $(".boardtools")?.scrollIntoView({ block: "nearest" });
      break;
    case "filter":
      pop(
        el,
        ["All lanes", ...activeLanes()].map((l) => [
          l,
          "lane",
          l,
          l === S.filter ? "check" : "board",
        ]),
      );
      break;
    case "lane":
      S.scope = "All stages";
      S.filter = v;
      render();
      $(".boardtools button:last-child")?.focus({ preventScroll: true });
      break;
    case "reset":
      S.scope = "All stages";
      S.filter = "All lanes";
      render();
      break;
    case "fit":
      S.zoom = "Flow";
      S.scope = "All stages";
      S.filter = "All lanes";
      render();
      break;
    case "frame":
      S.zoom = "Cards";
      S.scope = "All stages";
      S.filter = v;
      render();
      break;
    case "zoom":
      S.zoom = v;
      render();
      break;
    case "findZoom":
      if (page === "board") handle("zoom", v);
      else location.href = href("board") + "&zoom=" + v;
      break;
    case "findLane":
      if (page === "board") handle("frame", v);
      else location.href = href("board") + "&lane=" + encodeURIComponent(v);
      break;
    case "findSection":
      if (page === "components") handle("section", v);
      else
        location.href =
          href("components") + "&section=" + encodeURIComponent(v);
      break;
    case "findInvite":
      if (page === "access") handle("invite");
      else location.href = href("access") + "&invite=1";
      break;
    case "findFilter":
      if (page === "board") handle("filter", "", $("[data-act=filter]"));
      else location.href = href("board") + "&filter=1";
      break;
    case "group":
    case "sampleGroup":
      S.group = v;
      S.entry = directory[v][0];
      S.sort = "";
      S.reverse = false;
      S.detailKind = page === "access" ? "entry" : "system";
      render();
      break;
    case "sort":
      S.reverse = S.sort === v ? !S.reverse : false;
      S.sort = v;
      render();
      break;
    case "rowmenu": {
      let [kind, id] = v.split("|");
      pop(el, [
        [
          "Inspect " + (kind === "host" ? "host" : "identity"),
          kind,
          id,
          "panel",
        ],
        kind === "host"
          ? ["Show capability", "capability", id, "terminal"]
          : ["Show role binding", "entry", id, "key"],
      ]);
      break;
    }
    case "capability":
      handle("host", v);
      $(".detail .block:last-child")?.scrollIntoView({ block: "nearest" });
      break;
    case "invite":
      dialog(
        "Invite person",
        `<form id="inviteform">${field("Display name", "name", 'required maxlength="60" placeholder="Full name"')}${field("Email", "email", 'required type="email" placeholder="name@example.com"')}<label class="field">Project role<select name="role"><option>Developer</option><option>Viewer</option><option>Product</option></select></label><p class="caption">This invitation stays in the prototype session.</p><div class="actions">${btn("Cancel", "closeDialog", "", "", "", 'type="button"')}<button class="btn primary">Create invitation</button></div></form>`,
      );
      break;
    case "gridState":
      S.gridState = v;
      render();
      break;
    case "section":
      S.section = v;
      if (v === "Data") {
        S.group = "People";
        S.entry = directory.People[0];
      }
      S.detailKind = "system";
      S.sort = "";
      render();
      break;
    case "confirm":
      dialog(
        "Remove sample binding?",
        `<p>Remove the sample Developer binding from this preview.</p><div class="actions">${btn("Cancel", "closeDialog")}${btn("Remove binding", "undoDemo", "", "", "danger")}</div>`,
      );
      break;
    case "toggleSample":
      el.classList.toggle("is-pressed");
      el.setAttribute("aria-pressed", el.classList.contains("is-pressed"));
      el.textContent = el.classList.contains("is-pressed")
        ? "Pressed"
        : "Unpressed";
      break;
    case "demo":
      notify(v);
      break;
    case "undoDemo":
      S.removed = true;
      render();
      notify("Sample binding removed", true);
      break;
    case "undo":
      S.removed = false;
      render();
      notify("Sample binding restored");
      break;
    case "error":
      notify("Save failed. Retry the sample action.");
      break;
    case "tip":
      notify("Target branch: develop");
      break;
    case "clearToast":
      $(".toast").replaceChildren();
      break;
    case "closeDialog":
      dismiss();
      break;
  }
}
if (params.has("entry")) {
  for (let [g, rs] of Object.entries(directory)) {
    let r = rs.find((r) => r.id === params.get("entry"));
    if (r) {
      S.group = g;
      S.entry = r;
      S.sheet = phone();
    }
  }
}
if (params.has("host")) {
  S.host = hosts.find((h) => h.id === params.get("host")) || hosts[0];
  S.sheet = phone();
}
if (stageNames.includes(params.get("stage"))) S.scope = params.get("stage");
if (["Flow", "Compact", "Cards"].includes(params.get("zoom")))
  S.zoom = params.get("zoom");
if (activeLanes().includes(params.get("lane"))) S.filter = params.get("lane");
if (catalog.includes(params.get("section"))) S.section = params.get("section");
shell();
if (params.has("invite") && page === "access") handle("invite");
if (params.has("filter") && page === "board")
  handle("filter", "", $("[data-act=filter]"));
document.addEventListener("click", (e) => {
  let el = e.target.closest("[data-act]");
  if (el && !el.disabled) {
    handle(el.dataset.act, el.dataset.v, el);
    return;
  }
  if (!$("dialog").open && !e.target.closest(".popover")) closeMenu();
  if (e.target === $("dialog")) {
    const b = e.target.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      dismiss();
  }
});
$("dialog").addEventListener("close", () => restore(opener));
document.addEventListener("input", (e) => {
  if (e.target.id === "cmd") updateMatches();
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "inviteform") return;
  e.preventDefault();
  let f = new FormData(e.target),
    name = String(f.get("name")).trim();
  if (!name) {
    e.target.elements.name.setCustomValidity("Enter a name.");
    e.target.elements.name.reportValidity();
    e.target.elements.name.setCustomValidity("");
    return;
  }
  let id = "invite-" + (directory.People.length + 1);
  directory.People.push(
    person(
      id,
      name,
      String(f.get("email")),
      String(f.get("role")),
      project,
      "Invited",
      "Invitation created in this session",
    ),
  );
  dismiss();
  S.group = "People";
  S.entry = directory.People.at(-1);
  render();
  notify("Invitation created for " + name);
});
document.addEventListener("contextmenu", (e) => {
  let b = e.target.closest(".task");
  if (b) {
    e.preventDefault();
    pop(b, [
      ["Inspect card", "card", b.dataset.v, "panel"],
      ["Open card detail", "openCard", b.dataset.v, "file"],
    ]);
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    palette();
    return;
  }
  if (e.key === "Escape") {
    if ($("dialog").open) return;
    if (!$(".popover").hidden) {
      closeMenu(true);
      return;
    }
    if (S.sheet || (!S.hidden && !phone())) {
      closeInspect();
    }
    return;
  }
  if (
    e.target.closest(".plot [role=button]") &&
    ["Enter", " "].includes(e.key)
  ) {
    e.preventDefault();
    e.target
      .closest("[role=button]")
      .dispatchEvent(new MouseEvent("click", { bubbles: true }));
    return;
  }
  if (e.key === "F10" && e.shiftKey && e.target.closest(".task")) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true }));
    return;
  }
  let group =
    e.target.closest(".popover") ||
    ($("dialog").open && $("#cmd") ? $("#matches") : null) ||
    e.target.closest(".tabs,.zoom,.outline");
  if (
    group &&
    ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(
      e.key,
    )
  ) {
    let els = [...group.querySelectorAll("button:enabled")];
    if (!els.length) return;
    let i = els.indexOf(document.activeElement);
    e.preventDefault();
    let idx =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? els.length - 1
          : (i +
              (["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : -1) +
              els.length) %
            els.length;
    els[idx].focus();
    return;
  }
  if (e.key === "Enter" && e.target.id === "cmd") {
    e.preventDefault();
    $("#matches button")?.click();
    return;
  }
  if (
    e.target.matches(".handle") &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  ) {
    e.preventDefault();
    setWidth($(".detail").offsetWidth + (e.key === "ArrowLeft" ? 16 : -16));
    return;
  }
  if (S.sheet && phone() && e.key === "Tab") {
    let els = [...$(".detail").querySelectorAll("button:enabled")];
    if (
      e.shiftKey &&
      (document.activeElement === els[0] ||
        document.activeElement === $(".detail"))
    ) {
      e.preventDefault();
      els.at(-1).focus();
    } else if (!e.shiftKey && document.activeElement === els.at(-1)) {
      e.preventDefault();
      els[0].focus();
    }
    return;
  }
  if (
    e.target.closest("input,textarea,select,dialog") ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  if (page === "board" && ["+", "=", "-"].includes(e.key)) {
    let tiers = ["Flow", "Compact", "Cards"];
    S.zoom =
      tiers[
        Math.max(
          0,
          Math.min(2, tiers.indexOf(S.zoom) + (e.key === "-" ? -1 : 1)),
        )
      ];
    render();
  }
});
const handleEl = $(".handle");
handleEl.addEventListener("pointerdown", (e) => {
  handleEl.setPointerCapture(e.pointerId);
  e.preventDefault();
});
handleEl.addEventListener("pointermove", (e) => {
  if (handleEl.hasPointerCapture(e.pointerId)) setWidth(innerWidth - e.clientX);
});
let lastPhone = phone();
window.addEventListener("resize", () => {
  if (phone() !== lastPhone) {
    lastPhone = phone();
    S.sheet = false;
    render();
  }
  closeMenu();
});

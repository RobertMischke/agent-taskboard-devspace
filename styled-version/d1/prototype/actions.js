function get(id) {
  return document.getElementById(id);
}
let lastAnchor = null,
  menuAnchor = null,
  toastClock,
  menuChoices = [];
function theme(value) {
  document.documentElement.dataset.studioTheme = value;
}
const scheme = matchMedia("(prefers-color-scheme: dark)");
function readTheme() {
  try {
    return localStorage.getItem("studio-prototype-theme");
  } catch {
    return null;
  }
}
theme(readTheme() || (scheme.matches ? "dark" : "light"));
scheme.addEventListener("change", () => {
  if (!readTheme()) theme(scheme.matches ? "dark" : "light");
});
const useSnapshot =
  !!get("view") &&
  project === "studio" &&
  !(page === "detail" && qs.has("task"));
if (!useSnapshot) document.body.innerHTML = layout();
function outlineView() {
  let label = "On this page",
    items = [],
    action = "jump",
    active = "";
  if (page === "board") {
    label = "Lane outline";
    items = [
      [
        "core",
        "Dispatch & review",
        jobs.filter((c) => coreLanes.includes(c.lane)).length,
      ],
      ...laneEntries(laneFilter === "all" ? laneOrder : coreLanes),
      ["all", "Full workflow", jobs.length],
    ];
    action = "lane";
    active = laneFilter;
  }
  if (page === "access") {
    label = tab;
    items = groupKeys().map((k) => [k, k, groups[k].length]);
    action = "group";
    active = accessGroup;
  }
  if (page === "operations" && project === "studio") {
    label = "Path outline";
    items = Object.entries(nodes).map(([k, [n, , v]]) => [
      k,
      n,
      v.split(" ").slice(0, 2).join(" "),
    ]);
    action = "node";
    active = opNode;
  }
  if (page === "detail")
    items = [
      ["pipeline", "Run pipeline", "4"],
      [
        "timeline",
        "Timeline",
        ["review", "accepted", "archive"].includes(selected.lane)
          ? 4
          : ["progress", "escalated", "post", "incomplete"].includes(
                selected.lane,
              )
            ? 2
            : 1,
      ],
      ["verdict", "Review verdict", ""],
      ["integration", "Integration", ""],
    ];
  if (page === "needs")
    items = ["escalated", "review"]
      .filter((l) => needs.some((c) => c.lane === l))
      .map((l) => [
        "need-" + l,
        lanes[l][0],
        needs.filter((c) => c.lane === l).length,
        lanes[l][1],
      ]);
  if (page === "components")
    items = sections.map((s) => ["spec-" + slug(s), s, ""]);
  return items.length
    ? '<nav aria-label="' +
        label +
        '"><div class="raillabel label">' +
        label +
        "</div>" +
        outline(items, action, active) +
        "</nav>"
    : "";
}
function render() {
  get("view").innerHTML = {
    board,
    detail,
    operations,
    needs: attention,
    access,
    components,
  }[page]();
  get("outline").innerHTML = outlineView();
}
if (!useSnapshot) render();
function focusAction(act, value, inRail) {
  const matches = [
    ...document.querySelectorAll('[data-act="' + act + '"]'),
  ].filter(
    (b) =>
      b.getClientRects().length &&
      (value === undefined || b.dataset.value === String(value)),
  );
  (
    matches.find((b) => !!b.closest(".rail") === inRail) ||
    matches[0] ||
    get("main")
  ).focus({ preventScroll: true });
}
function refresh(act, value) {
  const inRail = !!document.activeElement?.closest(".rail");
  render();
  if (act) focusAction(act, value, inRail);
}
function notify(msg) {
  clearTimeout(toastClock);
  get("toast").innerHTML = toastMarkup(msg);
  get("toast").hidden = false;
  toastClock = setTimeout(() => (get("toast").hidden = true), 6000);
}
function dialog(title, body) {
  const d = get("dialog");
  if (!d.open) lastAnchor = document.activeElement;
  d.innerHTML =
    '<div class="split"><h2 id="dialogtitle">' +
    esc(title) +
    "</h2>" +
    iconbtn("close", "Close dialog", "close") +
    "</div>" +
    body;
  if (!d.open) d.showModal();
  d.querySelector("input,button,a,select")?.focus();
}
function dismiss() {
  get("dialog").close();
  if (lastAnchor?.isConnected) lastAnchor.focus();
}
function closeMenu(returnFocus = false) {
  get("menu").hidden = true;
  if (menuAnchor) menuAnchor.setAttribute("aria-expanded", "false");
  if (returnFocus && menuAnchor?.isConnected) menuAnchor.focus();
}
function menu(anchor, choices, x, y) {
  closeMenu();
  menuAnchor = anchor;
  menuChoices = choices;
  anchor.setAttribute("aria-expanded", "true");
  const box = get("menu");
  box.innerHTML = choices
    .map(
      ([label], i) =>
        '<button role="menuitem" data-act="choose" data-value="' +
        i +
        '">' +
        esc(label) +
        "</button>",
    )
    .join("");
  box.hidden = false;
  const rect = anchor.getBoundingClientRect();
  const w = box.offsetWidth,
    h = box.offsetHeight;
  box.style.left =
    Math.max(4, Math.min(x ?? rect.left, innerWidth - w - 4)) + "px";
  box.style.top =
    Math.max(4, Math.min(y ?? rect.bottom, innerHeight - h - 4)) + "px";
  box.querySelector("button").focus();
}
function invite() {
  dialog(
    "Invite person",
    '<form id="invite-form" class="stack"><p class="hint">Preview an invitation to this workspace. The role determines its initial scope.</p>' +
      field(
        "Display name",
        "invite-name",
        "",
        'required maxlength="80" autocomplete="off"',
      ) +
      '<label class="field">Role<select id="invite-role">' +
      options(["Viewer", "Developer"], "Viewer") +
      "</select></label>" +
      facts([["Scope", "Workspace"]]) +
      '<div class="actions">' +
      btn("Cancel", "close") +
      '<button class="btn primary" type="submit">Create invitation</button></div></form>',
  );
  get("invite-name").focus();
}
function chooseGroup(k) {
  accessGroup = k;
  searchTerm = "";
  sortIndex = 0;
  sortAsc = true;
  refresh("access-menu");
}
function inspectIdentity(name, bindings = false) {
  const row = Object.values(groups)
    .flat()
    .find((r) => r[0] === name);
  if (!row) return;
  dialog(
    bindings ? "Role bindings" : name,
    facts([
      ["Identity", row[0]],
      ["Effective role", row[1]],
      ["Scope", row[2]],
      ["Status", row[3]],
      [
        "Binding source",
        name === "Jon Bell" ? "Release engineering" : "Direct binding",
      ],
    ]),
  );
}
function nodeDialog() {
  dialog(
    nodes[opNode][0] + " · " + nodes[opNode][1],
    facts(nodeFacts[opNode]) +
      (opNode === "source"
        ? '<div class="actions">' +
          btn("Open task", "", {
            href: taskUrl(cards.find((c) => c.id === "4060")),
          }) +
          "</div>"
        : ""),
  );
}
function handle(act, v, b) {
  switch (act) {
    case "nav":
      dialog(
        "Navigation",
        '<div class="navdialog drawer stack-lg">' +
          nav() +
          outlineView() +
          "</div>",
      );
      break;
    case "projects":
      menu(
        b,
        Object.entries(projects).map(([id, [n, , code]]) => [
          n + " · " + code,
          () => (location.href = url(page, { project: id })),
        ]),
      );
      break;
    case "needs":
      location.href = url("needs");
      break;
    case "theme": {
      const next =
        document.documentElement.dataset.studioTheme === "dark"
          ? "light"
          : "dark";
      theme(next);
      try {
        localStorage.setItem("studio-prototype-theme", next);
      } catch {}
      break;
    }
    case "usage":
      dialog(
        v + " usage",
        facts([
          ["Window", "5 hours"],
          [
            "Used",
            { Codex: "38%", Claude: "64%", Gemini: "12%", Copilot: "21%" }[v],
          ],
          ["Observed", "10:42 UTC"],
        ]),
      );
      break;
    case "close":
      dismiss();
      break;
    case "choose": {
      const go = menuChoices[Number(v)][1];
      closeMenu(true);
      go();
      break;
    }
    case "level":
      level = v;
      refresh(act, v);
      break;
    case "filter":
      menu(b, [
        ["Dispatch & review", () => handle("lane", "core")],
        ["Full workflow · " + jobs.length, () => handle("lane", "all")],
        ...laneEntries().map(([k, l, n]) => [
          l + " · " + n,
          () => handle("lane", k),
        ]),
      ]);
      break;
    case "lane":
      laneFilter = v;
      refresh("filter");
      break;
    case "jump": {
      const t = get(v);
      if (t) {
        t.scrollIntoView({ block: "start" });
        t.tabIndex = -1;
        t.focus({ preventScroll: true });
      }
      break;
    }
    case "node":
      opNode = v;
      refresh("node", v);
      break;
    case "opzoom":
      opZoom = v;
      refresh(act, v);
      break;
    case "inspect":
      nodeDialog();
      break;
    case "run":
      runNumber = Number(v.slice(-1));
      refresh(act, v);
      break;
    case "evidence":
      dialog(
        v === "0" ? "Branch diff" : "Results inventory",
        facts(
          v === "0"
            ? [
                ["Task", key(selected)],
                ["Run", String(runNumber)],
                ["Base", "develop"],
                ["Reviewed head", runNumber === 1 ? "4ad9220" : "3c8f2d1"],
                ["Changed files", runNumber === 1 ? "2 files" : "3 files"],
              ]
            : [
                ["Review material", "Branch diff and results/"],
                ["Evidence file", "results/status.md"],
                ["Run reference", runNumber === 1 ? "Missing" : "Run #2"],
                [
                  "Review finding",
                  runNumber === 1 ? "1 blocking" : selected.reason,
                ],
              ],
        ),
      );
      break;
    case "access-tab":
      tab = v;
      accessGroup = groupKeys()[0];
      searchTerm = "";
      refresh(act, v);
      break;
    case "access-menu":
      menu(
        b,
        groupKeys().map((k) => [
          k + " · " + groups[k].length,
          () => chooseGroup(k),
        ]),
      );
      break;
    case "group":
      chooseGroup(v);
      break;
    case "sort": {
      const i = Number(v);
      sortAsc = sortIndex === i ? !sortAsc : true;
      sortIndex = i;
      refresh(act, v);
      break;
    }
    case "row":
      if (b.dataset.kind === "env") {
        menu(b, [
          [
            "Inspect environment",
            () => {
              opNode = v.toLowerCase();
              render();
              nodeDialog();
            },
          ],
        ]);
      } else {
        menu(b, [
          ["Inspect identity", () => inspectIdentity(v)],
          ["View bindings", () => inspectIdentity(v, true)],
        ]);
      }
      break;
    case "invite":
      invite();
      break;
    case "demo":
      notify("Action completed.");
      break;
    case "sample-menu":
      menu(b, [
        ["Inspect identity", () => inspectIdentity("Mira Chen")],
        ["View bindings", () => inspectIdentity("Mira Chen", true)],
      ]);
      break;
    case "sample-inspect":
      inspectIdentity("Mira Chen");
      break;
    case "sample-bindings":
      inspectIdentity("Mira Chen", true);
      break;
    case "demo-outline":
      demoSection = v;
      refresh(act, v);
      break;
    case "demo-tab":
      demoTab = v;
      refresh(act, v);
      break;
    case "demo-toast":
      notify("Role binding saved.");
      break;
    case "sample-dismiss":
      b.closest(".toast").hidden = true;
      break;
    case "dismiss-toast":
      get("toast").hidden = true;
      break;
    case "usage-tip":
      dialog("Usage window", "<p>Quota used in the past five hours.</p>");
      break;
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!get("menu").contains(e.target) && !get("menu").hidden) closeMenu();
  if (!b) return;
  if (b.tagName === "BUTTON") e.preventDefault();
  if (b.closest(".navdialog") && !b.matches("a")) dismiss();
  handle(b.dataset.act, b.dataset.value, b);
});
document.addEventListener("input", (e) => {
  if (e.target.id === "access-search") {
    searchTerm = e.target.value;
    get("access-grid").innerHTML = accessTable();
  }
  if (e.target.id === "demo-id") {
    const invalid = !/^[a-z0-9-]+$/.test(e.target.value);
    e.target.setAttribute("aria-invalid", invalid);
    get("field-error").hidden = !invalid;
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "invite-form") return;
  e.preventDefault();
  const name = get("invite-name").value.trim();
  if (!name) {
    get("invite-name").setCustomValidity("Enter a display name.");
    get("invite-name").reportValidity();
    get("invite-name").setCustomValidity("");
    return;
  }
  groups.People.push([name, get("invite-role").value, "Workspace", "Invited"]);
  dismiss();
  if (page === "access") {
    tab = "Directory";
    accessGroup = "People";
    searchTerm = "";
    refresh("invite");
  }
  notify("Invitation created for " + name + ".");
});
document.addEventListener("contextmenu", (e) => {
  const a = e.target.closest("[data-card]");
  if (!a) return;
  e.preventDefault();
  const c = jobs.find((c) => c.id === a.dataset.card);
  menu(
    a,
    [
      ["Open task", () => (location.href = taskUrl(c))],
      [
        "Inspect owner",
        () =>
          dialog(
            c.owner,
            facts([
              ["Card", key(c)],
              ["Area", c.area],
              ["Owner", c.owner],
            ]),
          ),
      ],
    ],
    e.clientX || undefined,
    e.clientY || undefined,
  );
});
document.addEventListener("keydown", (e) => {
  const box = get("menu");
  if (!box.hidden) {
    const items = [...box.querySelectorAll("button")],
      i = items.indexOf(document.activeElement);
    if (e.key === "Escape") {
      closeMenu(true);
      e.preventDefault();
    }
    if (e.key === "Tab") closeMenu(true);
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      items[
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? items.length - 1
            : (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
              items.length
      ].focus();
    }
  }
  const t = e.target.closest('[role="tab"]');
  if (t && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
    e.preventDefault();
    const all = [...t.parentNode.children],
      i = all.indexOf(t);
    all[
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? all.length - 1
          : (i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length
    ].click();
  }
  if (
    e.target.closest("[data-card]") &&
    (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10"))
  ) {
    e.preventDefault();
    e.target.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
    );
  }
});
get("dialog").addEventListener("click", (e) => {
  if (e.target === get("dialog")) {
    const r = get("dialog").getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dismiss();
  }
});
get("main").addEventListener("scroll", () => {
  if (!get("menu").hidden) closeMenu();
});

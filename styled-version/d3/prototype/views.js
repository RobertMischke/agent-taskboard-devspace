const activeLanes = () =>
  lanes.filter((l) => records.some((c) => c.lane === l));
const showCards = () =>
  records.filter(
    (c) =>
      (S.filter === "All lanes" || c.lane === S.filter) &&
      (S.scope === "All stages" ||
        stageLanes[stageNames.indexOf(S.scope)]?.includes(c.lane)),
  );
const selector = () =>
  `<div class="zoom" aria-label="Board zoom" role="group">${["Flow", "Compact", "Cards"].map((z, i) => `<button ${act("zoom", z)} class="${S.zoom === z ? "selected" : ""}" aria-pressed="${S.zoom === z}">${icon(["flow", "compact", "cards"][i])}${z}</button>`).join("")}</div>`;
function board() {
  const cards = showCards(),
    ls = activeLanes().filter((l) => cards.some((c) => c.lane === l));
  return (
    head(
      "Project board",
      `${projects[project]} · ${records.length} cards across ${activeLanes().length} lanes`,
      btn("Fit canvas", "fit", "", "scope"),
    ) +
    flowGraphic() +
    `<nav class="laneoutline" aria-label="Lane outline"><span class="cap">Lanes</span>${[
      "Backlog",
      "Ready",
      "Running",
      "Auto review",
      "Human review",
      "Escalated",
      "Completed",
    ]
      .filter((l) => activeLanes().includes(l))
      .map(
        (l) =>
          `<button ${act("frame", l)} aria-pressed="${S.filter === l}">${dot(tone[l] || "neutral")}${l} <span class="num">${records.filter((c) => c.lane === l).length}</span></button>`,
      )
      .join(
        "",
      )}</nav><section><div class="section-head boardtools"><h2>Board canvas <span class="count">${cards.length}</span></h2><div class="actions">${selector()}${ib("Filter lanes", "filter", "filter")}</div></div>${S.filter !== "All lanes" || S.scope !== "All stages" ? `<div class="filterline">${btn(esc(S.filter === "All lanes" ? S.scope : S.filter), "reset", "", "x", "tight")}</div>` : ""}${
      S.zoom === "Flow"
        ? `<div class="maplist">${ls
            .map((l) => {
              let a = cards.filter((c) => c.lane === l);
              return `<button class="maprow" ${act("frame", l)}><b>${dot(tone[l] || "neutral")} ${l}</b><span><strong>${a.length} ${a.length === 1 ? "card" : "cards"}</strong> · ${a[0].key}</span>${icon("right")}</button>`;
            })
            .join("")}</div>`
        : `<div class="lanes ${S.zoom === "Compact" ? "compact" : ""}">${ls
            .map(
              (l) =>
                `<section class="lane" aria-label="${l}"><div class="lanehead">${dot(tone[l] || "neutral")} ${l}<span class="count">${cards.filter((c) => c.lane === l).length}</span></div>${cards
                  .filter((c) => c.lane === l)
                  .map(taskCard)
                  .join("")}</section>`,
            )
            .join("")}</div>`
    }</section>`
  );
}
const grade = (c) => ["Pass", "Integrated"].includes(c.state);
const integration = (c) =>
  c.state === "Integrated"
    ? "Integrated"
    : c.state === "Escalated"
      ? "Blocked"
      : c.state === "Pass"
        ? "Awaiting acceptance"
        : "Not started";
const progress = (c) =>
  c.state === "Integrated"
    ? 4
    : c.state === "Pass"
      ? 3
      : ["Auto review", "Escalated"].includes(c.state)
        ? 3
        : c.state === "Running"
          ? 1
          : 0;
const pipeline = (c) =>
  `<div class="stepbar" role="img" aria-label="${progress(c)} completed stages">${["Prepare", "Core", "Review", "Integrate"].map((_, i) => `<span class="${i < progress(c) ? "done" : i === progress(c) ? "here" : ""}"></span>`).join("")}</div><div class="steps"><span>Prepare</span><span>Core</span><span>Review</span><span>Merge</span></div>`;
const evidence = (c) =>
  c.key === "AGT-4029"
    ? `<div class="stack">${[
        [
          "file",
          "access-pilot.spec.ts",
          "Playwright · People, accounts, runners and keyboard focus",
        ],
        [
          "layers",
          "access-pilot.fixture.ts",
          "Mocked installation · six people and three groups",
        ],
        [
          "shield",
          "access-page-pilot.md",
          "Reviewed patterns · outline, grid, detail and confirmation",
        ],
      ]
        .map(
          ([i, n, v]) =>
            `<div class="evidence"><span class="idicon">${icon(i)}</span><div><b>${n}</b><p class="caption">${v}</p></div></div>`,
        )
        .join("")}</div>`
    : grade(c)
      ? `<div class="evidence"><span class="idicon">${icon("file")}</span><div><b>Review summary</b><p class="caption">Branch diff and results inventory checked</p></div></div>`
      : empty(
          "Review evidence pending",
          "Evidence appears when Remote Review completes.",
        );
function detailPage() {
  let c = S.card;
  return (
    head(
      c.title,
      `${c.key} · ${projects[project]} · ${c.lane}`,
      btn("Board", "go", "board", "board"),
    ) +
    `<div class="tagline">${chip(state(c.state))}${cli(c.cli)}<span class="micro">Updated ${c.at} UTC</span></div>` +
    `<section class="decision"><div class="cap">Review verdict</div><h2>${grade(c) ? "Passed remote review" : c.lane === "Auto review" ? "Review in progress" : "Awaiting review evidence"}</h2><p>${grade(c) ? "The reviewer checked the branch diff against the card scope and the collected result files." : esc(c.reason)}</p></section>` +
    `<section>${sec("Run record", tabs(["Timeline", "Evidence", "Integration"], S.tab, "tab"))}${
      S.tab === "Timeline"
        ? tl(cardEvents(c))
        : S.tab === "Evidence"
          ? evidence(c)
          : `<div class="stack">${chip(state(integration(c), c.state === "Integrated" ? "success" : "neutral"))}${facts(
              [
                ["Branch", `<code>work/${c.key}</code>`],
                ["Target", "develop"],
                [
                  "Gate",
                  c.state === "Integrated"
                    ? "Pushed and verified"
                    : c.state === "Escalated"
                      ? "Release busy worktree"
                      : "Owner acceptance required",
                ],
              ],
            )}</div>`
    }</section>` +
    block(
      "Integration state",
      `<div class="flex between">${state(integration(c), c.state === "Escalated" ? "danger" : c.state === "Integrated" ? "success" : "neutral")}<span class="micro">work/${c.key} → develop</span></div>${pipeline(c)}`,
    )
  );
}
const accessColumns = [
  ["name", "Identity", "identitycol"],
  ["role", "Role", "minorcol"],
  ["state", "State", ""],
  ["scope", "Scope", "minorcol"],
];
const groupIcon = (grp) =>
  ({
    People: "user",
    Groups: "users",
    "Service accounts": "terminal",
    Runners: "machine",
  })[grp];
function directoryGrid(data) {
  return grid(
    S.group,
    accessColumns,
    sorted(data).map((r) => ({
      id: r.id,
      cells: [
        `<span class="flex"><span class="avatar">${S.group === "People" ? initials(r.name) : icon(groupIcon(S.group))}</span><span class="grow truncate"><strong class="truncate">${esc(r.name)}</strong><small class="truncate">${esc(r.sub)}</small></span></span>`,
        esc(r.role),
        state(r.state),
        esc(r.scope),
      ],
    })),
    S.entry?.id,
    "entry",
  );
}
function accessPage() {
  const groups = Object.keys(directory);
  const dd = directory[S.group];
  return (
    head(
      "Access",
      "Manage identities and their effective roles across the installation.",
      "",
      "Installation",
    ) +
    `<section>${sec("Directory")} ${outline(
      groups,
      groups.map((g) => directory[g].length),
      S.group,
      "group",
    )}</section><section>${sec(`${S.group} <span class="count">${dd.length}</span>`, S.group === "People" ? btn("Invite person", "invite", "", "plus", "primary") : "")}${directoryGrid(dd)}</section>` +
    `<details class="adv"><summary>Operator authority &amp; audit</summary><div class="stack">${facts(
      [
        ["Standing grants", "1 project-scoped grant"],
        ["Elevated sessions", "0 active"],
        ["Pending approvals", "0 requests"],
      ],
    )}<div class="evidence"><span class="idicon">${icon("key")}</span><div class="grow"><strong>Operator agent · PROJ-002</strong><p class="caption">Board operations · grant expires 30 Nov 2026</p></div>${btn("Inspect", "findEntry", "Service accounts|releasebot", "panel")}</div><p class="caption">Last authority change · 23 Nov, 09:00 UTC · Jonas Weber renewed the project grant.</p></div></details>`
  );
}
function operationsPage() {
  const hh = relevantHosts();
  return (
    head(
      "Operations",
      "Installation topology, runner capacity and current claims.",
      "",
      "Installation",
    ) +
    hostGraphic() +
    `<section>${sec('Host inventory <span class="count">3</span>', `<span class="micro">Heartbeat · UTC</span>`)}${grid(
      "Host inventory",
      [
        ["name", "Host", "identitycol"],
        ["slots", "Slots", "minorcol"],
        ["state", "State", ""],
        ["rtt", "Round trip", "minorcol"],
      ],
      sorted(hh).map((h) => ({
        id: h.id,
        cells: [
          `<strong>${h.name}</strong><small>${h.role}</small>`,
          h.slots,
          state(h.state),
          h.rtt,
        ],
      })),
      S.host.id,
      "host",
    )}</section>` +
    `<section>${sec("Current claims")}<div class="stack">${
      hh
        .filter((h) => h.state === "Busy")
        .map(
          (h) =>
            `<button class="evidence" ${act("inspectClaim", h.run)}>${icon("terminal")}<strong>${h.run}</strong><span>${h.service}</span><span class="micro">${h.name}</span>${icon("right")}</button>`,
        )
        .join("") ||
      empty("No active claims", "The registered hosts are ready to claim work.")
    }</div></section>`
  );
}
function attentionPage() {
  return (
    head("Needs you", `${attention.length} items need an operator decision.`) +
    `<section>${sec("Decision queue", `<span class="micro">${project} / ${attention.length} items</span>`)}${attention.map((c) => `<article class="attentionrow ${S.card === c ? "current-row" : ""}"><span class="idicon">${icon(c.state === "Pass" ? "shield" : "alert")}</span><div class="grow"><div class="tagline"><span class="key">${c.key}</span>${state(c.lane)}</div><h3>${c.title}</h3><p>${c.reason}</p></div>${btn("Inspect", "card", c.key, "panel")}</article>`).join("")}</section>`
  );
}
function workspacePage() {
  return (
    head(
      "Workspace",
      `${projects[project]} · Project overview`,
      btn("Open board", "go", "board", "board", "primary"),
    ) +
    flowGraphic() +
    `<section>${sec("Recent cards", `<span class="cap">Last activity · UTC</span>`)}${[
      ...records,
    ]
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 4)
      .map(
        (c) =>
          `<div class="attentionrow"><span class="idicon">${icon("file")}</span><div class="grow"><span class="key">${c.key}</span><h3>${c.title}</h3><span class="micro">${c.at} · ${c.lane}</span></div>${btn("Inspect", "card", c.key, "panel")}</div>`,
      )
      .join("")}</section>`
  );
}
const catalog = ["Controls", "Data", "Navigation", "Feedback", "Workbench"];
const specimen = (n, body, wide = false) =>
  `<article class="specimen ${wide ? "wide" : ""}"><h3>${n}</h3>${body}</article>`;
const sample = (name, html) =>
  `<div class="sample"><small>${name}</small>${html}</div>`;
function catalogPage() {
  let body = "";
  if (S.section === "Controls")
    body =
      specimen(
        "Buttons",
        `<div class="actions">${btn("Primary", "demo", "Primary action", "plus", "primary")}${btn("Secondary", "demo", "Secondary action")}${btn("Destructive", "confirm", "", "", "danger")}${btn("Pressed", "toggleSample", "", "", "is-pressed", 'aria-pressed="true"')}${btn("Disabled", "demo", "", "", "", "disabled")}${btn("Saving…", "demo", "", "clock", "", 'disabled aria-busy="true"')}</div><p class="caption">Tab to focus. Hold a button to see its pressed state.</p>`,
      ) +
      specimen(
        "Chips",
        `<div class="actions">${["Ready", "Running", "Waiting", "Parked", "Escalated", "Pass", "Integrated"].map((z) => chip(state(z))).join("")}${["Codex", "Claude", "Gemini"].map((z) => chip(cli(z))).join("")}</div>`,
      ) +
      specimen(
        "Form fields",
        field("Display name", "display", 'placeholder="Full name"') +
          field(
            "Account name",
            "invalid",
            'aria-invalid="true" aria-describedby="name-error"',
            "deploy bot",
          ) +
          '<small id="name-error" class="tone-danger">Use a hyphen in place of a space.</small>' +
          field("Workspace", "workspace", "readonly", "Agent Studio") +
          field("Managed identity", "managed", "disabled", "Enrolled runner") +
          '<label class="field">Role<select><option>Developer</option><option>Viewer</option></select></label>',
      ) +
      specimen(
        "Tooltip",
        `<div class="tooltip-wrap">${btn("Integration target", "tip", "", "branch", "", 'aria-describedby="tip-example"')}<span role="tooltip" id="tip-example" class="tip">Target branch: develop</span></div><p class="caption">Hover or focus to read the branch name.</p>`,
      );
  if (S.section === "Data")
    body =
      specimen(
        "Data grid",
        tabs(["Rows", "Loading", "Empty", "Error"], S.gridState, "gridState") +
          (S.gridState === "Rows"
            ? directoryGrid(directory.People.slice(0, 3))
            : S.gridState === "Empty"
              ? empty(
                  "No matching identities",
                  "Choose Rows to restore the sample.",
                )
              : S.gridState === "Loading"
                ? '<div role="status" class="evidence">' +
                  icon("clock") +
                  " Loading identities…</div>"
                : '<div class="evidence">' +
                  state("Directory unavailable", "danger") +
                  btn("Retry", "gridState", "Rows") +
                  "</div>"),
        true,
      ) +
      specimen(
        "Context menu",
        menuItems([
          ["Inspect identity", "entry", "mara", "panel"],
          ["View role binding", "entry", "jonas", "key"],
          ["Revoke owner", "demo", "", "shield", true],
        ]) +
          `<p class="caption">Use a row’s actions button to open the floating menu.</p>`,
      ) +
      specimen(
        "Empty state",
        empty(
          "No enrollment codes",
          "New codes appear here until a runner claims them.",
        ),
      );
  if (S.section === "Navigation")
    body =
      specimen(
        "Tabs",
        tabs(["Timeline", "Evidence", "Integration"], S.tab, "tab") +
          `<p class="caption">${{ Timeline: "Run events in time order.", Evidence: "Review artefacts for this run.", Integration: "Branch and delivery status." }[S.tab]}</p>`,
      ) +
      specimen(
        "Outline / side navigation",
        outline(
          Object.keys(directory),
          Object.values(directory).map((a) => a.length),
          S.group,
          "sampleGroup",
        ) + `<p class="caption">${esc(S.group)} selected</p>`,
      ) +
      specimen(
        "Command palette",
        btn("Find a command", "palette", "", "command") +
          '<p class="caption">Ctrl K or ⌘ K to open. Arrow keys select a result.</p>',
      ) +
      specimen("Inspector", btn("Inspect a card", "card", S.card.key, "panel"));
  if (S.section === "Feedback")
    body =
      specimen(
        "Dialog",
        `<p>Confirm a change before applying it to the sample.</p>${btn("Open dialog", "confirm", "", "external")}`,
      ) +
      specimen(
        "Toast",
        `<div class="actions">${btn("Success", "demo", "Changes saved", "check")}${btn("Error", "error", "", "alert")}${btn("With undo", "undoDemo", "", "clock")}</div>`,
      ) +
      specimen(
        "Status indicator",
        `<div class="actions">${["Ready", "Busy", "Invited", "Integrated", "Escalated", "Human review"].map((l) => state(l)).join("")}</div>`,
      ) +
      specimen(
        "Dialog state",
        S.removed
          ? "<strong>Sample binding removed</strong>"
          : "<strong>Developer binding present</strong>",
      );
  if (S.section === "Workbench")
    body =
      specimen("Task card", taskCard(S.card)) +
      specimen("Pipeline progress", pipeline(S.card)) +
      specimen("Event timeline", tl(cardEvents(S.card))) +
      specimen("Execution map", flowGraphic(), true);
  return (
    head(
      "Components",
      "Shared workbench controls, states and keyboard behaviour.",
      "",
      "Design system",
    ) +
    outline(catalog, null, S.section, "section") +
    `<section>${sec(S.section)}<div class="specgrid">${body}</div></section>`
  );
}
const views = {
  board,
  workspace: workspacePage,
  detail: detailPage,
  operations: operationsPage,
  access: accessPage,
  attention: attentionPage,
  components: catalogPage,
};
function inspector() {
  if (S.detailKind === "host") {
    const h = relevantHosts().find((x) => x.id === S.host.id);
    return (
      `<div class="idblock"><div class="identity"><span class="idicon">${icon("machine")}</span><span class="cap">Runner host</span></div><h2 class="inspect-title">${h.name}</h2>${state(h.state)}</div>` +
      block(
        "Runtime",
        facts([
          ["Role", h.role],
          ["Occupied slots", h.slots],
          ["Memory", h.memory],
          ["Round trip", h.rtt],
          ["Last heartbeat", h.beat + " UTC"],
        ]),
      ) +
      block(
        "Claim",
        h.state === "Busy"
          ? btn(h.run, "inspectClaim", h.run, "file")
          : empty("No active run", "Available for a stage deployment."),
      ) +
      block("Capability", chip(esc(h.service)))
    );
  }
  if (S.detailKind === "entry") {
    const r = S.entry;
    return (
      `<div class="idblock"><div class="identity"><span class="idicon">${icon(groupIcon(S.group))}</span><span class="cap">${esc(S.group)}</span></div><h2 class="inspect-title">${esc(r.name)}</h2><p class="micro">${esc(r.sub)}</p>${state(r.state)}</div>` +
      block(
        "Effective role",
        facts([
          ["Role", r.role],
          ["Scope", r.scope],
          ["Binding", r.id === "mara" ? "Bootstrap" : "Direct assignment"],
        ]),
      ) +
      block("Credential & membership", `<p>${esc(r.fact)}</p>`)
    );
  }
  if (S.detailKind === "system")
    return (
      `<div class="idblock"><span class="idicon">${icon("shapes")}</span><span class="cap">Component library</span><h2 class="inspect-title">${S.section}</h2><p class="caption">Interact with a specimen to inspect its behaviour.</p></div>` +
      block(
        "Appearance",
        facts([
          ["Theme", document.documentElement.dataset.studioTheme],
          ["Focus ring", "2 px"],
          ["Motion", "140 ms"],
        ]),
      ) +
      block(
        "Keyboard",
        facts([
          ["Command palette", "Ctrl / ⌘ K"],
          ["Close overlay", "Esc"],
          ["Next control", "Tab"],
        ]),
      )
    );
  const c = S.card;
  return (
    `<div class="idblock"><div class="identity"><span class="idicon">${icon("file")}</span><span class="cap">Task card</span></div><span class="key">${c.key}</span><h2 class="inspect-title">${esc(c.title)}</h2><div class="tagline">${chip(state(c.state))}</div>${page === "detail" ? "" : btn("Open card detail", "openCard", c.key, "external", "primary")}</div>` +
    block(
      "Properties",
      facts([
        ["Project", project],
        ["Lane", c.lane],
        ["CLI", cli(c.cli)],
        ["Owner", esc(c.owner)],
        ["Updated", c.at + " UTC"],
      ]),
    ) +
    block(
      "Pipeline",
      pipeline(c) + `<span class="caption">${esc(c.reason)}</span>`,
    ) +
    block("Recent activity", tl(cardEvents(c).slice(0, 2)))
  );
}

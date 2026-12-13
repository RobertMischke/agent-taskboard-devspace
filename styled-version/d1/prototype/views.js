let level = "Working",
  laneFilter = "core",
  accessGroup = "People",
  sortAsc = true,
  sortIndex = 0,
  searchTerm = "",
  tab = "Directory",
  opNode = "develop",
  opZoom = "Working",
  demoTab = "Overview",
  runNumber = 2;
const bandRuns = [
  [
    "Codex",
    [
      [1, 13],
      [20, 8],
      [38, 22],
      [73.33, 26.67],
    ],
  ],
  [
    "Claude",
    [
      [0, 11],
      [16, 21],
      [45, 9],
      [61, 25],
    ],
  ],
  [
    "Gemini",
    [
      [7, 18],
      [34, 13],
      [58, 9],
    ],
  ],
  [
    "Copilot",
    [
      [0, 5],
      [14, 15],
      [42, 16],
    ],
  ],
];
function liveRun() {
  const c = jobs.find((c) => c.state === "Running");
  return (
    '<div class="runread"><div class="label">Current run</div>' +
    (c
      ? '<div class="row"><strong class="runclock">16<span> min</span></strong>' +
        status("Running", "running") +
        '</div><a class="runlink" href="' +
        taskUrl(c) +
        '">' +
        key(c) +
        " " +
        icon("arrow") +
        '</a><span class="meta">runner-linux-01</span>'
      : '<strong>Slot available</strong><span class="meta">Awaiting pickup</span>') +
    "</div>"
  );
}
function activity() {
  return (
    '<section class="band activityband"><div><div class="band-title"><h2 class="row">' +
    icon("pulse") +
    'Runner activity</h2><span class="meta">Execution intervals · UTC</span></div><div class="activity">' +
    bandRuns
      .map(
        ([n, spans]) =>
          cli(n) +
          '<div class="track cli-' +
          n.toLowerCase() +
          '" role="img" aria-label="' +
          n +
          " execution intervals, " +
          spans.length +
          ' runs"><div class="ticks">' +
          "<i></i>".repeat(7) +
          "</div>" +
          spans
            .map(
              ([x, w]) =>
                '<i class="runbar" style="--from:' +
                x +
                "%;--span:" +
                w +
                '%"></i>',
            )
            .join("") +
          "</div>",
      )
      .join("") +
    '<div class="meta">Workspace</div><div class="axis meta"><span>09:42</span><span>10:02</span><span>10:22</span><span>10:42</span></div></div></div>' +
    liveRun() +
    "</section>"
  );
}
function laneEntries(keys = laneOrder) {
  return keys.map((k) => [
    k,
    lanes[k][0],
    jobs.filter((c) => c.lane === k).length,
    lanes[k][1],
  ]);
}
function visibleLanes() {
  return laneFilter === "core"
    ? coreLanes
    : laneFilter === "all"
      ? laneOrder
      : [laneFilter];
}
function laneScope() {
  return laneFilter === "core"
    ? "Dispatch & review"
    : laneFilter === "all"
      ? "All lanes"
      : lanes[laneFilter][0];
}
function board() {
  const visible = jobs.filter((c) => visibleLanes().includes(c.lane));
  const action = needs.length
    ? btn("Open next review", "", {
        primary: true,
        after: "arrow",
        href: taskUrl(jobs.find((c) => c.lane === "review") || needs[0]),
      })
    : "";
  return (
    heading(
      "Task board",
      "Execution and review across the project workflow.",
      action,
    ) +
    activity() +
    '<div class="sectionhead board-tools"><div class="row"><h2>Workflow</h2><span class="meta">' +
    visible.length +
    ' cards</span></div><div class="actions">' +
    seg(["Compact", "Working", "Detail"], level, "level", "Card detail level") +
    btn(laneScope(), "filter", { icon: "filter", after: "down" }) +
    '</div></div><div class="lanes level-' +
    level.toLowerCase() +
    '">' +
    laneEntries(visibleLanes())
      .map(
        ([k, label, n, tone]) =>
          '<section class="lane"><header class="lanehead"><div class="split"><h3><i class="dot tone-' +
          tone +
          '"></i>' +
          label +
          '</h3><span class="count">' +
          n +
          '</span></div><span class="meta">' +
          lanes[k][2] +
          '</span></header><div class="cards">' +
          (jobs
            .filter((c) => c.lane === k)
            .map(card)
            .join("") || empty("Lane clear", "No cards here.")) +
          "</div></section>",
      )
      .join("") +
    '</div><div class="split boardfoot"><span class="meta">Snapshot · 10:42 UTC</span><div class="row"><span class="meta">' +
    laneScope() +
    '</span><div class="mapgrid" aria-hidden="true">' +
    laneEntries()
      .map(
        ([k]) =>
          '<i class="' + (visibleLanes().includes(k) ? "on" : "") + '"></i>',
      )
      .join("") +
    "</div></div></div>"
  );
}
function detail() {
  const c = selected,
    settled = ["accepted", "archive"].includes(c.lane),
    reviewed = c.lane === "review" || settled,
    passed = c.state === "Pass" || settled,
    hasRun = ["progress", "escalated", "post", "incomplete"].includes(c.lane),
    round = reviewed ? runNumber : 1,
    archived = reviewed && round === 1;
  const verdict = archived
    ? "Changes requested"
    : settled
      ? "Pass"
      : reviewed
        ? c.state
        : "Awaiting review";
  const events = archived
    ? [
        ["07:10", "Pickup admitted", "The runner opened the first worktree."],
        [
          "07:16",
          "Core run completed",
          "The pipeline indexed the first evidence inventory.",
        ],
        [
          "07:25",
          "Changes requested",
          "Remote Review found an evidence reference without a run identifier.",
        ],
        ["07:32", "Reissued to Ready", "The operator requested a second run."],
      ]
    : reviewed
      ? [
          [
            settled ? "07:42" : "09:42",
            "Pickup admitted",
            "The runner opened an isolated task worktree.",
          ],
          [
            settled ? "07:46" : "09:46",
            "Core run started",
            c.cli + " picked up the reviewed branch.",
          ],
          [
            settled ? "07:54" : "09:54",
            "Evidence collected",
            "The pipeline indexed the branch diff and results inventory.",
          ],
          [
            c.time,
            settled ? c.state : "Remote Review delivered",
            c.reason + ".",
          ],
        ]
      : hasRun
        ? [
            [
              c.state === "Parked"
                ? "09:24"
                : c.lane === "progress"
                  ? "10:25"
                  : c.lane === "incomplete"
                    ? "09:55"
                    : "10:10",
              "Preparation started",
              "Runner admission recorded for " + key(c) + ".",
            ],
            [c.time, c.state, c.reason + "."],
          ]
        : [[c.time, c.state, c.note]];
  const stages = reviewed
    ? [
        ["Prepare", "4 min", "neutral"],
        ["Execute", "8 min", "info"],
        ["Review", verdict, "review"],
        [
          "Integrate",
          archived ? "Superseded" : settled ? "Integrated" : "Pending",
          "neutral",
        ],
      ]
    : [
        ["Prepare", hasRun ? "Complete" : c.state, "neutral"],
        ["Execute", c.state, c.lane === "progress" ? "running" : "neutral"],
        ["Review", "Pending", "neutral"],
        ["Integrate", "Pending", "neutral"],
      ];
  return (
    heading(
      c.title,
      key(c) + " · " + lanes[c.lane][0] + " · " + c.area,
      btn("Back to board", "", { href: url("board") }),
      "Task detail",
    ) +
    '<div class="band stack" id="pipeline"><div class="split"><h2>Run pipeline</h2><div class="row">' +
    cli(c.cli) +
    (reviewed
      ? seg(["Run #1", "Run #2"], "Run #" + round, "run", "Inspect run")
      : '<span class="meta">Run #1</span>') +
    '</div></div><div class="tomb">' +
    stages
      .map(
        ([n, t, s]) =>
          '<div class="stage tone-' +
          s +
          '"><strong>' +
          n +
          "</strong><small>" +
          esc(t) +
          "</small></div>",
      )
      .join("") +
    '</div></div><div class="deck below"><section id="timeline" class="part"><div class="split tracehead"><h2>Timeline</h2><span class="meta">26 NOV · UTC</span></div><ol class="protocol">' +
    events
      .map(
        ([t, h, d]) =>
          '<li><time class="meta">' +
          t +
          '</time><i class="dot"></i><div><strong>' +
          h +
          "</strong><p>" +
          esc(d) +
          "</p></div></li>",
      )
      .join("") +
    "</ol>" +
    (reviewed
      ? '<section class="part below"><h2>Review evidence</h2>' +
        ["Branch diff", "Results inventory"]
          .map(
            (label, i) =>
              '<div class="listline">' +
              icon(i ? "file" : "branch") +
              "<strong>" +
              label +
              '</strong><button class="btn" data-act="evidence" data-value="' +
              i +
              '">Inspect ' +
              icon("open") +
              "</button></div>",
          )
          .join("") +
        "</section>"
      : "") +
    '</section><div class="stack-lg"><section id="verdict" class="part stack"><div class="split"><h2>Review verdict</h2>' +
    status(verdict, stateTone(verdict), true) +
    "</div><p>" +
    esc(
      archived
        ? "The first evidence inventory omitted the run identifier. A second run superseded this result."
        : c.note,
    ) +
    "</p>" +
    facts([
      ["Reviewer", reviewed ? "Remote Review" : "Unassigned"],
      ["Round", reviewed ? round + " of 3" : "Pending"],
      [
        "Findings",
        archived
          ? "1 blocking"
          : passed
            ? "0 blocking"
            : reviewed
              ? c.reason
              : "Pending",
      ],
    ]) +
    '</section><section id="integration" class="part"><h2>Integration</h2>' +
    facts([
      ["Branch", "task/" + key(c)],
      ["Owner", c.owner],
      [
        "Reviewed head",
        archived ? "4ad9220" : reviewed ? "3c8f2d1" : "Pending",
      ],
      [
        "Integration state",
        archived
          ? "Superseded"
          : settled
            ? "Integrated"
            : passed
              ? "Awaiting acceptance"
              : reviewed
                ? "Awaiting decision"
                : "Awaiting review",
      ],
    ]) +
    "</section></div></div>"
  );
}
const nodes = {
  source: ["Task branch", "Worktree", "1 candidate", "branch"],
  integration: ["Integration", "Verification", "6 checks", "layers"],
  develop: ["Develop", "Environment", "42 ms p95", "host"],
  stable: ["Stable", "Environment", "36 ms p95", "host"],
};
const nodeFacts = {
  source: [
    ["Head", "3c8f2d1"],
    ["Task", "AGT-4060"],
    ["Isolation", "Per-task worktree"],
  ],
  integration: [
    ["Test strategy", "Post-merge"],
    ["Candidate", "3c8f2d1"],
    ["Checks", "6 of 6 passed"],
  ],
  develop: [
    ["Release head", "7ad2b8e"],
    ["Response p95", "42 ms"],
    ["Error rate", "0.04%"],
    ["Restarts", "0 in 30 days"],
  ],
  stable: [
    ["Release head", "71b059d"],
    ["Response p95", "36 ms"],
    ["Error rate", "0.01%"],
    ["Restarts", "1 in 30 days"],
  ],
};
function mapView() {
  const n = Object.entries(nodes);
  return (
    '<section class="band stack" id="path"><div class="sectionhead"><div class="row">' +
    icon("branch") +
    "<h2>Delivery path</h2></div>" +
    seg(["Overview", "Working", "Detail"], opZoom, "opzoom", "Diagram detail") +
    '</div><div class="graph"><svg class="wires wide" aria-hidden="true" viewBox="0 0 1000 220" preserveAspectRatio="none"><path d="M165 110H500 M500 110H627Q640 110 640 97V66Q640 53 653 53H835"/><path class="gated" d="M640 108V155Q640 168 653 168H835"/></svg><svg class="wires mobile" aria-hidden="true" viewBox="0 0 400 340" preserveAspectRatio="none"><path d="M200 46V144 M200 144V213Q200 225 187 225H112Q100 225 100 237V288"/><path class="gated" d="M200 213Q200 225 213 225H288Q300 225 300 237V288"/></svg><div class="graph-label map-in">' +
    (opZoom === "Overview" ? "" : "reviewed head") +
    "</div>" +
    n
      .map(
        ([id, [name, kind, value, glyph]]) =>
          '<button class="node node-' +
          id +
          '" data-act="node" data-value="' +
          id +
          '" aria-pressed="' +
          (opNode === id) +
          '"><span class="row">' +
          icon(glyph) +
          "<strong>" +
          name +
          '</strong></span><span class="meta">' +
          (opZoom === "Overview" ? "" : kind + " · ") +
          value +
          "</span>" +
          (opZoom === "Detail"
            ? '<span class="node-detail meta">' +
              nodeFacts[id][0][0] +
              " · " +
              nodeFacts[id][0][1] +
              "</span>"
            : "") +
          "</button>",
      )
      .join("") +
    '</div><div class="sectionhead"><div class="chartlegend"><span class="row small"><i class="swatch tone-running"></i>Build path</span><span class="row small"><i class="swatch dashed"></i>Promotion gate</span></div><span class="meta">4 nodes · 3 links</span></div></section>'
  );
}
function operations() {
  if (project === "runner")
    return (
      heading("Operations", "Monitoring, usage and load by environment.") +
      empty(
        "No application environments",
        "Runner tools has no configured deployment targets.",
      )
    );
  return (
    heading(
      "Operations",
      "Deployment paths, runtime health and release evidence.",
      btn("Inspect environment", "inspect", { primary: true, after: "arrow" }),
    ) +
    mapView() +
    '<div class="deck below"><section class="part"><div class="sectionhead"><h2>Environment health</h2><span class="meta">Last 30 days</span></div>' +
    grid(
      ["Environment", "Response p95", "Restarts", "State"],
      [
        ["Develop", "42 ms", "0", "Healthy"],
        ["Stable", "36 ms", "1", "Healthy"],
      ],
      { kind: "env" },
    ) +
    '</section><section class="part"><div class="split"><h2>' +
    nodes[opNode][0] +
    '</h2><span class="meta">Selected node</span></div>' +
    facts(nodeFacts[opNode]) +
    "</section></div>"
  );
}
function grid(headers, rows, { kind = "person", sort = true } = {}) {
  const indexed = rows.map((r) => r.slice());
  if (sort)
    indexed.sort(
      (a, b) =>
        String(a[sortIndex] || "").localeCompare(
          String(b[sortIndex] || ""),
          undefined,
          { numeric: true },
        ) * (sortAsc ? 1 : -1),
    );
  return (
    '<div class="tablewrap"><table class="grid"><thead><tr>' +
    headers
      .map(
        (h, i) =>
          '<th scope="col" class="' +
          (i === 2 ? "optional" : "") +
          '" ' +
          (sort && i === sortIndex
            ? 'aria-sort="' + (sortAsc ? "ascending" : "descending") + '"'
            : "") +
          ">" +
          (sort
            ? '<button data-act="sort" data-value="' +
              i +
              '">' +
              esc(h) +
              (i === sortIndex ? (sortAsc ? " ↑" : " ↓") : " ↕") +
              "</button>"
            : esc(h)) +
          "</th>",
      )
      .join("") +
    '<th scope="col"><span class="sr">Row actions</span></th></tr></thead><tbody>' +
    indexed
      .map(
        (r) =>
          "<tr>" +
          r
            .map(
              (v, i) =>
                '<td class="' +
                (i === 2 ? "optional" : "") +
                '">' +
                (i === 0
                  ? '<div class="identity">' +
                    (kind === "person"
                      ? '<span class="avatar">' +
                        esc(
                          v
                            .split(/[ -]/)
                            .slice(0, 2)
                            .map((s) => s[0])
                            .join("")
                            .toUpperCase(),
                        ) +
                        "</span>"
                      : "") +
                    '<span class="truncate" title="' +
                    esc(v) +
                    '">' +
                    esc(v) +
                    "</span></div>"
                  : i === 3
                    ? status(v)
                    : esc(v)) +
                "</td>",
            )
            .join("") +
          '<td><button class="iconbtn" aria-label="Actions for ' +
          esc(r[0]) +
          '" data-act="row" data-kind="' +
          kind +
          '" data-value="' +
          esc(r[0]) +
          '">' +
          icon("more") +
          "</button></td></tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
const dirGroups = [
  "People",
  "Groups",
  "Service accounts",
  "API tokens",
  "Runners",
];
const secGroups = ["Role bindings", "Elevated sessions", "Approval requests"];
function groupKeys() {
  return tab === "Directory" ? dirGroups : secGroups;
}
function accessTable() {
  const rows = groups[accessGroup].filter((r) =>
    r.join(" ").toLowerCase().includes(searchTerm.toLowerCase()),
  );
  return rows.length
    ? grid(
        [
          accessGroup === "People" ? "Person" : "Name",
          "Role",
          "Scope",
          "Status",
        ],
        rows,
      )
    : empty(
        searchTerm ? "No matches" : "No " + accessGroup.toLowerCase(),
        searchTerm
          ? "Try a different name, role or scope."
          : "No entries in this workspace snapshot.",
      );
}
function access() {
  return (
    heading(
      "Access",
      "Workspace identities, role bindings and effective permissions.",
      btn("Invite person", "invite", { primary: true, icon: "plus" }),
    ) +
    tabs(["Directory", "Authority"], tab, "access-tab") +
    '<section id="tabcontent" role="tabpanel" aria-labelledby="tab-' +
    slug(tab) +
    '" class="below stack"><div class="sectionhead"><div class="row"><h2>' +
    accessGroup +
    '</h2><span class="count">' +
    groups[accessGroup].length +
    '</span></div><div class="actions"><label class="search">' +
    icon("search") +
    '<input id="access-search" type="search" aria-label="Find identity" placeholder="Find identity" value="' +
    esc(searchTerm) +
    '"></label>' +
    btn("Directory index", "access-menu", { after: "down" }) +
    '</div></div><div id="access-grid">' +
    accessTable() +
    '</div><p class="hint">' +
    (tab === "Directory"
      ? "Effective roles include direct and group bindings. Select a row action to inspect its scope."
      : "Bindings grant authority within a workspace, project or environment.") +
    "</p></section>"
  );
}
function attention() {
  return (
    heading(
      "Needs you",
      "Decisions waiting for an operator in " + projects[project][0] + ".",
    ) +
    (needs.length
      ? ["escalated", "review"]
          .map(
            (l) =>
              '<section class="part below" id="need-' +
              l +
              '"><div class="sectionhead"><h2>' +
              lanes[l][0] +
              '</h2><span class="meta">' +
              needs.filter((c) => c.lane === l).length +
              (needs.filter((c) => c.lane === l).length === 1
                ? " item"
                : " items") +
              "</span></div>" +
              needs
                .filter((c) => c.lane === l)
                .map(
                  (c) =>
                    '<article class="attention-row"><div class="split"><div class="row"><span class="key">' +
                    key(c) +
                    "</span>" +
                    status(c.state, stateTone(c.state), true) +
                    '</div><span class="meta">' +
                    c.time +
                    ' UTC</span></div><h3><a href="' +
                    taskUrl(c) +
                    '">' +
                    c.title +
                    '</a></h3><div class="split wrap"><p>' +
                    c.note +
                    "</p>" +
                    btn(
                      l === "review" ? "Read verdict" : "Inspect blocker",
                      "",
                      { href: taskUrl(c), after: "arrow" },
                    ) +
                    "</div></article>",
                )
                .join("") +
              "</section>",
          )
          .join("")
      : empty("Nothing needs you right now", "New decisions will appear here."))
  );
}

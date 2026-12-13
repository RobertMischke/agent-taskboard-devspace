function field(label, id, value = "", extra = "") {
  return (
    '<label class="field" for="' +
    id +
    '">' +
    label +
    '<input id="' +
    id +
    '" value="' +
    esc(value) +
    '" ' +
    extra +
    "></label>"
  );
}
function components() {
  const examples = [
    '<div class="actions">' +
      btn("Primary", "demo", { primary: true }) +
      btn("Secondary", "demo") +
      btn("Quiet", "demo", { cls: "quiet" }) +
      '</div><div class="actions">' +
      btn("Unavailable", "", { disabled: true }) +
      btn("Saving…", "", {
        disabled: true,
        icon: "clock",
        attrs: 'aria-busy="true"',
      }) +
      '</div><span class="meta">Default · hover · focus · pressed · disabled · pending</span>',
    '<div class="actions">' +
      [
        ["Queued", "neutral"],
        ["Running", "running"],
        ["Parked", "neutral"],
        ["Waiting", "warning"],
        ["Blocked", "danger"],
        ["Pass", "success"],
        ["Human review", "review"],
      ]
        .map(([a, b]) => status(a, b, true))
        .join("") +
      '</div><div class="actions">' +
      ["Codex", "Claude", "Gemini", "Copilot"].map(cli).join("") +
      "</div>",
    grid(["Person", "Role", "Scope", "Status"], groups.People.slice(0, 2), {
      kind: "person",
    }),
    '<div class="actions">' +
      btn("Row actions", "sample-menu", { after: "down" }) +
      '</div><div class="menu samplemenu" aria-label="Context menu specimen"><button data-act="sample-inspect">Inspect identity</button><button data-act="sample-bindings">View bindings</button><button disabled>Revoke session</button></div>',
    '<p class="hint">The invite form returns focus to its trigger on close.</p><div>' +
      btn("Open dialog", "invite", { icon: "plus" }) +
      "</div>",
    field("Display name", "demo-name", "Mira Chen") +
      field(
        "Account identifier",
        "demo-id",
        "svc studio",
        'aria-invalid="true" aria-describedby="field-error"',
      ) +
      '<small id="field-error" class="status tone-danger">Use letters, numbers and hyphens.</small>' +
      field("Workspace", "demo-ws", "Local workspace", "disabled") +
      '<label class="field">Role<select>' +
      options(["Owner", "Developer", "Viewer"], "Viewer") +
      "</select></label>",
    tabs(["Overview", "History"], demoTab, "demo-tab") +
      '<div id="tabcontent" role="tabpanel" aria-labelledby="tab-' +
      slug(demoTab) +
      '">' +
      (demoTab === "Overview"
        ? "Effective role · Developer"
        : "10:17 UTC · Group binding applied") +
      "</div>",
    '<nav aria-label="Section navigation">' +
      outline(
        [
          ["people", "People", "4"],
          ["groups", "Groups", "2"],
        ],
        "demo-outline",
        demoSection,
      ) +
      "</nav>",
    empty("No elevated sessions", "Active operator sessions appear here."),
    '<div class="toast">' +
      toastMarkup("Role binding saved.", "sample-dismiss") +
      "</div><div>" +
      btn("Show notification", "demo-toast") +
      "</div>",
    '<div><span class="withtip">' +
      btn("Usage window", "usage-tip", {
        icon: "info",
        attrs: 'aria-describedby="tip-copy"',
      }) +
      '<span class="tip" id="tip-copy" role="tooltip">Quota used in the past five hours.</span></span></div><p class="hint">Hover or focus to read the window definition.</p>',
  ];
  return (
    heading(
      "Components",
      "Shared controls, their states and their keyboard behavior.",
    ) +
    '<div class="catalog">' +
    sections
      .map(
        (s, i) =>
          '<section class="spec" id="spec-' +
          slug(s) +
          '"><h2>' +
          s +
          '</h2><div class="example">' +
          examples[i] +
          "</div></section>",
      )
      .join("") +
    "</div>"
  );
}
let demoSection = "people";

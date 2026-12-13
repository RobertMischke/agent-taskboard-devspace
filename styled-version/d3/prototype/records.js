"use strict";
const pages = {
  workspace: ["Workspace", "layers"],
  board: ["Board", "board"],
  detail: ["Card detail", "file"],
  operations: ["Operations", "activity"],
  access: ["Access", "users"],
  attention: ["Needs you", "bell"],
  components: ["Components", "shapes"],
};
const lanes = [
  "Ready",
  "Running",
  "Human review",
  "Backlog",
  "Auto review",
  "Escalated",
  "Completed",
];
const stageNames = ["Queue", "Execution", "Review", "Delivery"];
const stageLanes = [
  ["Backlog", "Ready"],
  ["Running"],
  ["Auto review", "Human review", "Escalated"],
  ["Completed"],
];
const tone = {
  Running: "running",
  Ready: "neutral",
  Queued: "neutral",
  Waiting: "warning",
  Parked: "neutral",
  "Human review": "review",
  Pass: "success",
  Integrated: "success",
  Escalated: "danger",
  "Auto review": "info",
  Completed: "success",
  Backlog: "neutral",
  Active: "success",
  Invited: "warning",
  Disabled: "neutral",
  Online: "success",
  Idle: "neutral",
  Busy: "running",
};
const longOwner = "studio-release-automation-service-account";
const projects = { AGT: "Agent Studio", WEB: "Studio Website" };
const card = (key, title, lane, state, cli, owner, reason, at) => ({
  key,
  title,
  lane,
  state,
  cli,
  owner,
  reason,
  at,
});
const boardRecords = {
  AGT: [
    card(
      "AGT-4072",
      "Build the Studio workbench prototype",
      "Running",
      "Running",
      "Codex",
      longOwner,
      "Core step 2 of 3 · drafting the canvas",
      "09:24",
    ),
    card(
      "AGT-3534",
      "Measure the board card window at 3,000 cards",
      "Ready",
      "Ready",
      "Codex",
      "Priya Nair",
      "Next pickup on coding-host-01",
      "09:19",
    ),
    card(
      "AGT-3535",
      "Split the board startup bundle and verify first paint on a seeded workspace",
      "Ready",
      "Waiting",
      "Gemini",
      "Jonas Weber",
      "Waiting for AGT-3534 to complete",
      "09:10",
    ),
    card(
      "AGT-4029",
      "Unify the Access directory grid",
      "Human review",
      "Pass",
      "Claude",
      "Mara Lindqvist",
      "Review passed · owner acceptance needed",
      "09:16",
    ),
    card(
      "AGT-3536",
      "Defer the card detail evidence panels",
      "Backlog",
      "Parked",
      "Gemini",
      "Tom Okafor",
      "Parked until the board baseline lands",
      "08:55",
    ),
    card(
      "AGT-3402",
      "Align status indicators across the board",
      "Auto review",
      "Auto review",
      "Claude",
      "Jonas Weber",
      "Remote Review is checking the branch diff",
      "09:23",
    ),
    card(
      "AGT-2849",
      "Recover an interrupted integration gate",
      "Escalated",
      "Escalated",
      "Codex",
      "Jonas Weber",
      "Integration worktree busy after 5 attempts",
      "09:08",
    ),
    card(
      "AGT-3317",
      "Cut over the board read model",
      "Completed",
      "Integrated",
      "Codex",
      "Priya Nair",
      "Merged and pushed to develop",
      "08:42",
    ),
    card(
      "AGT-2017",
      "Reconcile lane totals with visible cards",
      "Completed",
      "Integrated",
      "Claude",
      "Tom Okafor",
      "Verified in the integration batch",
      "08:30",
    ),
  ],
  WEB: [
    card(
      "WEB-118",
      "Verify the stage deployment record",
      "Ready",
      "Ready",
      "Claude",
      "Tom Okafor",
      "Stage runner available for pickup",
      "09:12",
    ),
    card(
      "WEB-117",
      "Publish the installation setup guide",
      "Human review",
      "Pass",
      "Codex",
      "Mara Lindqvist",
      "Review passed · owner acceptance needed",
      "09:04",
    ),
    card(
      "WEB-116",
      "Check the release navigation links",
      "Completed",
      "Integrated",
      "Gemini",
      "Priya Nair",
      "Merged and pushed to develop",
      "08:32",
    ),
  ],
};
const person = (id, name, sub, role, scope, state, fact) => ({
  id,
  name,
  sub,
  role,
  scope,
  state,
  fact,
});
const directory = {
  People: [
    person(
      "mara",
      "Mara Lindqvist",
      "mara",
      "Owner",
      "Workspace",
      "Active",
      "Second factor registered",
    ),
    person(
      "jonas",
      "Jonas Weber",
      "jonas.weber",
      "Admin",
      "Workspace",
      "Active",
      "Second factor registered",
    ),
    person(
      "priya",
      "Priya Nair",
      "priya.nair",
      "Developer",
      "PROJ-001",
      "Active",
      "Second factor registered",
    ),
    person(
      "tom",
      "Tom Okafor",
      "tom.okafor",
      "Product",
      "PROJ-002",
      "Active",
      "No second factor",
    ),
    person(
      "elena",
      "Elena Rossi",
      "elena.rossi",
      "Developer",
      "PROJ-002",
      "Invited",
      "Sign-in pending",
    ),
    person(
      "sam",
      "Sam Becker",
      "sam.becker",
      "Viewer",
      "PROJ-001",
      "Disabled",
      "Sign-in disabled",
    ),
  ],
  Groups: [
    person(
      "team",
      "Team Website",
      "2 members",
      "Viewer",
      "PROJ-002",
      "Active",
      "Priya Nair, Tom Okafor",
    ),
    person(
      "release",
      "Release approvers",
      "2 members",
      "Approver",
      "Production",
      "Active",
      "Jonas Weber, Priya Nair",
    ),
    person(
      "contract",
      "Contractors",
      "0 members",
      "Unbound",
      "Workspace",
      "Active",
      "No members assigned",
    ),
  ],
  "Service accounts": [
    person(
      "ci",
      "deploy-bot",
      "Stage deploys from CI",
      "Developer",
      "Stage",
      "Active",
      "2 current tokens",
    ),
    person(
      "reports",
      "nightly-reports",
      "Nightly run report",
      "Viewer",
      "Workspace",
      "Active",
      "1 current token",
    ),
    person(
      "legacy",
      "legacy-sync",
      "Replaced by deploy-bot",
      "Unbound",
      "Workspace",
      "Disabled",
      "0 current tokens",
    ),
    person(
      "releasebot",
      longOwner,
      "Managed execution identity",
      "Operator agent",
      "PROJ-002",
      "Active",
      "1 scoped token",
    ),
  ],
  Runners: [
    person(
      "coding",
      "coding-host-01",
      "Coding runner",
      "Claim",
      "PROJ-002",
      "Online",
      "Last seen 09:24 UTC",
    ),
    person(
      "review",
      "review-host",
      "Remote Review",
      "Review",
      "Workspace",
      "Online",
      "Last seen 09:23 UTC",
    ),
    person(
      "stage",
      "stage-run-host",
      "Stage deploys",
      "Deploy",
      "Stage",
      "Idle",
      "Last seen 09:22 UTC",
    ),
  ],
};
const hosts = [
  {
    id: "coding",
    name: "coding-host-01",
    role: "Coding runner",
    state: "Busy",
    run: "AGT-4072",
    slots: "1 / 1",
    memory: "3.2 GiB",
    beat: "09:24:08",
    rtt: "18 ms",
    service: "runner.claim",
  },
  {
    id: "review",
    name: "review-host",
    role: "Remote Review",
    state: "Busy",
    run: "AGT-3402",
    slots: "1 / 2",
    memory: "2.1 GiB",
    beat: "09:23:56",
    rtt: "24 ms",
    service: "runner.review",
  },
  {
    id: "stage",
    name: "stage-run-host",
    role: "Stage deployment",
    state: "Idle",
    run: "No active run",
    slots: "0 / 1",
    memory: "1.4 GiB",
    beat: "09:22:58",
    rtt: "16 ms",
    service: "runner.deploy",
  },
];
const params = new URLSearchParams(location.search);
const project = Object.hasOwn(projects, params.get("project"))
  ? params.get("project")
  : "AGT";
const records = boardRecords[project],
  attention = records.filter((c) =>
    ["Escalated", "Human review"].includes(c.lane),
  );
const page = document.body.dataset.page,
  defaultDetail = records.find((c) => c.lane === "Human review") || records[0];
const requested = records.find((c) => c.key === params.get("card"));
const S = {
  card:
    requested ||
    (page === "detail"
      ? defaultDetail
      : page === "attention"
        ? attention[0]
        : records[0]),
  host: hosts[0],
  group: "People",
  entry: directory.People[0],
  zoom: "Cards",
  filter: "All lanes",
  scope: "All stages",
  q: "",
  sort: "",
  reverse: false,
  tab: "Timeline",
  section: "Controls",
  gridState: "Rows",
  removed: false,
  sheet: false,
  hidden: false,
  detailKind:
    page === "access"
      ? "entry"
      : page === "operations"
        ? "host"
        : page === "components"
          ? "system"
          : "card",
};
const relevantHosts = () => hosts;
const stages = () =>
  stageLanes.map((group) => records.filter((c) => group.includes(c.lane)));
const readStorage = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeStorage = (key, val) => {
  try {
    localStorage.setItem(key, val);
  } catch {}
};
document.documentElement.dataset.studioTheme =
  readStorage("studio-workbench-theme") ||
  (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
const phone = () =>
  getComputedStyle(document.documentElement)
    .getPropertyValue("--studio-layout")
    .trim() === "phone";

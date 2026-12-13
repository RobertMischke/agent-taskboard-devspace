/* Run from the assigned checkout: node "$JOB_RESULTS_DIR/verify.cjs" */
const { chromium } = require(
  require.resolve("playwright", {
    paths: [process.cwd() + "/frontend/node_modules"],
  }),
);
const fs = require("node:fs"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url"),
  assert = require("node:assert/strict");
const base = __dirname,
  results = [],
  failures = [],
  wcag = [],
  urls = new Set();
const axe = require.resolve("axe-core/axe.min.js", {
  paths: [process.cwd() + "/frontend/node_modules"],
});
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    offline: true,
  });
  const p = await ctx.newPage();
  const identityGeometry = [];
  p.setDefaultTimeout(4200);
  p.on("pageerror", (e) => failures.push(e.message));
  p.on("request", (req) => {
    if (/^https?:/.test(req.url())) urls.add(req.url());
  });
  const open = async (name, query = "") => {
    await p.goto(
      pathToFileURL(path.join(base, "prototype", name + ".html")).href + query,
    );
    await p.evaluate(() => document.fonts.ready);
  };
  const act = (a, v) =>
    p
      .locator(
        '[data-act="' +
          a +
          '"]' +
          (v === undefined ? "" : '[data-v="' + v + '"]'),
      )
      .filter({ visible: true })
      .first();
  const test = async (name, fn) => {
    try {
      await fn();
      results.push(name);
    } catch (e) {
      failures.push(name + ": " + e.message.split("\n")[0]);
    }
  };
  const shot = async (name) =>
    p.screenshot({ path: path.join(base, "screens", name + ".png") });
  await test("Command palette opens by keyboard, filters a task key and opens detail", async () => {
    await open("board");
    await p.keyboard.press("Control+k");
    await p.locator("#cmd").fill("AGT-4029");
    await p.keyboard.press("ArrowDown");
    await p.keyboard.press("Enter");
    await p.waitForURL("**/detail.html?*");
    assert.match(await p.locator("h1").innerText(), /Access directory/);
    await act("tab", "Evidence").click();
    assert.match(await p.locator(".desk").innerText(), /access-pilot.spec.ts/);
    await act("tab", "Integration").click();
    assert.match(await p.locator(".desk").innerText(), /Awaiting acceptance/);
  });
  await test("Flow, compact and card zoom; outline frames a lane and resets", async () => {
    await open("board");
    await p.keyboard.press("-");
    assert.equal(await p.locator(".compact .cardfoot:visible").count(), 0);
    await p.keyboard.press("-");
    assert.equal(await p.locator(".maprow").count(), 7);
    await act("frame", "Escalated").last().click();
    assert.equal(await p.locator(".task").count(), 1);
    await act("reset").click();
    assert.equal(await p.locator(".task").count(), 9);
    await act("stage", "Review").click();
    assert.equal(await p.locator(".task").count(), 3);
    await act("fit").click();
    assert.equal(await p.locator(".maprow").count(), 7);
    await shot("state-flow");
  });
  await test("Card context menu and inspector keyboard resize", async () => {
    await open("board");
    await p.locator(".task").first().focus();
    await p.keyboard.press("Shift+F10");
    assert.equal(await p.locator(".popover:visible").count(), 1);
    await p.keyboard.press("Escape");
    const before = await p.locator(".detail").evaluate((e) => e.offsetWidth);
    await p.locator(".handle").focus();
    await p.keyboard.press("ArrowLeft");
    const after = await p.locator(".detail").evaluate((e) => e.offsetWidth);
    assert.ok(after > before);
    await p.keyboard.press("ArrowRight");
  });
  await test("People, groups, service accounts and runners share sortable grids and detail", async () => {
    await open("access");
    for (const g of ["People", "Groups", "Service accounts", "Runners"]) {
      await act("group", g).click();
      await p.locator("tbody .rowname").last().click();
      assert.match(await p.locator(".detail").innerText(), /Effective role/);
    }
    await act("group", "People").click();
    await act("sort", "name").click();
    assert.match(
      await p.locator("tbody tr").first().innerText(),
      /Elena Rossi/,
    );
    await act("sort", "name").click();
    assert.match(await p.locator("tbody tr").first().innerText(), /Tom Okafor/);
    await act("rowmenu", "entry|mara").click();
    await p.getByRole("menuitem", { name: "Show role binding" }).click();
    assert.match(await p.locator(".detail").innerText(), /Bootstrap/);
  });
  await test("Invite form validates, adds one session identity and updates counts", async () => {
    await open("access");
    await act("invite").click();
    await p.locator("input[name=name]").fill("Morgan Lee");
    await p.locator("input[name=email]").fill("morgan@example.test");
    await p.getByRole("button", { name: "Create invitation" }).click();
    assert.equal(await p.locator("tbody tr").count(), 7);
    assert.match(await p.locator(".detail").innerText(), /Morgan Lee/);
  });
  await test("Topology selects another host; current claim opens a task inspector", async () => {
    await open("operations");
    await act("host", "review").click();
    assert.match(await p.locator(".detail").innerText(), /24 ms/);
    await act("inspectClaim", "AGT-3402").click();
    assert.match(
      await p.locator(".detail").innerText(),
      /Align status indicators/,
    );
  });
  await test("Needs you opens escalation and card detail", async () => {
    await open("attention");
    await act("card", "AGT-2849").click();
    await act("openCard", "AGT-2849").click();
    assert.match(await p.locator(".desk").innerText(), /Blocked/);
  });
  await test("Workspace project switch scopes board, attention and inspector", async () => {
    await open("workspace");
    await act("projects").click();
    await act("switchProject", "WEB").click();
    await act("go", "board").click();
    assert.equal(await p.locator(".task").count(), 3);
    assert.match(await p.locator(".pane").innerText(), /Studio Website/);
    await act("go", "attention").click();
    assert.equal(await p.locator(".attentionrow").count(), 1);
  });
  await test("Component catalog opens menu, dialog and undo toast", async () => {
    await open("components");
    for (const label of ["Data", "Navigation", "Feedback"]) {
      await act("section", label).click();
      assert.ok((await p.locator(".specimen").count()) > 0);
    }
    await act("confirm").click();
    assert.ok(await p.locator("dialog").isVisible());
    await p.locator("dialog [data-act=undoDemo]").click();
    await act("undo").click();
    assert.match(await p.locator(".toast").innerText(), /restored/);
    await act("section", "Controls").click();
    await p.locator(".tooltip-wrap button").focus();
    assert.ok(await p.getByRole("tooltip").isVisible());
  });
  await test("Five-hour usage drilldown and component recovery states",async()=>{
    await open('workspace');await act('usage','Claude').click();assert.match(await p.locator('dialog').innerText(),/24% used/);await p.keyboard.press('Escape');
    await open('components','?section=Data');
    for(const [st,label] of [['Loading','Loading identities'],['Empty','No matching identities'],['Error','Directory unavailable']]){
      await act('gridState',st).click();assert.ok((await p.locator('.specgrid').innerText()).includes(label));
    }
    await p.getByRole('button',{name:'Retry',exact:true}).click();assert.equal(await p.locator('tbody tr').count(),3);
    for(const section of ['Data','Navigation','Feedback','Workbench']){
      await act('section',section).click();await shot('sample-'+section.toLowerCase());
    }
  });
  await test("Focus ring and reduced motion",async()=>{
    await open('board');await p.keyboard.press('Tab');const focused=await p.locator(':focus-visible').evaluate(el=>getComputedStyle(el).outlineWidth);assert.equal(focused,'2px');
    await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await p.locator('.project').evaluate(el=>getComputedStyle(el).transitionDuration.split(',')[0]),'0s');
    await p.emulateMedia({reducedMotion:'no-preference'});
  });
  for (const width of [1440, 1024, 390]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const theme of ["light", "dark"]) {
      await test(
        "Long identity, key and fonts at " + width + " " + theme,
        async () => {
          await p.emulateMedia({ colorScheme: theme });
          await open("board");
          const v = await p
            .locator('.task[data-v="AGT-4072"]')
            .evaluate((el) => {
              let key = el.querySelector(".key"),
                own = el.querySelector(".owner"),
                t = el.querySelector(".owner .truncate"),
                k = key.getBoundingClientRect(),
                o = own.getBoundingClientRect();
              return {
                key: key.innerText,
                fit:
                  k.right <= o.left &&
                  k.left >= el.getBoundingClientRect().left &&
                  o.right <= el.getBoundingClientRect().right,
                ellipsis: t.scrollWidth > t.clientWidth,
                fonts: [...document.fonts].filter((f) => f.status === "loaded")
                  .length,
              };
            });
          assert.equal(v.key, "AGT-4072");
          assert.ok(v.fit);
          identityGeometry.push({width,theme,...v});
          assert.ok(v.fonts === 3);
          await act("card", "AGT-4072").click();
          assert.match(
            await p.locator(".detail").innerText(),
            /studio-release-automation-service-account/,
          );
          if (width === 390) {
            assert.ok(await p.locator(".detail.open").isVisible());
            if (theme === "light") await shot("state-phone-inspector");
            await p.keyboard.press("Escape");
            assert.equal(await p.locator(".detail.open").count(), 0);
          }
        },
      );
    }
  }
  await test("Mobile navigation, palette and theme persist across page navigation", async () => {
    await open("board");
    await act("nav").click();
    await p.locator('dialog [data-v="operations"]').click();
    assert.equal(await p.locator("h1").innerText(), "Operations");
    await act("theme").click();
    let t = await p.locator("html").getAttribute("data-studio-theme");
    await p.reload();
    assert.equal(await p.locator("html").getAttribute("data-studio-theme"), t);
    await p.evaluate(() => localStorage.clear());
  });
  for (const theme of ["light", "dark"])
    for (const name of [
      "board",
      "workspace",
      "detail",
      "operations",
      "attention",
      "access",
      "components",
    ]) {
      await p.setViewportSize({ width: 1440, height: 900 });
      await p.emulateMedia({ colorScheme: theme });
      await open(name);
      await p.addScriptTag({ path: axe });
      let audit = await p.evaluate(async () => {
        let r = await axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
        });
        return r.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          targets: v.nodes.map((n) => n.target).slice(0, 4),
        }));
      });
      wcag.push({ page: name, theme, violations: audit });
    }
  await open("board");
  await p.keyboard.press("Control+k");
  await p.locator("#cmd").fill("review");
  await shot("state-palette");
  await browser.close();
  const report = {
    checks: results,
    failures,
    externalRequests: [...urls],
    accessibility: wcag,identityGeometry,
  };
  fs.writeFileSync(
    path.join(base, "verification.json"),
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify({
      checks: results.length,
      failures,
      external: [...urls],
      axe: wcag.filter((x) => x.violations.length),
    }),
  );
  if (failures.length || urls.size || wcag.some(r=>r.violations.length)) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

import { createRequire } from 'node:module';
const { chromium } = createRequire('C:/Projects/quality-studio/frontend/package.json')('playwright-core');
const [,, file, outdir] = process.argv;
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
for (const [w, name] of [[1280, 'w1280'], [390, 'w390']]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///' + file);
  await p.waitForTimeout(400);
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  console.log(name, 'scrollWidth', sw, 'height', h, 'errors', errs.join(' | ') || 'none');
  for (const id of ['ueberblick', 'backend', 'frontend', 'tot', 'besser', 'entscheidungen']) {
    const el = await p.$('#' + id);
    if (!el) { console.log('missing', id); continue; }
    await el.screenshot({ path: `${outdir}/${name}-${id}.png` });
  }
  await p.screenshot({ path: `${outdir}/${name}-top.png` });
  // click test
  if (w === 1280) {
    await p.click('[data-ref="D1"]');
    await p.click('#e1 .option');
    await p.click('[data-ref="B-Runner"]');
    const chips = await p.$$eval('.chip span', a => a.map(x => x.textContent));
    console.log('chips', chips);
  }
  await p.close();
}
await b.close();

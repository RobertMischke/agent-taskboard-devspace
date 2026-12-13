// Run from the checkout root. Reuses the installed Playwright, starts no application server.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const require=createRequire(path.join(process.cwd(),'frontend/package.json'));
const {chromium}=require('@playwright/test');
const dir=path.dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch({headless:true});
const result={transport:'file:// with browser offline',checks:[],errors:[],networkRequests:[],screenshots:[]};
const context=await browser.newContext({offline:true,viewport:{width:1440,height:1000},reducedMotion:'reduce',colorScheme:'light'});
const page=await context.newPage();
page.on('pageerror',e=>result.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')result.errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))result.networkRequests.push(r.url());});
const state=()=>page.evaluate(()=>simulator.getState());
const change=async(id,value)=>{const el=page.locator('#'+id);if(await el.evaluate(el=>el.tagName==='SELECT'))await el.selectOption(value);else {await el.fill(String(value));await el.dispatchEvent('change');}};
const check=(name,condition)=>{assert.ok(condition,name);result.checks.push(name);};
try{
 await page.goto(new URL('report.html',import.meta.url).href);await page.waitForFunction(()=>window.simulator);
 let s=await state();check('opens offline at the synthetic replay fork',s.a.t===150&&s.b.t===150&&s.a.cards.length===19&&s.b.cfg.handling==='auto');
 check('one primary Research heading',await page.locator('h1').count()===1&&(await page.locator('h1').textContent()).startsWith('Research:'));
 const frozenA=JSON.stringify(s.a);await change('slots','3');await change('gateSlots','2');await change('strategy','after');await change('overlap','serial');await change('handling','human');await change('humanDelay','20');await change('arrivalRate','4');await change('shape','independent');
 s=await state();check('all eight requested controls apply without rewinding',JSON.stringify(s.a)===frozenA&&s.b.t===150&&s.b.cfg.slots===3&&s.b.cfg.gateSlots===2&&s.b.cfg.strategy==='after'&&s.b.cfg.overlap==='serial'&&s.b.cfg.handling==='human'&&s.b.cfg.humanDelay===20&&s.b.cfg.arrivalRate===4&&s.b.cfg.shape==='independent');
 await page.evaluate(()=>simulator.advance(300));s=await state();check('future arrivals honour changed chain shape',s.b.cards.length>19&&s.b.cards.slice(19).every(c=>c.dep===null));
 await page.locator('#preset').click();s=await state();check('preset restores same seed and original wave',s.a.t===0&&s.b.t===0&&s.b.cards.length===19&&s.b.cfg.overlap==='off'&&s.b.cfg.handling==='auto');
 await page.locator('#play').click();await page.waitForFunction(()=>simulator.getState().a.t>0);await change('slots','4');check('rules can change during active playback',(await state()).b.cfg.slots===4);await page.locator('#play').click();s=await state();const paused=s.a.t;
 await change('slots','2');s=await state();check('play, pause and in-flight rule change retain the clock',s.a.t===paused&&s.b.cfg.slots===2);
 await page.locator('#preset').click();await page.locator('#finish').click();s=await state();check('display seed reproduces reference 4 and comparison 7 Done',s.a.cards.filter(c=>c.done!==null).length===4&&s.b.cards.filter(c=>c.done!==null).length===7);
 check('A1 has exactly three conflicts and three human waits',s.a.cards[0].conflicts===3&&s.a.cards[0].history.filter(h=>h.phase==='human').length===3);
 check('end of day records pre-refill quota balance',Math.abs(s.a.quotaAtReset-1083.4193293289777)<1e-7&&Math.abs(s.b.quotaAtReset-617.1277254165495)<1e-7);
 await page.locator('#preset').click();await change('strategy','after');await page.locator('#finish').click();s=await state();check('third lever reproduces 12 Done and 14 integrated',s.b.cards.filter(c=>c.done!==null).length===12&&s.b.cards.filter(c=>c.integrated!==null).length===14);
 await page.locator('summary').filter({hasText:'Assumed workload'}).click();await page.locator('#check').click();check('in-page invariant check passes',(await page.locator('#testResult').textContent()).startsWith('PASS'));
 await page.locator('#export').click(); // Download is local; no resource request is expected.
 await page.locator('#stress').click();await page.evaluate(()=>simulator.advance(400));s=await state();check('quota stress stops admissions with nonnegative residual',s.b.quota>=0&&s.b.cards.some(c=>c.reason==='Quota until reset'));
 await page.locator('#worldB').scrollIntoViewIfNeeded();const stressPath=path.join(dir,'visual','quota-stress-desktop-light--mocked.png');await page.screenshot({path:stressPath,fullPage:false});result.screenshots.push(path.relative(dir,stressPath));
 await page.locator('#preset').click();check('reset removes streaming cards from the DOM',await page.locator('#boardB .card').count()===19);await change('shape','independent');await page.locator('#restart').click();s=await state();check('restart rebuilds independent wave and preserves B rules',s.a.t===0&&s.b.t===0&&s.b.cards.every(c=>c.dep===null));
 await page.locator('#preset').click();await page.evaluate(()=>simulator.advance(150));await change('handling','human');await page.evaluate(()=>{for(let i=0;i<500;i++){const {a,b}=simulator.getState();if(b.cards.some(c=>c.phase==='human')||a.t>=580)break;simulator.advance(Math.min(580,...a.events.map(e=>e.t),...b.events.map(e=>e.t)));}});s=await state();const human=s.b.cards.some(c=>c.phase==='human');await change('handling','auto');s=await state();check('automatic handling clears existing person waits',human&&s.b.cards.every(c=>c.phase!=='human'));
 await page.locator('#preset').click();await page.evaluate(()=>simulator.advance(400));await page.locator('#detail').selectOption('inspect');await page.locator('#boardB .card').first().click();check('card details expose dependencies and selected journey',(await page.locator('#cardInfo').textContent()).includes('B /')&&await page.locator('#worldB').evaluate(el=>el.classList.contains('inspect')));
 await page.locator('#detail').selectOption('overview');await page.evaluate(()=>window.scrollTo(0,0));
 for(const theme of ['light','dark']){
  await page.evaluate(theme=>document.documentElement.dataset.studioTheme=theme,theme);
  const p=path.join(dir,'visual','replay-1440-'+theme+'--mocked.png');await page.screenshot({path:p,fullPage:false});result.screenshots.push(path.relative(dir,p));
 }
 for(const width of [390,768,1440]){
  await page.setViewportSize({width,height:900});await page.locator('#detail').selectOption('inspect');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);check('inspect view fits '+width+'px',!overflow);
 }
 await page.setViewportSize({width:390,height:844});await page.locator('#detail').selectOption('overview');await page.evaluate(()=>window.scrollTo(0,document.getElementById('worldB').offsetTop-document.querySelector('.toolbar').offsetHeight-16));
 for(const theme of ['light','dark']){await page.evaluate(theme=>document.documentElement.dataset.studioTheme=theme,theme);const p=path.join(dir,'visual','replay-phone-'+theme+'--mocked.png');await page.screenshot({path:p});result.screenshots.push(path.relative(dir,p));}
 const html=fs.readFileSync(path.join(dir,'report.html'),'utf8');const hrefs=[...html.matchAll(/href="([^"#]+)"/g)].map(x=>x[1]).filter(h=>!h.startsWith('data:'));
 for(const href of hrefs)assert.ok(fs.existsSync(path.join(dir,href)),`Missing link: ${href}`);check('every report supporting link resolves',true);
 check('all visible lane counts reconcile after resets and controls',await page.evaluate(()=>[...document.querySelectorAll('.lane')].every(el=>Number(el.querySelector('.lane-head .muted').textContent)===el.querySelectorAll('.card').length)));
 check('zero console/page errors',result.errors.length===0);check('zero network requests while offline',result.networkRequests.length===0);
}catch(e){result.failure=e.stack;throw e;}finally{fs.writeFileSync(path.join(dir,'browser-results.json'),JSON.stringify(result,null,2)+'\n');await browser.close();console.log(JSON.stringify(result,null,2));}

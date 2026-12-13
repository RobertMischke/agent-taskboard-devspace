/* Offline browser checks. Run from a checkout with frontend dependencies installed. */
const { chromium } = require(require.resolve('playwright', {paths:[process.cwd()+'/frontend', process.cwd()]}));
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const report = pathToFileURL(path.join(__dirname, 'report.html')).href;
async function verify(){
 const browser=await chromium.launch({args:['--no-sandbox']});
 const errors=[];
 try{
  for(const width of [1440,390])for(const theme of ['light','dark']){
   const page=await browser.newPage({viewport:{width,height:width===390?844:900},colorScheme:theme,offline:true});
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
   await page.goto(report);
   const count=selector=>page.locator(selector).count();
   const content=selector=>page.locator(selector).innerText();
   assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
   await page.click('#theme');assert.notEqual(await page.locator('html').getAttribute('data-theme'),theme);await page.click('#theme');
   for(const key of ['capacity','backup','gates']){
    if(width===390)await page.selectOption('#viewselect',key);else await page.click('[data-view="'+key+'"]');
    const spec=JSON.parse(fs.readFileSync(path.join(__dirname,key+'.view.json')));
    assert.deepEqual(JSON.parse(await content('#preview')),spec);
    assert.match(await content('#validation'),/^Valid specification/);
    assert.equal(await count('.persona'),spec.blocks.filter(b=>b.attribution).length);
    assert.equal(await count('.rank li'),key==='backup'?3:0);
    const factHeadings=await page.locator('#blocks .product + h3').allTextContents();
    const checkFacts=async()=>{for(const title of factHeadings)assert.ok((await content('#blocks')).includes(title),title)};
    await page.click('#assess');assert.equal(await count('.persona'),0);await checkFacts();
    assert.match(await content('#blocks'),/Assessments removed/);await page.click('#assess');
    await page.selectOption('#clock',{index:1});assert.equal(await count('.persona'),0);await checkFacts();
    assert.match(await content('#blocks'),/Expired assessment/);await page.selectOption('#clock',{index:0});
    await page.locator('.provenance summary').first().click();await page.locator('.provenance[open] button').first().click();
    assert.equal(await content('#filename'),spec.blocks[0].source);assert.ok(JSON.parse(await content('#preview')).rows);
    await page.click('#factsTab');const facts=JSON.parse(await content('#preview'));
    assert.deepEqual(facts,JSON.parse(fs.readFileSync(path.join(__dirname,'fact-snapshots.json')))[key]);
    await page.click('#specTab');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
   }
   if(width===1440&&theme==='light'){
    async function apply(raw){await page.click('#edit');await page.fill('#editor',raw);await page.click('#edit')}
    const original=JSON.parse(await content('#preview'));
    for(const mutate of [
     d=>{delete d.blocks[0].attribution.model},
     d=>{d.blocks[0].verdict='<b>untrusted markup</b>'},
     d=>{d.blocks[0].source='backup.proof'},
     d=>{d.blocks[0].attribution.sources=['does.not.exist']},
     d=>{d.blocks[0].attribution.writtenAt='2026-02-31T01:00:00Z'},
     d=>{d.blocks[0].attribution.author='Different author'},
     d=>{d.blocks[0].type='unknown'},
     d=>{d.blocks[0]=null},
     d=>{d.blocks[0]={type:'diagram',source:'gates.stops'}},
     d=>{d.blocks[0].html='layout'},
    ]){
      const sample=structuredClone(original);mutate(sample);await apply(JSON.stringify(sample));
      assert.match(await content('#validation'),/1 invalid block/);assert.match(await content('#blocks'),/Block 1 invalid/);
      assert.equal(await count('.lead'),0);assert.equal(await count('.warn'),1);
    }
    const missing={...original,blocks:original.blocks.filter(b=>!b.attribution)};
    await apply(JSON.stringify(missing));assert.equal(await count('.persona'),0);assert.match(await content('#blocks'),/Assessment missing/);
    for(const malformed of ['{','null',JSON.stringify({...original,version:'2.0'})]){
      await apply(malformed);assert.match(await content('#validation'),/Invalid document/);assert.equal(await count('.persona'),0);assert.equal(await count('#blocks table'),5);
    }
    await page.click('#reset');const edited=structuredClone(original);edited.blocks[0].verdict='Read the combined lint result.';
    await apply(JSON.stringify(edited));assert.equal(await content('.lead'),edited.blocks[0].verdict);
    await page.click('#reset');assert.deepEqual(JSON.parse(await content('#preview')),original);
    const links=await page.locator('#research a').evaluateAll(els=>els.map(a=>a.getAttribute('href')));
    const files=fs.readdirSync(__dirname).filter(f=>!f.startsWith('.')&&f!=='report.html');
    for(const link of links)assert.ok(fs.existsSync(path.join(__dirname,link)),link);
    for(const file of files)assert.ok(links.includes(file),file+' missing report link');
   }
   console.log(width+'px '+theme+': three views, evidence drill-down, expiry and assessment removal passed');
   await page.close();
  }
  assert.deepEqual(errors,[]);console.log('Editor recovery, schema rejection, supporting links and offline checks passed.');
 }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1});

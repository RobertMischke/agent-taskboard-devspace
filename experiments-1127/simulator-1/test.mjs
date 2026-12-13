import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
const dir=path.dirname(new URL(import.meta.url).pathname);
const html=fs.readFileSync(path.join(dir,'report.html'),'utf8');
const core=html.match(/<script id="simulation-core">([\s\S]*?)<\/script>/)[1];
assert.equal(core.trim(),fs.readFileSync(path.join(dir,'core.js'),'utf8').trim(),'HTML embeds the delivered core');
const context=vm.createContext({});vm.runInContext(core,context);const P=context.Pipeline;
let journeys=0,snapshots=0;
function check(s){
 for(const c of s.cards){journeys++;if(c.dep!==null){const dep=s.cards[c.dep];for(const e of c.history.filter(x=>x.phase==='coding'))assert.ok(dep.integrated!==null&&dep.integrated<=e.t,`${c.key} ran before ${dep.key}`);}}
 for(const a of s.audit){snapshots++;assert.ok(a.code<=a.codeCapacity&&a.gate<=a.gateCapacity&&a.review<=a.reviewCapacity&&a.merge<=1,'Pool over-used');}
 // Every admitted run obeys the requested cap; an in-flight decrease only drains.
 assert.ok(s.audit[0].code<=s.audit[0].codeTarget&&s.audit[0].gate<=s.audit[0].gateTarget,'Initial admission exceeds requested capacity');
 for(let i=1;i<s.audit.length;i++){const a=s.audit[i],prev=s.audit[i-1];if(a.code>a.codeTarget)assert.ok(a.code<=prev.code);if(a.gate>a.gateTarget)assert.ok(a.gate<=prev.gate);}
 assert.ok(s.quota>=-1e-7,'Quota cannot be overspent');
}
const variants=[{}, {overlap:'off',handling:'auto'}, {overlap:'off',handling:'auto',strategy:'after'}, {shape:'independent',slots:2,gateSlots:2,quota:250,arrivalRate:4}, {shape:'chains',slots:24,gateSlots:4,arrivalRate:6}];
for(let seed=1;seed<=100;seed++)for(const config of variants){const a=P.simulate(config,seed,900);check(a);assert.equal(JSON.stringify(a),JSON.stringify(P.simulate(config,seed,900)),'Seed mismatch');}
const changes=[{t:100,patch:{slots:1,gateSlots:1,handling:'auto',overlap:'off',arrivalRate:8,shape:'independent'}},{t:250,patch:{slots:8,gateSlots:3,strategy:'after'}},{t:420,patch:{strategy:'before',arrivalRate:0}}];
for(let seed=1;seed<=50;seed++) {const s=P.simulate({shape:'independent',overlap:'off',slots:12,gateSlots:4},seed,900,changes);check(s);assert.equal(JSON.stringify(s),JSON.stringify(P.simulate({shape:'independent',overlap:'off',slots:12,gateSlots:4},seed,900,changes)));}
let initial=P.init();const frozen=JSON.stringify(initial);P.evolve(initial,600);assert.equal(JSON.stringify(initial),frozen,'evolve mutated input');
const baseline=P.simulate();assert.equal(baseline.cards[0].conflicts,3);assert.equal(baseline.cards[0].history.filter(x=>x.phase==='human').length,3);
const chunk=P.evolve(P.evolve(P.init(),137),600);assert.equal(JSON.stringify(chunk.cards),JSON.stringify(baseline.cards),'Chunking changes card history');
console.log(`PASS: dependency integration before every coding admission; pool capacity and draining; same seed yields identical full run. ${journeys} card journeys, ${snapshots} event snapshots across 550 scenarios; quota, immutability, three forced escalations and chunking also pass.`);

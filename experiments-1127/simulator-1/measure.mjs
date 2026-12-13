import fs from 'node:fs';
import vm from 'node:vm';
const dir=new URL('.',import.meta.url);vm.runInThisContext(fs.readFileSync(new URL('core.js',dir),'utf8'));
const variants={baseline:{},overlap_off:{overlap:'off'},automatic:{handling:'auto'},tests_after:{strategy:'after'},slots_24:{slots:24},gate_slots_3:{gateSlots:3},quota_5000:{quota:5000},rule_off_automatic:{overlap:'off',handling:'auto'},all_three:{overlap:'off',handling:'auto',strategy:'after'}};
const data={seed:26112026,horizon:600,defaults:Pipeline.defaults,runs:{},ensemble:{}};
for(const [key,cfg]of Object.entries(variants)){
 const s=Pipeline.simulate(cfg);data.runs[key]={config:cfg,metrics:Pipeline.metrics(s),headIntegrated:s.cards[0].integrated,headHumanMinutes:s.cards[0].history.filter(x=>x.phase==='human').length*75};
 const samples=Array.from({length:200},(_,i)=>Pipeline.metrics(Pipeline.simulate(cfg,i+1)));
 const done=samples.map(s=>s.done).sort((a,b)=>a-b);data.ensemble[key]={n:200,meanDone:done.reduce((a,b)=>a+b,0)/200,p10Done:done[19],p90Done:done[179],meanThroughput:done.reduce((a,b)=>a+b,0)/2000};
}
fs.writeFileSync(new URL('measurements.json',dir),JSON.stringify(data,null,2)+'\n');console.log(JSON.stringify(data.ensemble,null,2));

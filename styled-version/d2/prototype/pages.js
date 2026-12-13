function distribution(){
 const focused=tasks().filter(t=>focusLanes.includes(t.lane));
 const counts=Object.fromEntries(Object.keys(lanes).map(k=>[k,tasks().filter(t=>t.lane===k).length]));
 const station=(k,x,y,side=false)=>{
  const lane=lanes[k], count=counts[k], example=tasks().find(t=>t.lane===k)?.key||'No active card';
  const mark='<rect class="station" x="-16" y="-16" width="32" height="32" rx="8"/><path class="station-mark" transform="translate(-10,-10) scale(.84)" d="'+paths[{ready:'stack',progress:'cycle',review:'check',escalated:'git'}[k]]+'"/>';
  return '<a href="#lane-'+k+'" class="'+lane.tone+'" aria-label="'+lane.name+', '+count+' cards"><g transform="translate('+x+' '+y+')">'+mark+'<text class="node-label" x="'+(side?27:0)+'" y="'+(side?0:38)+'" text-anchor="'+(side?'start':'middle')+'">'+lane.name+'</text><text class="node-count" x="'+(side?27:0)+'" y="'+(side?18:56)+'" text-anchor="'+(side?'start':'middle')+'">'+count+' '+(count===1?'card':'cards')+'</text><text class="node-key" x="'+(side?27:0)+'" y="'+(side?34:72)+'" text-anchor="'+(side?'start':'middle')+'">'+example+'</text></g></a>';
 };
 const compact=isCompact();
 const x=compact?[26,120,211]:[52,229,425];
 const [a,b,c]=x;
 const path=(d,k)=>'<path class="route '+k+'" d="'+d+'"/>';
 const graph='<svg class="flow" viewBox="0 0 '+(compact?324:590)+' 158" role="group" aria-label="Lane map. Select a station to see its cards.">'+
 path('M'+a+' 67H'+b,'running')+
 path('M'+b+' 67H'+(c-94)+'Q'+(c-76)+' 67 '+(c-66)+' 52L'+(c-57)+' 40Q'+(c-49)+' 27 '+(c-34)+' 27H'+c,'danger')+
 path('M'+b+' 67H'+(c-94)+'Q'+(c-76)+' 67 '+(c-66)+' 82L'+(c-57)+' 94Q'+(c-49)+' 107 '+(c-34)+' 107H'+c,'review')+
 (compact?'':'<text class="edge-label" x="'+((a+b)/2)+'" y="56" text-anchor="middle">Runner pickup</text><text class="edge-label" x="'+(c-72)+'" y="18" text-anchor="middle">Gate failure</text><text class="edge-label" x="'+(c-78)+'" y="128" text-anchor="middle">Run verdict</text>')+
 station('ready',a,67)+station('progress',b,67)+station('escalated',c,27,true)+station('review',c,107,true)+'</svg>';
 return '<section id="map" class="figure"><div class="figure-top"><span class="fig-id">Fig. 01</span><strong>Workflow map</strong><span class="end mono">'+projects[project]+'</span></div><div class="figure-body"><div class="figure-stat"><strong>'+String(focused.length).padStart(2,'0')+'</strong><span>cards in four focus lanes</span><small>'+pending().length+' need a decision</small><div class="card-index" aria-label="Cards by workflow lane">'+focused.map(t=>'<a class="'+lanes[t.lane].tone+'" href="'+url('detail',t.key)+'" title="'+t.key+' · '+t.state+'" aria-label="Open '+t.key+', '+t.state+'"></a>').join('')+'</div></div>'+graph+'</div><div class="figure-caption">'+icon('git')+'Routes show possible handoffs. Select a lane to inspect its cards.'+'</div></section>';
}
function board(){
 const laneKeys=demoState.laneScope==='All'?Object.keys(lanes):focusLanes;const all=tasks().filter(t=>laneKeys.includes(t.lane));
 const items=[['map','Workflow map'],['work','Work lanes',all.length],...laneKeys.map(k=>['lane-'+k,lanes[k].name,all.filter(t=>t.lane===k).length])];
 const stacks=laneKeys.map(k=>{const rows=all.filter(t=>t.lane===k);return '<section class="lane" id="lane-'+k+'"><div class="lane-head"><span class="lane-icon '+lanes[k].tone+'">'+icon(({ready:'stack',progress:'cycle',escalated:'git',review:'check',accepted:'check',backlog:'folder',preparation:'list',orchestrator:'layers',failed:'info',unfinished:'pause',post:'cycle',archive:'stack'})[k])+'</span><h3>'+lanes[k].name+'</h3>'+badge(rows.length)+'</div><p class="lane-purpose">'+lanes[k].purpose+'</p>'+ (rows.map(taskCard).join('')||empty('No cards','This lane is clear.'))+'</section>'}).join('');
 const list=()=>table('cards',['Card','Title','Lane','State'],all.map(t=>[{text:t.key,html:'<a class="key" href="'+url('detail',t.key)+'">'+t.key+'</a>'},t.title,lanes[t.lane].name,{text:t.state,html:chip(t.state,tones[t.state])},'task|'+t.key]));
 return [pageHead('Project board','From queue to review.','Follow each card through pickup, execution and the next operator decision.')+distribution()+heading('work','Work lanes','','<label class="lane-filter"><span class="sr">Visible lanes</span><select id="lane-scope"><option value="Focus" '+(demoState.laneScope==='Focus'?'selected':'')+'>Focus lanes (4)</option><option value="All" '+(demoState.laneScope==='All'?'selected':'')+'>All lanes (12)</option></select></label>'+tabs([['Lanes','board'],['List','list']],demoState.boardView,'boardView'))+(demoState.boardView==='Lanes'?'<div class="lanes">'+stacks+'</div>':list()),items];
}
function detail(){
 const t=selectedTask(), review=['review','accepted'].includes(t.lane), pass=t.state==='Pass'||t.state==='Accepted';
 const evidence=t.key==='AGT-2715'?['Lane catalogue · 12 canonical entries','Header and Result use the same lane label','Board and detail agree in both themes']:review?[t.note,'Semantic verdict attached to the run']:['Current runner projection',t.note];
 const points=review?[['08:41','Picked up',t.cli+' claimed the isolated worktree.'],['08:58','Core step complete','Result and run transcript collected.'],['09:06','Automated review finished',pass?'Evidence checks passed.':'Coverage gap recorded.'],[t.time,lanes[t.lane].name,t.note]]:[['08:12','Card prepared','Project scope and routing recorded.'],[t.time,t.state,t.note]];
 const controls=t.lane==='review'?(pass?act('Accept','decision','accept','primary','check'):'')+act('Send back','decision','return','','back'):'';
 return [pageHead(t.key+' / '+lanes[t.lane].name,t.title,t.note)+'<div class="meta-line">'+cli(t.cli)+tag(projects[project])+chip(t.state,tones[t.state])+'</div>'+
 heading('verdict','Review verdict','',controls)+ '<div class="evidence"><div class="figure-stat"><span>Automated review</span><strong class="word">'+(review?(pass?'Pass':'Revise'):'Pending')+'</strong><small>'+ (review?'Evidence attached':'Awaiting completed run')+'</small></div><ul class="checks">'+evidence.map(n=>'<li>'+icon(review&&pass?'check':'info')+esc(n)+'</li>').join('')+'</ul></div>'+
 heading('timeline','Timeline','Run events in chronological order.')+'<ol class="timeline">'+points.map(([when,title,note])=>'<li><time>'+when+' UTC</time><i></i><div><strong>'+esc(title)+'</strong><p>'+esc(note)+'</p></div></li>').join('')+'</ol>'+
 (t.key==='AGT-2715'?'<details><summary>Inspect review evidence</summary>'+factList([['Presentation source','frontend/src/app/models/lane-presentation.ts'],['Checked views','Board · Detail header · Result'],['Verdict basis','Branch diff and result inventory']])+'</details>':'')+heading('integration','Integration state')+factList([['Result ref','results/report.html'],['Branch','task/'+t.key.toLowerCase()],['Target','develop'],['Integration',t.lane==='accepted'?(edits()[t.key]?'Queued for integration':'Integrated into develop'):t.lane==='archive'?'Archived':review?'Awaiting acceptance':'Pending run outcome'],['Owner',t.owner],['Run host',t.cli==='Claude'?'runner-east':'runner-west']])+linkButton('Back to board',url('board'),'right'),[['verdict','Review verdict'],['timeline','Timeline',points.length],['integration','Integration state']]];
}
const envs=[
 {name:'Stable',kind:'Supervisor host',p95:84,requests:18640,restarts:0,cpu:'0.42 cores',mem:'486 MiB',port:5000},
 {name:'Dev',kind:'Isolated test host',p95:126,requests:7280,restarts:1,cpu:'0.71 cores',mem:'618 MiB',port:5030}
];
const samples=[[76,74,77,83,79,71,73,78,80,75,78,86,82,84,85,80,74,71,79,77,82,81,85,84,78,82,86,88,82,84],[101,98,101,100,98,102,109,106,119,114,110,123,143,136,129,125,118,110,114,120,117,122,128,125,120,129,130,125,121,126]];
function trend(){
 const compact=isCompact(),W=compact?330:650,H=132,x0=36,x1=W-9,y0=10,y1=105,detail=demoState.zoom==='Last 7 days';
 const values=samples.map(s=>detail?s.slice(-7):s),y=v=>y1-(v-60)/100*(y1-y0),x=i=>x0+i*(x1-x0)/(values[0].length-1);
 let svg='<svg class="trend" role="img" aria-label="Daily response p95. Stable ends at 84 ms and Dev at 126 ms." viewBox="0 0 '+W+' '+H+'">';
 for(const v of [60,100,140])svg+='<line x1="'+x0+'" x2="'+x1+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="0" y="'+(y(v)+4)+'">'+v+'</text>';
 svg+=values.map((series,k)=>'<polyline class="'+(k?'review':'running')+'" points="'+series.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/><circle class="'+(k?'review':'running')+'" cx="'+x1+'" cy="'+y(series.at(-1))+'" r="4"/>').join('');
 svg+='<text x="'+x0+'" y="129">'+(detail?'21 Nov':'29 Oct')+'</text><text text-anchor="middle" x="'+((x0+x1)/2)+'" y="129">'+(detail?'24 Nov':'12 Nov')+'</text><text text-anchor="end" x="'+x1+'" y="129">27 Nov</text></svg>';
 return '<section class="figure" id="trend"><div class="figure-top"><span class="fig-id">Fig. 02</span><strong>Response latency</strong><span class="end mono">p95 / ms</span></div><div class="figure-body"><div class="figure-stat"><strong>84<em>ms</em></strong><span>Stable · latest p95</span><small>Dev · 126 ms</small></div>'+svg+'</div><div class="figure-caption"><span class="legend running"><i></i>Stable</span><span class="legend review"><i></i>Dev</span><span class="end">'+(detail?'7':'30')+' daily samples per environment</span></div></section>';
}
function operations(){
 const detail=demoState.zoom==='Last 7 days';
 return [pageHead('Operations','Trace runtime performance.','Inspect response times, host load and post-merge coverage by environment.')+trend()+
 '<div class="figure-tools">'+tabs([['Overview','chart'],['Last 7 days','clock']],demoState.zoom,'zoom')+'</div>'+
 (detail?heading('samples','Daily samples','p95 response time in milliseconds.')+table('samples',['Date','Stable','Dev'],samples[0].slice(-7).map((v,i)=>[(21+i)+' Nov',v+' ms',samples[1][23+i]+' ms','sample|'+i])):'')+
 heading('environments','Environments','Observed at 09:42 UTC. Request totals cover 30 days.')+table('environments',['Environment','Response p95','Requests','Restarts'],envs.map(e=>[{text:e.name,html:'<button class="text-action" data-action="environment" data-value="'+e.name+'">'+e.name+'</button><small>'+e.kind+'</small>'},e.p95+' ms',e.requests.toLocaleString('en-US'),e.restarts,'environment|'+e.name]))+
 heading('coverage','Test coverage')+noteRow('Post-merge window',project==='studio'?'The overdue window lacks a run report. AGT-3965 records the missing evidence.':'Last post-merge run passed at 09:32 UTC.',project==='studio'?linkButton('Open card',url('detail','AGT-3965'),'arrow'):''),
 [['trend','Response latency',2],...(detail?[['samples','Daily samples',7]]:[]),['environments','Environments',2],['coverage','Test coverage']]];
}
function access(){
 const tab=demoState.accessTab, kinds=['All identities','Person','Group','Service account'];
 const matches=identities.filter(i=>demoState.kind===kinds[0]||i.kind===demoState.kind);
 const directory=()=>'<div class="grid-tools">'+field('Show','<select id="identity-kind">'+kinds.map(k=>'<option '+(k===demoState.kind?'selected':'')+'>'+k+'</option>').join('')+'</select>')+'</div>'+
 table('directory',['Identity','Kind','Effective role','Scope'],matches.map(i=>[{text:i.name,html:'<button class="text-action" data-action="identity" data-value="'+esc(i.name)+'">'+esc(i.name)+'</button>'},i.kind,i.role,i.scope,'identity|'+i.name]));
 const bindings=()=>table('bindings',['Subject','Role','Scope'],identities.filter(i=>i.via!=='Studio maintainers').map(i=>[i.name,i.role,i.scope,'identity|'+i.name]));
 return [pageHead('Workspace access','Who can act here?','Trace a person or service account to the role and scope that grant access.')+
 '<section id="summary" class="stats">'+[['2','People','Individual sign-ins'],['1','Group','Shared role bindings'],['2','Service accounts','Automation identities']].map(([n,k,s])=>'<div><span>'+k+'</span><strong>'+n+'</strong><small>'+s+'</small></div>').join('')+'</section>'+
 heading('access-list','Access register','',tabs([['Directory','user'],['Bindings','git'],['Privileged','key']],tab,'accessTab'))+
 '<section id="accessTab-panel" role="tabpanel" aria-labelledby="accessTab-'+tab+'">'+(tab==='Directory'?directory():tab==='Bindings'?bindings():noteRow('Elevated sessions','No active sessions. Owner elevation requires a fresh second factor.',act('Session policy','policy','','','key')))+'</section>'+
 heading('controls','Access controls')+'<details><summary>Runners and API tokens</summary>'+noteRow('Runner west','Enrolled runner · Agent Studio · Last seen 09:41 UTC')+noteRow('API tokens','No personal tool tokens in this snapshot.')+'</details><details><summary>Session limits and break-glass access</summary>'+noteRow('Session limits','Idle timeout · 30 minutes. Absolute lifetime · 8 hours.')+noteRow('Break-glass role','Workspace Owner · Alex Morgan')+'</details><details><summary>Operator grants and activity</summary>'+noteRow('Standing grants','Operator agent · Project scope · Agent Studio')+noteRow('Approvals','No outstanding elevation requests.')+noteRow('Operator activity','09:28 UTC · Runner west claimed AGT-3833.')+'</details>',
 [['summary','Identity summary',5],['access-list','Access register'],['controls','Access controls',3]]];
}
function attention(){
 const rows=pending(),groups=['escalated','review'];
 return [pageHead('Needs you','Review the open decisions.','Open the evidence behind an escalation or review before choosing the next step.')+
 groups.map((k,i)=>heading(k,lanes[k].name,lanes[k].purpose+' · '+rows.filter(t=>t.lane===k).length+' open')+
 (rows.filter(t=>t.lane===k).map(t=>'<article class="decision-row"><span class="decision-icon '+lanes[k].tone+'">'+icon(i?'check':'git')+'</span><div><div class="inline">'+tag(t.key)+chip(t.state,tones[t.state])+'</div><h3>'+esc(t.title)+'</h3><p>'+esc(t.note)+'</p></div>'+linkButton(i?'Review':'Open card',url('detail',t.key),'arrow')+'</article>').join('')||empty('All clear','No decisions in this group.'))).join(''),groups.map(k=>[k,lanes[k].name,rows.filter(t=>t.lane===k).length])];
}
function components(){
 const spec=(name,usage,examples)=>'<section class="spec-row"><div><h3>'+name+'</h3><p>'+usage+'</p></div><div class="spec-examples">'+examples+'</div></section>';
 const testButton=(label,style,attrs='')=>act(label,'demo',label,style,'',attrs);
 const btns=testButton('Primary','primary')+testButton('Secondary','')+testButton('Hover','sample-hover')+testButton('Focus','sample-focus')+
 testButton('Pressed','sample-pressed','aria-pressed="true"')+testButton('Disabled','','disabled')+testButton('Saving…','','aria-busy="true" disabled');
 const controls=spec('Buttons','Idle, hover, focus, pressed, disabled and pending.',btns)+
 spec('Status chips','Each tone carries a written state.',Object.entries(tones).map(([s,t])=>chip(s,t)).join(''))+
 spec('Identity chips','CLI families and long account names. Select an account to read it in full.',Object.keys({Codex:1,Claude:1,Gemini:1,Copilot:1}).map(cli).join('')+act(serviceAccount,'owner',serviceAccount,'owner'))+
 spec('Form fields','Label, value and error stay together.',field('Project','<input value="Agent Studio">')+field('Role','<select><option>Runner</option><option>Owner</option></select>')+field('Account name','<input aria-invalid="true" aria-describedby="error-hint" placeholder="Name required"><small id="error-hint" class="danger">Enter a name.</small>')+field('Scope','<input disabled value="Workspace">'));
 const choice=demoState.componentTab||'Summary';
 const navExamples=spec('Tabs','The selected view stays visible.',tabs([['Summary','list'],['Facts','code'],['Run log','clock',true]],choice,'componentTab')+'<p class="tab-result" role="tabpanel" id="componentTab-panel" aria-labelledby="componentTab-'+choice+'">'+(choice==='Summary'?'1 runner is online.':'Host runner-west · heartbeat 09:41 UTC')+'</p>')+
 spec('Outline / side navigation','Links land on the named section.',outline([['controls','Controls'],['navigation','Navigation'],['feedback','Feedback']]))+
 spec('Context menu','Open an action list by pointer or keyboard.',act('Row actions','menu','example|','', 'more'));
 const gridMode=demoState.gridMode||'Populated';const grid=tabs([['Populated','list'],['Loading','cycle'],['Empty','stack'],['Error','info']],gridMode,'gridMode')+(gridMode==='Loading'?'<p class="grid-message" role="status" aria-busy="true">Loading task rows…</p>':gridMode==='Empty'?empty('No matching tasks','Choose Populated to restore task rows.'):gridMode==='Error'?'<div class="note-row"><p role="alert">Could not load task rows.</p>'+act('Retry','gridMode','Populated')+'</div>':table('spec-grid',['Task','Lane','State'],tasks().slice(0,3).map(t=>[t.key,lanes[t.lane].name,{text:t.state,html:chip(t.state,tones[t.state])},'task|'+t.key])));
 const feedback=spec('Dialog','Open, confirm or dismiss with Escape.',act('Open dialog','exampleDialog','','','layers'))+
 spec('Toast','Announces completion and offers dismissal.',act('Show toast','demo','Settings saved','','check'))+
 spec('Tooltip','Hover or focus the trigger for the full label.','<span class="hint">'+act('Run host','hint','','','server','aria-describedby="host-help"')+'<span role="tooltip" id="host-help">runner-west · Linux</span></span>')+
 spec('Empty state','A quiet result with a next step.',empty('No pending decisions','Return to the board to follow active runs.'));
 return [pageHead('Components','The Studio toolkit.','Inspect the controls, navigation and feedback used throughout this workspace.')+heading('controls','Controls')+controls+heading('navigation','Navigation')+navExamples+heading('grid','Data grid','Select a heading to sort. Open row actions for the underlying card.')+grid+heading('feedback','Feedback')+feedback,[['controls','Controls',4],['navigation','Navigation',3],['grid','Data grid',1],['feedback','Feedback',4]]];
}

/* An illustrative, fixed project snapshot. Times are UTC. */
const projects = {studio:'Agent Studio', runner:'Runner tools'};
const focusLanes=['ready','progress','escalated','review'];
const lanes = {
 backlog:{name:'Backlog',tone:'neutral',purpose:'Captured for later'},
 preparation:{name:'Preparation',tone:'neutral',purpose:'Intake and preparation'},
 orchestrator:{name:'Orchestrator Prep',tone:'review',purpose:'Preparing for pickup'},
 ready:{name:'Ready',tone:'neutral',purpose:'Queued for pickup'},
 progress:{name:'In Progress',tone:'running',purpose:'Runner-owned'},
 failed:{name:'Failed pickup',tone:'warning',purpose:'Runner could not start'},
 unfinished:{name:'Code not complete',tone:'warning',purpose:'Stopped before review'},
 post:{name:'Post Processing',tone:'running',purpose:'Automated review gates'},
 escalated:{name:'Escalated',tone:'danger',purpose:'Operator attention'},
 review:{name:'Human review',tone:'review',purpose:'Decision pending'},
 accepted:{name:'Accepted',tone:'success',purpose:'Acceptance recorded'},
 archive:{name:'Archive',tone:'neutral',purpose:'Outside the active workflow'}
};
const serviceAccount = 'studio-integration-verification-service-account';
const catalog = [
 // project, key, lane, title, current fact, short explanation, CLI, owner, observed
 ['studio','AGT-3988','ready','Surface develop incidents that need an owner','Waiting','Depends on AGT-3965 reaching Accepted.','Codex',serviceAccount,'09:18'],
 ['studio','AGT-3402','ready','Unify status indicators across the board, review header and Result tab when a runner changes ownership','Parked','Gate host offline. Resume after the next healthy probe.','Claude','Review automation','08:46'],
 ['studio','AGT-2017','ready','Reconcile board totals with visible children','Queued','Pickup order 3 · Standard priority','Gemini','Mira Chen','08:32'],
 ['studio','AGT-2049','ready','Quiet resolved warnings in the activity feed','Queued','Pickup order 4 · Standard priority','Copilot','Alex Morgan','08:20'],
 ['studio','AGT-3833','progress','Keep keyboard focus inside the active panel','Running','Core step 2 of 3 · 14 min elapsed','Codex','Runner west','09:28'],
 ['studio','AGT-3792','escalated','Restore the remote review host connection','Blocked','SSH probe failed after 5 attempts. Inspect the gate host.','Claude','Review automation','09:31'],
 ['studio','AGT-2715','review','Unify lane names across the Studio','Pass','Review complete · 3 checks passed','Codex',serviceAccount,'09:34'],
 ['studio','AGT-3965','review','Report missing post-merge test runs','Changes requested','Coverage missing for the overdue test window.','Gemini','Alex Morgan','09:10'],
 ['studio','AGT-4101','backlog','Index archived runner evidence','Captured','Intake note saved. Priority has yet to be assigned.','Codex','Mira Chen','08:06'],
 ['studio','AGT-4102','preparation','Collect baseline host metrics','Preparing','Gathering environment context for the task brief.','Claude','Alex Morgan','08:22'],
 ['studio','AGT-4103','orchestrator','Select the review evidence budget','Preparing','Orchestrator is checking the task contract.','Gemini','Review automation','09:14'],
 ['studio','AGT-4104','failed','Retry an unavailable checkout','Pickup failed','Checkout busy. Runner preparation will retry.','Codex','Runner west','09:12'],
 ['studio','AGT-4105','unfinished','Classify interrupted CLI output','Incomplete','Run stopped before a result could be collected.','Claude','Mira Chen','09:17'],
 ['studio','AGT-4106','post','Verify task-key keyboard navigation','In review','Remote review is grading the branch diff.','Copilot','Review automation','09:32'],
 ['studio','AGT-4107','accepted','Record the integration decision','Accepted','Integrated into develop · Post-merge checks passed.','Codex','Alex Morgan','09:25'],
 ['studio','AGT-4108','archive','Retire the legacy environment label','Archived','Evidence retained in the project task history.','Gemini','Mira Chen','08:11'],
 ['runner','RUN-118','progress','Record runner heartbeat latency','Running','Core step 1 of 3 · 6 min elapsed','Claude','Runner east','09:36'],
 ['runner','RUN-114','review','Expose host admission decisions','Pass','Review complete · 2 checks passed','Copilot','Mira Chen','09:32']
].map(([project,key,lane,title,state,note,cli,owner,time])=>({project,key,lane,title,state,note,cli,owner,time}));
const identities = [
 {name:'Alex Morgan',kind:'Person',role:'Owner',scope:'Workspace',via:'Direct binding'},
 {name:'Mira Chen',kind:'Person',role:'Project admin',scope:'Agent Studio',via:'Studio maintainers'},
 {name:'Studio maintainers',kind:'Group',role:'Project admin',scope:'Agent Studio',via:'Group binding'},
 {name:serviceAccount,kind:'Service account',role:'Operator agent',scope:'Agent Studio',via:'Direct binding'},
 {name:'Runner enrollment',kind:'Service account',role:'Runner',scope:'Runner tools',via:'Direct binding'}
];
const pages = {board:['Board','board'],attention:['Needs you','bell'],operations:['Operations','chart'],access:['Access','key'],components:['Components','blocks'],detail:['Card detail','card']};
const navGroups=[['Workspace',['board','attention','operations']],['Administration',['access','components']]];
const tones = {Captured:'neutral',Preparing:'running','Pickup failed':'warning',Incomplete:'warning','In review':'review',Archived:'neutral',Waiting:'warning',Parked:'neutral',Queued:'neutral',Running:'running',Blocked:'danger',Pass:'success','Changes requested':'warning',Accepted:'success'};
const demoState = {accessTab:'Directory',kind:'All identities',boardView:'Lanes',laneScope:'Focus',zoom:'Overview',sort:{},gridQuery:{},selectedEnvironment:'Stable'};
const query = new URLSearchParams(location.search);
let project=Object.hasOwn(projects,query.get('project'))?query.get('project'):'studio';
const page=document.body.dataset.page;
function edits(){try{return JSON.parse(sessionStorage.getItem('studio-review-decisions')||'{}')}catch{return {}}}
function tasks(){const changes=edits();return catalog.filter(t=>t.project===project).map(t=>({...t,...changes[t.key]}))}
function selectedTask(){const rows=tasks();return rows.find(t=>t.key===query.get('card'))||rows.find(t=>t.key===catalog.find(c=>c.project===project&&c.lane==='review')?.key)||rows[0]}
function pending(){return tasks().filter(t=>['escalated','review'].includes(t.lane))}
function url(pageName,card=''){return pageName+'.html?project='+project+(card?'&card='+encodeURIComponent(card):'')}

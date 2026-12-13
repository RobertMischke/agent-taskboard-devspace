/* Research prototype only. Pure seeded model, independent of the DOM and Studio policies. */
const Pipeline = (() => {
  const defaults = {slots:12, gateSlots:1, reviewSlots:7, strategy:'before', overlap:'serial', shape:'chains', handling:'human', humanDelay:75, arrivalRate:0, wave:19, runMin:25, runMode:60, runMax:140, reviewMin:5, reviewMax:14, fixShare:.22, gateDuration:35, mergeDuration:3, postDuration:35, redProbability:.09, baseConflict:.035, waitRisk:.0012, areaRisk:.11, quota:1600, reset:600, forcedHead:true};
  // Counter-based draws preserve the same card's random workload across strategies.
  function draw(seed, key) {
    let h=(seed>>>0)^2166136261;
    for(const c of key) {h^=c.charCodeAt(0); h=Math.imul(h,16777619);}
    h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;
    return ((h>>>0)+.5)/4294967296;
  }
  function init(config={}, seed=26112026) {
    const cfg={...defaults,...config};
    const s={t:0,seed,cfg,cards:[],events:[],serial:0,nextId:0,quota:cfg.quota,quotaAtReset:null,resets:[],merges:[],log:[],audit:[],busy:{code:0,review:0,gate:0,merge:0},capacity:{code:0,review:0,gate:0,merge:0},wait:{},changes:[]};
    schedule(s,cfg.reset,'reset',null);
    for(let i=0;i<cfg.wave;i++) arrive(s);
    nextArrival(s); dispatch(s);return s;
  }
  function schedule(s,t,kind,id) {s.events.push({t,kind,id,seq:s.serial++});}
  function note(s,c,label) {s.log.push({t:s.t,id:c?.id??null,label});}
  function move(s,c,phase,label) {c.phase=phase;c.since=s.t;c.history.push({t:s.t,phase,label});note(s,c,label);}
  function arrive(s) {
    const n=s.nextId++,chain=n%3,position=Math.floor(n/3)+1;
    const c={id:n,key:String.fromCharCode(65+chain)+position,area:chain===2?'Pipeline':'Runner',dep:s.cfg.shape==='chains'&&n>=3?n-3:null,arrived:s.t,phase:'ready',since:s.t,history:[],round:0,conflicts:0,reviewRound:0,postRound:0,preRound:0,lock:false,integrated:null,done:null,base:s.t,deliveryReady:null,reason:'',workKind:'first pass'};
    s.cards.push(c);move(s,c,'ready','Arrived in Ready');
  }
  function nextArrival(s) {if(s.cfg.arrivalRate>0)schedule(s,s.t-60*Math.log(draw(s.seed,'arrival:'+s.nextId+':'+s.t))/s.cfg.arrivalRate,'arrival',null);}
  const count=(s,p)=>s.cards.filter(c=>c.phase===p).length;
  const activeCode=s=>count(s,'coding');
  const activeGate=s=>count(s,'gate')+count(s,'post');
  function triangular(s,c) {const {runMin:a,runMode:m,runMax:b}=s.cfg,u=draw(s.seed,c.id+':duration');const f=(m-a)/(b-a);return u<f?a+Math.sqrt(u*(b-a)*(m-a)):b-Math.sqrt((1-u)*(b-a)*(b-m));}
  function workDuration(s,c){return c.round===0?triangular(s,c):10+20*draw(s.seed,c.id+':rework:'+c.round);}
  function codeReason(s,c) {
    if(c.dep!==null&&s.cards[c.dep].integrated===null)return 'Dependency '+s.cards[c.dep].key+' not integrated';
    if(s.cfg.overlap==='serial'&&s.cards.some(x=>x.id!==c.id&&x.lock&&x.area===c.area))return 'Same-area lock: '+c.area;
    if(activeCode(s)>=s.cfg.slots)return 'Coding slot';
    if(s.quota+1e-8<workDuration(s,c))return 'Quota until reset';
    return '';
  }
  function dispatch(s) {
    // Rework first, FIFO within each class. Slots lowered below occupancy drain naturally.
    const queued=s.cards.filter(c=>['ready','rework'].includes(c.phase)).sort((a,b)=>(a.phase==='ready')-(b.phase==='ready')||a.since-b.since||a.id-b.id);
    for(const c of queued) {
      c.reason=codeReason(s,c);if(c.reason)continue;
      const duration=workDuration(s,c);s.quota-=duration;c.lock=c.integrated===null;c.base=s.t;c.start=s.t;c.end=s.t+duration;
      move(s,c,'coding',c.workKind+' · '+duration.toFixed(1)+' min');schedule(s,c.end,'codeDone',c.id);
    }
    for(const c of s.cards.filter(c=>c.phase==='reviewWait')) {
      c.reason=count(s,'review')>=s.cfg.reviewSlots?'Review slot':s.quota<2?'Quota until reset':'';
      if(c.reason)continue;s.quota-=2;
      const duration=s.cfg.reviewMin+(s.cfg.reviewMax-s.cfg.reviewMin)*draw(s.seed,c.id+':reviewDuration:'+c.reviewRound);
      c.start=s.t;c.end=s.t+duration;move(s,c,'review','Review round '+(c.reviewRound+1));schedule(s,c.end,'reviewDone',c.id);
    }
    // Placement changes apply to tests not yet started. A passed pre-test stays valid for this round.
    for(const c of s.cards.filter(c=>['gateWait','mergeWait'].includes(c.phase))) {
      if(s.cfg.strategy==='after'&&c.phase==='gateWait')move(s,c,'mergeWait','Pre-merge test skipped by policy');
      else if(s.cfg.strategy==='before'&&c.phase==='mergeWait'&&!c.prePassed)move(s,c,'gateWait','Pre-merge test required by policy');
    }
    for(const c of s.cards.filter(c=>['postWait','gateWait'].includes(c.phase)).sort((a,b)=>a.since-b.since||a.id-b.id)) {
      c.reason=activeGate(s)>=s.cfg.gateSlots?'Gate/test slot':'';if(c.reason)continue;
      const post=c.phase==='postWait',duration=post?(c.prePassed?4:s.cfg.postDuration):s.cfg.gateDuration;
      c.start=s.t;c.end=s.t+duration;move(s,c,post?'post':'gate',post?'Post-merge test':'Pre-merge gate');schedule(s,c.end,post?'postDone':'gateDone',c.id);
    }
    if(count(s,'merging')===0) {
      const c=s.cards.filter(c=>c.phase==='mergeWait').sort((a,b)=>a.since-b.since||a.id-b.id)[0];
      if(c){c.start=s.t;c.end=s.t+s.cfg.mergeDuration;move(s,c,'merging','Serial integration');schedule(s,c.end,'mergeDone',c.id);}
    }
    for(const c of s.cards) {
      if(c.phase==='mergeWait')c.reason='Serial integration lane';
      if(c.phase==='human')c.reason='Person answers at minute '+Math.round(c.end);
    }
    s.audit.push({t:s.t,code:activeCode(s),codeCapacity:Math.max(s.cfg.slots,activeCode(s)),codeTarget:s.cfg.slots,review:count(s,'review'),reviewCapacity:s.cfg.reviewSlots,gate:activeGate(s),gateCapacity:Math.max(s.cfg.gateSlots,activeGate(s)),gateTarget:s.cfg.gateSlots,merge:count(s,'merging')});
  }
  function rework(s,c,kind) {c.round++;c.workKind=kind;c.prePassed=false;move(s,c,'rework',kind+' requested');}
  function handle(s,e) {
    const c=e.id===null?null:s.cards[e.id];
    switch(e.kind) {
      case 'arrival':arrive(s);nextArrival(s);break;
      case 'reset':s.quotaAtReset=s.quota;s.resets.push({t:s.t,left:s.quota});s.quota=s.cfg.quota;note(s,null,'Quota reset');schedule(s,s.t+s.cfg.reset,'reset',null);break;
      case 'codeDone':move(s,c,'reviewWait','Coding complete; waiting for review');break;
      case 'reviewDone':{
        const failed=draw(s.seed,c.id+':reviewFix:'+c.reviewRound++)<s.cfg.fixShare;
        if(failed)rework(s,c,'fix round');
        else {c.deliveryReady=s.t;move(s,c,s.cfg.strategy==='before'?'gateWait':'mergeWait','Review passed');}break;
      }
      case 'gateDone':
        if(draw(s.seed,c.id+':preRed:'+c.preRound++)<s.cfg.redProbability)rework(s,c,'red gate fix');
        else {c.prePassed=true;move(s,c,'mergeWait','Gate green');}break;
      case 'mergeDone':{
        const others=s.cards.filter(x=>x.id!==c.id&&x.area===c.area&&x.lock).length;
        const merged=s.merges.filter(x=>x.area===c.area&&x.t>c.base).length;
        const age=Math.max(0,s.t-c.deliveryReady);
        let probability=Math.min(.85,s.cfg.baseConflict+s.cfg.waitRisk*age+s.cfg.areaRisk*(others+merged));
        const forced=s.cfg.forcedHead&&c.id===0;
        if(forced)probability=c.conflicts<3?1:0;
        c.lastRisk={probability,age,others,merged};
        if(draw(s.seed,c.id+':conflict:'+c.conflicts+':'+c.round)<probability) {
          c.conflicts++;note(s,c,'Conflict '+c.conflicts+' · p='+probability.toFixed(3));
          if(s.cfg.handling==='human') {c.start=s.t;c.end=s.t+s.cfg.humanDelay;move(s,c,'human','Conflict escalated to a person');schedule(s,c.end,'humanDone',c.id);}
          else rework(s,c,'automatic conflict round');
        } else {
          c.integrated=s.t;c.lock=false;s.merges.push({id:c.id,t:s.t,area:c.area});move(s,c,'postWait','Integrated; post-merge test queued');
        }break;
      }
      case 'humanDone':rework(s,c,'person-assisted conflict round');break;
      case 'postDone':
        if(draw(s.seed,c.id+':postRed:'+c.postRound++)<s.cfg.redProbability*(c.prePassed?.25:1)) {c.postRepair=true;rework(s,c,'post-merge repair');}
        else {c.done=s.t;move(s,c,'done','Post-merge green; Done');}break;
    }
    // A merged card's repair is tested again without a second integration/dependency release.
    if(e.kind==='reviewDone'&&c.postRepair&&['gateWait','mergeWait'].includes(c.phase)) {c.postRepair=false;move(s,c,'postWait','Repair reviewed; retest merged card');}
  }
  function accrue(s,to) {
    const dt=to-s.t;
    const values={code:activeCode(s),review:count(s,'review'),gate:activeGate(s),merge:count(s,'merging')};
    const caps={code:Math.max(s.cfg.slots,values.code),review:s.cfg.reviewSlots,gate:Math.max(s.cfg.gateSlots,values.gate),merge:1};
    for(const k of Object.keys(values)){s.busy[k]+=dt*values[k];s.capacity[k]+=dt*caps[k];}
    for(const c of s.cards)if(['ready','rework','reviewWait','gateWait','mergeWait','postWait','human'].includes(c.phase)){const reason=c.reason||c.phase;s.wait[reason]=(s.wait[reason]||0)+dt;}
    s.t=to;
  }
  function evolve(input, until, patch=null) {
    if(until<input.t)throw new Error('Clock cannot go backwards');
    const s=JSON.parse(JSON.stringify(input));
    if(patch) {
      s.cfg={...s.cfg,...patch};s.changes.push({t:s.t,patch});note(s,null,'Rules changed: '+Object.keys(patch).join(', '));
      if('arrivalRate' in patch){s.events=s.events.filter(e=>e.kind!=='arrival');nextArrival(s);}
      // A change to human handling affects the current waiting person as well as new conflicts.
      if(patch.handling==='auto')for(const c of s.cards.filter(c=>c.phase==='human')){s.events=s.events.filter(e=>!(e.id===c.id&&e.kind==='humanDone'));rework(s,c,'automatic conflict round');}
      dispatch(s);
    }
    for(let guard=0;guard<100000;guard++){
      s.events.sort((a,b)=>a.t-b.t||a.seq-b.seq);
      if(!s.events.length||s.events[0].t>until)break;
      const e=s.events.shift();accrue(s,e.t);handle(s,e);dispatch(s);
      if(guard===99999)throw new Error('Event limit exceeded');
    }
    accrue(s,until);return s;
  }
  function simulate(config={},seed=26112026,until=600,changes=[]) {
    let s=init(config,seed);
    for(const change of changes.slice().sort((a,b)=>a.t-b.t)){if(change.t>until)break;s=evolve(s,change.t);s=evolve(s,s.t,change.patch);}
    return evolve(s,until);
  }
  function percentile(a,p){if(!a.length)return null;const b=a.slice().sort((a,b)=>a-b),x=(b.length-1)*p,i=Math.floor(x);return b[i]+(b[Math.ceil(x)]-b[i])*(x-i);}
  function metrics(s) {
    const done=s.cards.filter(c=>c.done!==null),leads=done.map(c=>c.done-c.arrived);
    return {done:done.length,integrated:s.cards.filter(c=>c.integrated!==null).length,arrived:s.cards.length,throughput:s.t?done.length/(s.t/60):0,p50:percentile(leads,.5),p90:percentile(leads,.9),unfinished:s.cards.length-done.length,conflicts:s.cards.reduce((a,c)=>a+c.conflicts,0),quotaLeft:s.quota,quotaAtReset:s.quotaAtReset,util:Object.fromEntries(Object.keys(s.busy).map(k=>[k,s.capacity[k]?s.busy[k]/s.capacity[k]:0])),wait:s.wait};
  }
  return {defaults,init,evolve,simulate,metrics,draw};
})();
if(typeof globalThis!=='undefined')globalThis.Pipeline=Pipeline;

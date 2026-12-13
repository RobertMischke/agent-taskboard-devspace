"""Recreate the research artifacts from this checkout. Reads source; writes results only."""
from pathlib import Path
from html import escape
import csv
import hashlib
import json
import subprocess

ROOT = Path('/home/agent/runner-work/PROJ-002/worktrees/AGT-4153')
OUT = Path('/home/agent/runner-work/tasks/AGT-4153/results')
SHA = '772fc4c0d793e57e9b4a7b7f079060d60470ffd7'

# Each excerpt retains its exact source line numbers and file hash.
SOURCES = [
 ('S01','Review plan and conservative fast fallback','backend/Features/Runner/RemoteReviewPlanBuilder.cs', [(278,310),(376,452)]),
 ('S02','Diagnosis is ownership, not admission','contracts/TaskServer.Contracts/DeliveryFailureDiagnosis.cs',[(1,100)]),
 ('S03','Executor terminal outcome and command verdict','runner/RemoteReviewWorkspace.cs',[(1284,1310),(4105,4155)]),
 ('S04','Immediate integration admission','orchestration-decisions/RemoteDeliveryIntegrationPolicy.cs',[(28,155)]),
 ('S05','Candidate pass reuse','runner/ReviewVerifyResultCache.cs',[(42,95)]),
 ('S06','Baseline results may include red results','runner/ReviewBaselineResultCache.cs',[(45,130)]),
 ('S07','Clean baseline retry and eviction trigger','contracts/TaskServer.Contracts/ReviewCachedBaselinePolicy.cs',[(18,114)]),
 ('S08','Review retry cap and schedule','backend/Features/Runner/AttemptAuthorityService.cs',[]),
 ('S09','Content admission binds settled evidence','backend/Features/Tasks/Acceptance/CompletionContentEvidence.cs',[(132,220)]),
 ('S10','Completion content refusals','backend/Features/Tasks/Acceptance/CompletionContentPolicy.cs',[(64,135)]),
 ('S11','Acceptance policy and autonomy floor','orchestration-decisions/AcceptanceRailDecisionPolicy.cs',[(82,167)]),
 ('S12','Guarded host discards Accept','backend/Features/Tasks/Acceptance/AcceptanceRailHostedService.cs',[(252,263),(325,355)]),
 ('S13','Compile train exact-tree reuse and isolation','backend/Features/Pipeline/PostMerge/MergeIntoDevelopRunner.PostMergeTrain.cs',[(8,31),(57,111)]),
 ('S14','Fast and balanced merged-tree gate','backend/Features/Pipeline/PostMerge/PostMergeIntegrationPolicy.cs',[(1,105)]),
 ('S15','Two conflict rounds and progress guard','orchestration-decisions/IntegrationConflictPolicy.cs',[(1,70)]),
 ('S16','Conflict prompt claims runner owns merge','backend/Features/Pipeline/IntegrationContinuationPrompt.cs',[(52,89)]),
 ('S17','Runner aborts failed continuation merge','runner/GitWorkspace.cs',[(383,425)]),
 ('S18','Standalone integration has different stopping rules','orchestration-decisions/IntegrationResultPolicy.cs',[(1,100)]),
 ('S19','Deadline placement onto gate capacity','backend/Features/Pipeline/PostMerge/PostMergeGateScheduler.cs',[(18,57),(60,96)]),
 ('S20','Post-merge priority and supersession','orchestration-decisions/PostMergeSchedulingPolicy.cs',[(1,65)]),
 ('S21','Post-merge suite and lint selection','runner/PostMergeRunPlan.cs',[(14,85)]),
 ('S22','Per-test classification and line stops','orchestration-decisions/RedTestTriagePolicy.cs',[(5,28),(46,91),(139,194)]),
 ('S23','Shared held-area matching and repair exemption','orchestration-decisions/HoldScopePolicy.cs',[(14,100)]),
 ('S24','Quarantine lifecycle and release admission','orchestration-decisions/TestQuarantineLifecyclePolicy.cs',[(1,100)]),
 ('S25','Repairs now enter Ready, two-hour owner ask remains','orchestration-decisions/RedDevelopRepairPolicy.cs',[(60,110),(124,163)]),
 ('S26','Legacy red receipt and active triage in shadow','backend/Features/Pipeline/PostMerge/PostMergeIncidentService.Triage.cs',[(22,52),(170,197),(224,242),(355,404)]),
 ('S27','Guardian authority activation and shadow application','backend/Features/Personas/LineGuardianStore.cs',[(40,61),(143,164)]),
 ('S28','Guardian bounds and owner grants','orchestration-decisions/LineGuardianPolicy.cs',[(9,80)]),
 ('S29','Publication recovery skips abandoned batches','backend/Features/Pipeline/BatchGate/BatchGatePilotService.PublicationCoordinator.cs',[(68,104),(280,299)]),
 ('S30','Three-attempt durable settlement','backend/Features/Pipeline/BatchGate/BatchGatePilotService.Settlement.cs',[(6,57)]),
 ('S31','Actual project command and suite inventory','.agent-studio/project.yml',[(1,100)]),
 ('S32','Completion transition is one shared admission path','backend/Features/Tasks/TaskTransitionService.cs',[(1658,1683),(1740,1840),(1880,1902)]),
 ('S33','Containment and deliverable contract','backend/Features/Tasks/Acceptance/CompletionContractPolicy.cs',[(83,163)]),
 ('S34','No automatic testing-strategy fallback','backend/Features/Pipeline/PostMerge/PostMergeModeService.cs',[(5,38),(63,75)]),
 ('S35','Gate queue timeout still escalates','orchestration-decisions/GateQueueStallPolicy.cs',[(1,95)]),
 ('S36','Gate environment retry still parks','orchestration-decisions/GateEnvironmentRetryPolicy.cs',[]),
 ('S37','Budget cannot transfer unmet requirements','orchestration-decisions/ReviewBudgetPolicy.cs',[(22,105)]),
 ('S38','Exact evidence, six-hour measurement coverage and acceptance','docs/system/domains/pipeline.md',[(293,380),(387,440)]),
 ('S39','Current review content contract and caching distinctions','docs/system/domains/review.md',[(418,458),(1192,1273)]),
 ('S40','Prior Red test isolation Dossier and delivery appendix','docs/red-test-isolation/index.html',[(333,362),(731,813)]),
 ('S41','Prior Gates Dossier and dated boundary','docs/operations/gates/index.html',[(132,220),(633,672)]),
 ('S42','Standalone publisher checks holds, then merges and pushes','runner/RemoteIntegrationDaemon.cs',[(184,239)]),
 ('S43','Nonblocking test attribution has a narrow exemption','contracts/TaskServer.Contracts/ReviewUnattributedTestFailurePolicy.cs',[(1,25)]),
 ('S44','Different failure sets and host crash attribution','runner/ReviewTestFailureAttribution.cs',[(28,78)]),
 ('S45','Claim admission preserves last integration grant','task-server/TaskServerGateStore.cs',[(348,385)]),
 ('S46','Conflict receipts persist until relevant facts change','backend/Features/Pipeline/IntegrationConflictRecovery.cs',[(45,77),(125,146)]),
 ('S47','Conflict recovery route and budget cap','backend/Features/Pipeline/IntegrationAgentRoundService.cs',[(133,162),(205,235),(245,280)]),
 ('S48','Failed outcome taxonomy and bounded queueing','backend/Features/Pipeline/BuildTestGateRunner.cs',[(10,54),(580,632),(931,965)]),
 ('S49','Decision-library ownership and engine stops','docs/system/contracts/orchestration-decisions.md',[(1,48),(86,102)]),
 ('S50','Research delivery convention','docs/operations/research-deliverables/index.html',[(133,146)]),
 ('S51','Canonical language and diagram conventions','docs/start/contribution-and-style-guide.html',[(112,153)]),
 ('S52','Baseline and gate inventory in the index','docs/start/README.md',[(124,153)]),
 ('S53','Cause breaker already groups infrastructure failures','backend/Features/Runner/CauseBreaker/CauseBreakerPolicy.cs',[]),
 ('S54','Acceptance readiness uses completion preview','backend/Features/Tasks/Acceptance/AcceptanceReadinessService.cs',[(36,91)]),
 ('S55','Remote result-envelope retry boundary','backend/Features/Runner/RemoteDeliveryFailure.cs',[(8,26),(177,206)]),
 ('S56','Standalone integration queue has source identity, no merged-tree gate certificate','task-server/TaskServerReviewLoopStore.cs',[(447,489)]),
 ('S57','Main promotion requires actual full-suite execution','backend/Features/Pipeline/PreMainTestGate.cs',[(5,66)]),
 ('S58','Shared test process envelope','contracts/TaskServer.Contracts/TestEnvelope.cs',[(9,65)]),
]

CENSUS = [
 # id, diagram, trigger, present reaction, scope, target disposition, slice, source
 ('C01','A','Incomplete immutable result envelope','One retry, then unverified-delivery escalation after two consecutive failures','card','Keep evidence refusal; shared publication repair, one incident if exhausted','G12','S55'),
 ('C02','A','Definition absent, invalid or no verify inventory','Plan refuses delivery or verification cannot start','project/card','Keep configuration refusal; create one configuration repair obligation','G12','S04,S48'),
 ('C03','A','Confirmed new deterministic product failure','Review blocks; automatic rounds are bounded','card','Keep machine hold and bounded correction, ask only if requirement or risk must change','G11','S02,S37'),
 ('C04','A','Measured red base on build/lint/general command','Environment diagnosis can settle as ReviewInfra despite ChargesCard=false','many cards','Admit unaffected card on bound branch-debt disposition; route branch repair once','G01','S02,S03,S04'),
 ('C05','A','Unattributable test result becomes concerns','Narrow test-attribution exception avoids ReviewInfra, but applicable build-tests admission still requires pass or N/A','card','One nonblocking measurement disposition across grading and integration','G01','S03,S04,S43,S44'),
 ('C06','A','Baseline unavailable, interrupted clean repeat or no proof tests ran','Infrastructure retry, then park; absent evidence never proves pass','card/host','Keep unknown state, shared cause wait and fresh bounded probe','G02,G12','S03,S39'),
 ('C07','A','Red baseline-result cache is reused','24-hour baseline cache can reuse failure evidence; clean recheck is conditional','cards on same base','Keep passes reusable; remeasure negative baseline after cause/envelope change','G02','S06,S07'),
 ('C08','A','Review infrastructure budget exhausted','Two retries, backoff 1 then 3 minutes, then Escalated unless cause breaker owns wait','card/fleet','One shared cause incident and health-triggered release, no per-card human requeue','G12','S08,S39,S53'),
 ('C09','A','Old diagnosis contract, missing model or unavailable host','Unsupported contract can escalate immediately; capability absence queues; malformed aspects have bounded retry','host/cards','Capability admission, host repair and progress probe; decision only for authority or spend','G12','S39'),
 ('C10','A','Content/semantic hard block exceeds lifetime or repeated-block budget','Unmet requirement stays blocking and can escalate; quality findings may transfer','card','Keep real requirement decision; transfer only eligible quality work with durable follow-up','G11','S37'),
 ('C11','B','Strict batch has no partner or reaches formation deadline','Per-task gate fallback; suite failures can escalate with no fix round in batch route','batch/card','Retain strict opt-in; bounded card correction and isolate red members without operator sorting','G11','S38,S49'),
 ('C12','B','Strict batch red or interrupted isolation','Paused/red state, diagnostics and per-task handoff; host outage may wait on probe','batch','Automatic finite isolation or conservative per-task measurement with explicit ownership','G11,G12','S38,S49'),
 ('C13','B','Machine gate queue cap or execution budget spent','Queue overrun requeues up to cap then capacity escalation; execution overrun settles as failure','gate lane/card','Capacity incident once; age-prioritized admission; never label timeout a product defect','G06,G12','S35,S48'),
 ('C14','B','Environment retry ladder exhausted','GateEnvironmentRetryAction.Park; transport instead waits for host probe','card/host','Extend existing host-probe model to all exhausted recoverable causes','G12','S36'),
 ('C15','B','Fast merged-tree compile red','Reject/roll back candidate, isolate compile-breaking member; preserve branch custody','card/train','Keep stop and automatic repair; add merged-tree lint before publication','G07,G11','S13,S14'),
 ('C16','B','Balanced overlap or uncertain merge','Work-package test gate added; red blocks merged delivery','card','Keep as owner-selected strategy, default asynchronous area policy','G17','S14'),
 ('C17','B','Monolith conflict round budget spent','Up to two automatic rounds per card and target, possibly lower configured limit; then person','card/overlapping paths','Repair custody, require changed relevant facts, bounded conflict resolution then explicit ambiguity decision','G04','S15,S16,S17,S47'),
 ('C18','B','Same conflict presented without relevant changed facts','Durable collision replay/reservation prevents retry and lets older overlapping delivery keep order','overlapping paths','Keep no-progress guard; wait with cause and next probe, do not erase by restarting','G04','S46'),
 ('C19','B','Standalone integration conflict, generic failure or three stale-base attempts','Conflict and generic failure escalate immediately; stale base requeues below three attempts','card','Use shared recovery and bounded progress policy through standalone adapter','G05','S18,S42'),
 ('C20','B','Publication fence, SHA, lease, branch custody or push cannot be proven','Publication refused, recovery journal retained; merged locally is not durable completion','branch/card','Keep integrity stop; shared infrastructure recovery; require merged-tree authorization on standalone path','G12,G18','S32,S33,S42,S48,S56'),
 ('C21','B/E','Active confirmed line stop','All ordinary integration held, repair cards exempt','project','Keep only for confirmed build/prepare/base failure or explicit risk cap; automated repair','G09,G14','S22,S24,S42'),
 ('C22','B/E','Held routine-test quarantine overlaps changed paths','Integration requeues with BlockedFailingArea, no new coding round; repair/revert exemptions','area','Keep narrowly scoped machine wait and lift on two covering passes','G13','S23,S24'),
 ('C23','D','No post-merge capable gate host or fallback coding capacity busy','Gate path unavailable, run fallback waits; no execution hosts can close window unmeasured','measurement','Host incident and deadline obligation; no silence or false measured state','G06,G12','S19,S38'),
 ('C24','D','Continuous merge arrivals outrank due measurement','QueuePriority(post-merge)=1, merge=0; post-merge cannot consume last integration grant','measurement/project','Reserve aging opportunity for post-merge while preserving bounded merge capacity','G06','S20,S45'),
 ('C25','D','Queued/materializing window superseded or coverage absent','Supersession allowed before tests; pending/missing coverage and Needs you occurrence, six-hour overdue boundary','measurement','Do not supersede past deadline; health-triggered retry; owner sees uncertainty age','G06,G16','S19,S20,S38'),
 ('C26','D/E','Fast affected window omits base tests; prepare/build fails before per-test ledger','Base only on full non-nightly selection; legacy red receipts become line stop','project','Mandatory base window and typed twice-confirmed prerequisite receipt','G08,G09','S21,S26'),
 ('C27','E','Fourth held or ninth total quarantine would be created','Cap requests owner; fourth held can add line stop','project/area','Keep explicit risk-limit decision; group same-cause tests before cap calculation','G14','S22,S24'),
 ('C28','E','Line stop 60 min, legacy incident 2 h, expiry 24/48 h or relapse','Named owner questions, one renewal while repair in Progress/Auto Review; no automatic strategy fallback','incident','Timers report progress; ask for exception, unsafe revert or authority expansion only','G14','S22,S25,S34'),
 ('C29','E','Guardian model/compute cap or unsafe requested operation','Owner item or refusal; one shadow week required before live','incident/project','Keep bounded authority and once-only classification; owner grants only for explicit exceptions','G13,G14','S27,S28'),
 ('C30','B','Abandoned publication recovery repeats','Current code skips abandoned/settled records, three durable attempts for exceptions; older production loop is not the present rule','batch history','Already addressed; verify deployed behavior, retain settlement and expose unresolved custody once','G16,G17','S29,S30'),
 ('C31','F','Guarded default after acceptance policy returned Accept','Host increments Held and discards automatic acceptance even at autonomy >=2','all integrated cards','Remove host veto in favor of pure explicit acceptance authority plus unchanged completion admission','G03','S11,S12'),
 ('C32','F','Autonomy below 2, explicit hold or decision card','Rail ignores automatic acceptance, decision guard preserves owner choice','card/project','Keep explicit human scope and decision holds; default automatic verified acceptance','G03','S11,S32'),
 ('C33','F','Content is concerns but no bound admission receipt','New receipt admits advisory/spent-budget concerns; legacy literal concerns still refused','legacy card','AGT-4096 fix exists; recover only provable settlement, otherwise fresh scoped review','G03,G16','S09,S10,S39'),
 ('C34','F','Wrong brief, stale/missing run, unsettled report, absent follow-up or required report','Completion refuses with lineage/content reason','card','Keep contract; machine settlement repair or re-review, owner only if authored intent changed','G12','S09,S10,S32'),
 ('C35','F','Contained delivery lacks exact verification or batch release receipt','Acceptance remains pending/refused; contained alone is insufficient','card','One certificate from actual merged-tree evidence and covering measurement','G10','S32,S33,S54'),
 ('C36','F','No effective delivery, all commits superseded or code-free result unnamed','Completion contract refuses; override cannot replace required research report','card','Keep truthful completion claim; automatic evidence reconstruction when provable','G12','S10,S33'),
 ('C37','control','Engine unavailable, receipt apply fails or fallback engine release stalls','Engine waits, then feed alert; deterministic refusal settles failed, retryable apply bounded; fallback stall may escalate GateInfra','occurrence/card','Retain single decision owner; repair/replay occurrence once, shared incident after budget','G12','S49'),
 ('C38','release','Held quarantine or line stop at release; nightly/release checks red','Release denied while line stop or held quarantine active; release suite remains separate','release','Keep release boundary and explicit risk exception, not an operator gate for each integration','G17','S24,S38,S57'),
]

SLICES = [
 ('G01','Unify nonblocking review admission',[], 'S02,S03,S04,S43', 'One shared disposition carries branch debt, measured unattributable tests and quarantine evidence through executor grading, authoritative report admission and integration. Preserve actual exit codes and original verdicts.', 'Red-base lint and measured nonblocking test concerns admit an unaffected delivery; a new reproduced card regression still blocks. Monolith and Task Server return the same decision.'),
 ('G02','Make negative baseline evidence probeable',['G01'], 'S05,S06,S07', 'Keep passed candidate reuse. Record negative baseline provenance and invalidate or bypass its reuse after environment/cause recovery; require one clean reference probe per cause episode, not per waiting card.', 'Unchanged failing cause does not burn all cards; changed envelope forces fresh evidence; no failed candidate result is reused; missing evidence stays unknown.'),
 ('G03','Honor automatic acceptance authority',['G01'], 'S11,S12,S32', 'Remove the host guarded veto through a shared decision fact for automatic verified acceptance. Keep guarded containment checks, explicit holds, autonomy floor and completion preview. First activate only already fully verified strict deliveries.', 'An integrated verified eligible card completes once without an operator click; an unverified, held or stale card does not. Do not disable DeliveryChain:Guarded globally as a shortcut.'),
 ('G04','Repair conflict-round workspace custody',[], 'S15,S16,S17,S46', 'Have platform preparation return a typed merge-prepared, conflicts-materialized or preparation-failed state and generate continuation text from it. The platform retains Git ownership and commit mapping.', 'Replay the abort/prompt incident: conflicted files and both sides are present for resolution; prompt cannot claim a merge that was aborted. Unchanged collision does not consume a fresh round.'),
 ('G05','Align standalone integration recovery',['G04'], 'S18,S42', 'Map standalone conflict and stale-base outcomes into the same bounded recovery obligation as the monolith. Retain publication leases and per-path reservation; require changed relevant facts before another try.', 'The first recoverable standalone conflict creates a machine recovery obligation, not immediate Escalated. The same no-progress collision stays one incident; genuine ambiguous resolution asks once.'),
 ('G06','Guarantee a due measurement claim',[], 'S19,S20,S45', 'Add age-based claim priority and one bounded post-merge opportunity after deadline, using existing gate transport and slot admission. Freeze the overdue subject rather than superseding it repeatedly.', 'Under a sustained merge queue a due window starts within the configured start SLO; merge capacity continues within declared grants. A host without gate:post-merge creates one host obligation, not a silent delay.'),
 ('G07','Check merged-tree lint in the train',[], 'S13,S14,S31', 'Extend the existing fast train with declared bounded lint alongside compile, preserving exact-tree reuse and member isolation. Compare known branch lint debt against baseline; a new combined failure records its interaction set. No routine test suite is added to the synchronous train.', 'Two individually green cards whose combination violates lint cannot publish the combined tip; the rejected member receives actual merged-tree output and the unaffected train resumes.'),
 ('G08','Always measure the small base in merge windows',['G06'], 'S21,S31', 'Add base suites to every merge window independently of affected routine selection; record base selection and budget separately. Reuse exact evidence only when the base profile and environment match.', 'A fast mapped change cannot omit product-start or the envelope canary. Unknown affected coverage falls back conservatively and remains visibly declared.'),
 ('G09','Type failures before test execution',['G08'], 'S22,S26,S48', 'Produce prerequisite prepare/build/lint receipts with command, fingerprint, category, repeat and reference-envelope facts, so the incident host does not need legacy red-without-tests inference.', 'Environment prepare failure is inconclusive; twice-confirmed product build/base failure creates a line stop with repair exemption. Lint has its declared disposition. No generic missing per-test ledger becomes automatic product blame.'),
 ('G10','Bind asynchronous acceptance to covering evidence',['G03','G08','G09'], 'S32,S38,S54', 'Add one acceptance certificate joining current delivery, brief, settled content admission, published merge/tree, gate profile, envelope and first completed covering window. Allow unrelated active quarantine only as a named exclusion that does not affect this delivery.', 'Integrated-but-unmeasured remains machine-owned pending; a qualifying covering run automatically completes once; an unrelated later red tip neither invalidates a sound certificate nor reopens a completed suspect.'),
 ('G11','Give hard card failures a bounded correction route',['G01'], 'S37,S49', 'Replace zero-round strict fallback parking with the existing card-level correction budget and exact failure evidence. Never degrade unmet requirements, compile failure or known card-owned failing tests into pass.', 'A deterministic card defect receives one budgeted correction when budget remains; repeated unchanged failure stays held under one obligation. A requirement/risk change becomes a genuine owner decision.'),
 ('G12','Settle exhausted infrastructure as one cause obligation',['G01','G02'], 'S08,S36,S49,S53', 'Reuse the cause-breaker/host-outage pattern for exhausted review, gate and acceptance-recovery infrastructure chains. Keep card waiters linked; release on a bounded health probe with fresh plans. Recover authoritative receipts through existing services.', 'Twenty cards sharing broken lint/tooling yield one repair/capacity incident and zero manual card moves. Restart preserves budgets and waiter identity. Unknown or fenced evidence is never promoted to pass.'),
 ('G13','Activate the built guardian on evidence',['G09'], 'S23,S24,S26,S27,S28', 'Operational pilot card: export the existing shadow comparison, inspect evidenced mistakes, confirm seven complete days and enable one project through the existing authority API. Use current system triage while shadow remains.', 'No activation before the shadow-week guard; both model and deterministic dispositions are auditable; holds/lifts/repair exemption work on both adapters. Switching back to shadow retains existing incident custody.'),
 ('G14','Ask on risk changes rather than elapsed time',['G09','G12','G13'], 'S22,S25,S28', 'Make two-hour and progress-only questions digest entries. Keep owner decisions for unsafe/coupled revert, quarantine cap or expiry exception, recurrence beyond policy, requirement change and added authority/spend. Group one failure cause before counting separately limited risks.', 'An unchanged healthy repair at two hours creates no new decision. A fourth held independent risk still requests one explicit choice. Expiry never silently removes a hold or creates a green claim.'),
 ('G15','Show one digest and one exception queue',['G10','G12','G14'], 'S38,S54', 'Project one daily digest from existing receipts: integrated/accepted/pending counts, oldest coverage gap, repaired incidents, exclusions and consumed budget. Needs you contains only unresolved policy choices with evidence, options and recommended default.', 'One incident links all affected cards and its next automatic action. No healthy card asks for retry/accept. Digest is an in-product projection; external messaging requires separate owner authorization.'),
 ('G16','Join the flow ledger and audit old blocked cohorts',[], 'S29,S30,S38,S39', 'Read-only measurement card: join run/review/delivery/merge/window/acceptance ids and inventory deployed versions/settings. Check the fifteen content refusals, twenty review victims and forty-five abandoned batches; identify supported recovery through the existing application APIs without mutating the cohort in this measurement card.', 'Report counts already recovered, still blocked, provably recoverable and unknown. No abandoned batch is recovered repeatedly; terminal publication exceptions remain one custody incident. Reused baseline and candidate evidence are counted separately.'),
 ('G17','Roll out against the seven incident scenarios',['G05','G07','G10','G11','G13','G15','G16','G18'], 'S38,S40', 'One project rollout card, no new execution architecture: controlled incident replays, then seven comparable production days and rollback evidence. Keep strict as an explicit owner option and full release verification intact.', 'Meet the flow and correctness criteria in this report or retain the prior authority. Zero false completion, untested publish claims, duplicate repair cards, or manual victim-card requeues; report exposure and all misses.'),
 ('G18','Require standalone merged-tree authorization',['G05','G07'], 'S42,S56', 'Bind standalone publication to the exact combined candidate tree, selected synchronous profile and current fenced gate receipt. Use the existing claimable gate authority for build/lint before push; if no matching authorization exists, keep a machine-owned gate obligation rather than treating card review as merged-tree proof.', 'The standalone publisher cannot push a newly combined tree with only the two cards individual review passes. Tip movement invalidates authorization and queues a new bounded candidate; the accepted certificate identifies the actual profile and tree.'),
]

def source_html(css):
    blocks=[]
    for ident,title,path,ranges in SOURCES:
        raw=(ROOT/path).read_bytes(); lines=raw.decode().splitlines()
        if not ranges:
            terms={'S08':['ReviewInfrastructureRetryBudget','ReviewInfrastructureRetryBackoff'],
                   'S36':['public static GateEnvironmentRetryDecision','MaxAttempts','Park'],
                   'S53':['Decide','Threshold','Probe']}[ident]
            indices=[i for i,l in enumerate(lines) if any(t in l for t in terms)]
            # bounded evidence windows; overlapping lines are removed below
            ranges=[(max(1,i-5),min(len(lines),i+16)) for i in indices[:5]]
        used=set(); excerpts=[]
        for start,end in ranges:
            selected=[f'{i:5d}  {lines[i-1]}' for i in range(start,min(end,len(lines))+1) if i not in used]
            used.update(range(start,min(end,len(lines))+1))
            excerpts.append(escape('\n'.join(selected)))
        blocks.append(f'<section id="{ident}"><h2>{ident} · {escape(title)}</h2><p><code>{escape(path)}</code><br>SHA-256 <code>{hashlib.sha256(raw).hexdigest()}</code></p><pre>'+ '</pre><pre>'.join(excerpts)+'</pre></section>')
    return f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Research: source evidence</title><style>{css}</style><main class="article"><header class="page"><p class="kicker">Research · Evidence companion</p><h1>Source evidence</h1><p>AGT-4153 · repository {SHA} · 27 November 2026. Excerpts preserve source line numbers. File hashes cover full original files. No runtime observation is implied. <a href="../report.html">Primary report</a>.</p></header>'+''.join(blocks)+'</main></html>'

def ref(ids):
    return ' '.join(f'<a class="ref" href="dossier/sources.html#{x.strip()}">[{x.strip()}]</a>' for x in ids.split(','))

def render():
    css=(OUT/'style.txt').read_text()
    body=(OUT/'body.txt').read_text()
    rows=[]
    for ident,node,trigger,now,scope,target,sl,src in CENSUS:
        rows.append(f'<tr id="{ident}"><td><b>{ident}</b><br>{node}</td><td><b>{escape(trigger)}</b><p>{escape(now)}</p></td><td>{escape(scope)}</td><td>{escape(target)}<br><a href="#slices">{sl}</a> {ref(src)}</td></tr>')
    slices=[]
    for ident,title,deps,src,deliver,accept in SLICES:
        slices.append(f'<article class="slice" id="{ident}"><h3>{ident} · {escape(title)}</h3><p class="meta">Depends on: {escape(", ".join(deps) or "none")} · Estimate: one card · {ref(src)}</p><p>{escape(deliver)}</p><p><b>Done when:</b> {escape(accept)}</p></article>')
    body=body.replace('{{CENSUS}}',''.join(rows)).replace('{{SLICES}}',''.join(slices))
    import re
    body=re.sub(r'\[\[(S\d+(?:,S\d+)*)\]\]', lambda m:ref(m.group(1)),body)
    document=f'<!doctype html>\n<html lang="en" data-document-pattern="concept"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>Research: Gates that measure, automatic recovery and acceptance | Draft Dossier</title><style data-article-template="v2">{css}</style></head><body><main class="article">{body}</main></body></html>\n'
    (OUT/'report.html').write_text(document)
    # Same publication content, with companion paths rebased for its folder.
    mirror=document.replace('href="dossier/', 'href="')
    for companion in ['status.md','prompt.md','build-research.py','validate-results.py','style.txt','body.txt','verification.json','preparation-manifest.json']:
        mirror=mirror.replace(f'href="{companion}"',f'href="../{companion}"')
    mirror=mirror.replace('href="index.html"','href="../report.html"')
    (OUT/'dossier/index.html').write_text(mirror)
    (OUT/'dossier/sources.html').write_text(source_html(css))
    with (OUT/'dossier/stop-census.csv').open('w',newline='') as f:
        w=csv.writer(f);w.writerow(['id','diagram_node','trigger','present_reaction','scope','target','slice','sources']);w.writerows(CENSUS)
    decisions=json.loads((OUT/'dossier/decisions.json').read_text())
    workbench=dict(schemaVersion=1,id='gate-topic-target-state',key='gate-topic-target-state', title='Research: Gate topic target state',summary='Draft research: unify measurement dispositions, preserve exact delivery evidence, automate recovery and acceptance, and reserve owner attention for changes in risk or intent.',entrypoint='index.html',status='decision-pending',phase='decision-ready',pattern='concept',updatedAt='2026-11-27T00:00:00Z',sourceTaskKeys=['AGT-4153'],relatedTaskKeys=['AGT-4077','AGT-4075','AGT-4076','AGT-4096','AGT-4051','AGT-3988'],buildsOn=['docs/operations/gates/','docs/red-test-isolation/','docs/operations/pipeline-delivery-target/'],tags=['gates','acceptance','post-merge','research'],openDecisions=decisions,implementationTasks=[])
    for ident,title,deps,src,deliver,accept in SLICES:
        workbench['implementationTasks'].append(dict(id=ident,title=title,dependsOn=deps,acceptanceScope={'deliveryMode':'bounded-slice','slice':ident,'criteria':[accept]},promptMarkdown=f'# {ident}: {title}\n\nResearch proposal only. Read the primary report and owner decisions before implementation.\n\nDependencies: {", ".join(deps) or "none"}.\n\nDeliver: {deliver}\n\nAcceptance: {accept}\n\nSources: {src}. Preserve decision-library ownership and platform-owned Git. Update touched domain documentation when behavior changes.'))
    (OUT/'dossier/workbench.json').write_text(json.dumps(workbench,indent=2)+'\n')

if __name__ == '__main__':
    render()

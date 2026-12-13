# Card drafts of the read-only audits

Generated 2026-11-27T10:25Z by audit-drafts.js. "open" means: no card with this title exists on the board.
Promote with promote-audit.js after checking overlaps with overlap.js.
216 of 312 drafts are open.


## AGT-4077 · Census: every place where a gate, a check or missing evidence can hold, park, escalate or refuse a card - and 

5 of 12 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| C01 | AGT-4096 (6-completed) |  | Use one delivery-bound content disposition so accepted concerns can complete without a human override. |
| C02 | open |  | Give generated repair cards bounded Ready admission despite optional preparation and ordinary backlog. |
| C03 | AGT-4097 (6-completed) | C02 | Make integration conflict handoff truthful and give exhausted recovery an automatic repair disposition. |
| C04 | AGT-4098 (4-auto-review) | C01 | Resolve integration-dependency and unavailable-capability blockers before escalating agent prose. |
| C05 | open | C02, C03 | Keep stale-verdict recovery automatic across gate-host failures and transient fresh-review admission. |
| C06 | AGT-4099 (2-ready) | C01, C03, C04 | Share deterministic gate dispositions between review grading and delivery admission so non-blocking concerns cannot contradict a passing summary. |
| C07 | open | C02, C03, C05 | Give due post-merge windows bounded admission and distinguish reported liveness from verified coverage. |
| C08 | open | C01, C04, C06 | Apply authorized automatic acceptance in guarded mode and retry when completion evidence changes. |
| C09 | open | C02, C03, C05, C07 | Route batch member reds into bounded fix rounds and charge pre-check rounds to the shared ledger. |
| C10 | AGT-4100 (2-ready) | C02, C03, C05, C07, C09 | Transfer exhausted gate-environment retries to host repair and healthy placement without reopening product coding. |
| C11 | AGT-4101 (2-ready) | C01, C04, C06, C08, C09 | Bound review-plan-skew recovery within the shared card ledger and pin the plan being repaired. |
| C12 | AGT-4102 (2-ready) | C01, C02, C03, C04, C05, C06, C07, C08, C09, C10, C11 | Keep machine-owned gate recovery out of Needs you and label exhausted review faults by their actual phase. |

## AGT-4079 · Read-only audit: concurrent writes and shared state in the API - stores, files, caches and locks that can corr

7 of 12 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| intent | AGT-4119 (6-completed) |  | Serialize follow-up reservation so the reserved bytes, worker prompt and acknowledgement identify the same intent. |
| collections | AGT-4120 (6-completed) | intent | Preserve concurrent commit, token-receipt and merge-add tag mutations in one atomic task update. |
| durability | AGT-4121 (6-completed) |  | Flush review recovery journals and durable handoff sidecars before acknowledging their authority commits. |
| brief | open | collections | Publish authored brief content and identity as one recoverable revision. |
| settlement | AGT-4122 (3-progress) | durability | Fence delivery-settlement updates by review generation and advance stages atomically. |
| references | open | brief | Validate and commit dependency changes against one graph revision without losing incremental edits. |
| flat_move | AGT-4123 (6-completed) |  | Refuse flat-layout lane moves when the authoritative state write fails. |
| projection | open |  | Keep store projections and optimistic append versions consistent through refresh and concurrent writes. |
| quality | open |  | Serve only the current quality-review verdict and prevent latest-index regression. |
| bus | open |  | Include every acknowledged in-process bus append in a concurrently loaded projection. |
| lifecycle | open |  | Publish lifecycle snapshots atomically through one attempt-fenced writer. |
| watcher | open |  | Order Watcher case and proposal mutations so cached state always matches committed files. |

## AGT-4080 · Read-only audit: what a restart loses - every in-flight operation of the API, the task server and the hosts ac

7 of 12 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| restart-rollback | AGT-4114 (6-completed) |  | Retain the failed integration rollback obligation until the exact branch reset is durably complete. |
| restart-barrier | AGT-4115 (6-completed) | restart-rollback | Block integration admission until startup repair finishes under the shared publication lock. |
| restart-fence | AGT-4116 (6-completed) |  | Replace integration fence files atomically so process termination cannot strand the publication lane. |
| restart-local | open |  | Persist local CLI launch custody before spawn and retain terminal receipts until finalization is acknowledged. |
| restart-intent | open | restart-local | Preserve queued continue prompts through atomic saves and recover ownerless preclaim reservations after restart. |
| restart-updater | open |  | Resume interrupted checkout updates and restore runner admission from durable phase obligations. |
| restart-postmerge | AGT-4117 (4-auto-review) |  | Persist post-merge checkpoints and terminal receipts so host restart does not lose evidence or block the next run. |
| restart-push | AGT-4118 (6-completed) |  | Recover every managed project push by repository, branch and approved SHA after API restart. |
| restart-turn | open |  | Persist accepted orchestrator turns with full input and restore their custody after API restart. |
| restart-hosts | open |  | Retain expected host inventory so offline hosts remain visible and alertable across API restarts. |
| restart-pullgate | open |  | Reconnect pull-gate jobs to their owners after API restart and isolate interrupted or corrupt claims. |
| restart-lease | open | restart-intent | Make supported integration lease ownership and monotonic fencing survive authority restart. |

## AGT-4081 · Read-only audit: failures that disappear - swallowed exceptions, unobserved background work and endless retrie

8 of 9 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| C01 | open |  | Refuse lane changes, completion and metadata edits when their required writes fail |
| C02 | open |  | Bound published-batch recovery attempts and expose exhausted evidence recovery as an operator hold |
| C03 | open |  | Keep Quality Studio outbox workers alive after persistence and connection-read failures |
| C04 | open |  | Surface parent-directory flush failures before acknowledging a JSON write as durable |
| C05 | AGT-4124 (6-completed) |  | Resume interrupted attempt-credential revocation and deletion on later sweeps |
| C06 | open |  | Preserve routing-authority failure causes and show an authority hold while claims wait |
| C07 | open |  | Retain host capacity-hold reasons and publish prolonged holds and recovery to operators |
| C08 | open |  | Refuse post-step plan additions when the existing plan cannot be read safely |
| C09 | open | C01 | Include settled review concerns and missing evidence in completion refusals |

## AGT-4082 · Read-only audit: failures that disappear - swallowed exceptions, unobserved background work and endless retrie

10 of 12 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| batch-proof | open |  | Bound repeated publication recovery failures and expose the evidence a batch needs to resume. |
| backup-roots | AGT-4125 (6-completed) |  | Reject a backup whose required source disappears between discovery and capture. |
| volume-sweep | AGT-4126 (6-completed) |  | Isolate unreadable volume schedules so backups for healthy projects still run. |
| claim-write | open |  | Refuse completion when its grounds cannot be staged and report failed post-move repairs. |
| runbook-proof | open |  | Preserve the required verifier when reconstructing a runbook from its queued host job. |
| canary-pick | open |  | Continue the canary claim scan when an older task fails host placement. |
| telemetry-retry | open |  | Isolate persistent telemetry write failures while preserving order within each environment. |
| credential-receipts | open |  | Resume interrupted credential cleanup and record actual retirement outcomes during completion and renewal. |
| claim-holds | open |  | Expose persistent host capacity and all-candidate dispatch holds with their recorded reasons. |
| task-edits | open | claim-write | Acknowledge dependency, title, type and integration edits only after the metadata write succeeds. |
| cycle-outcome | open |  | Persist the applied supervisor action and gate resume on its actual outcome. |
| review-cause | open |  | Include the current review concern in the completion refusal and timeline. |

## AGT-4083 · Read-only audit: route permissions - every HTTP route with the permission it needs, who can call it, and where

7 of 12 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| access-01 | AGT-4130 (6-completed) |  | The Task Server proxy replaces caller bearers with its trusted credential; preserve caller identity during passthrough. |
| access-02 | AGT-4131 (6-completed) |  | A mutating GET bypasses the local operator listener; require operator admission before starting update or CLI processes. |
| access-03 | AGT-4132 (6-completed) |  | Project settings authority can erase all task storage; require server-side destructive authority and confirmation. |
| access-04 | AGT-4133 (6-completed) |  | Card deletion can erase live or unintegrated work; enforce run ownership and protected-discard guards. |
| access-05 | open |  | Persona reads expose unreadable projects; filter all content and authorize full-audience exports. |
| access-06 | open |  | Audit-run lookup exposes foreign project details; check the run’s project before returning its status. |
| access-07 | open |  | The Product snapshot reveals checkout paths and operational data; return a restricted Product projection. |
| access-08 | open |  | A scoped aggregate overwrites the global token cache; isolate filtered results from unrestricted cached totals. |
| access-09 | open |  | Search limits foreign results before filtering; authorize projects before ranking and truncating matches. |
| access-10 | AGT-4134 (6-completed) | access-01 | Runner route addressing and read-only POST classification reject permitted reads; authorize the real scope and harmless helpers. |
| access-12 | open |  | Environment flow exposes private fleet activity to project readers; require fleet authority or return a fully scoped projection. |
| access-13 | open | access-03 | Quality Studio retry hides an Owner floor behind project settings permission; make declared and enforced authority agree. |

## AGT-4084 · Read-only audit: where tokens are spent for nothing - what every prompt of the pipeline contains, what is sent

1 of 6 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| review-prefix | AGT-4091 (6-completed) |  | Codex questions and Claude status suffixes miss common-prefix reuse; share delivery evidence before aspect instructions. |
| review-inputs | AGT-4092 (6-completed) | review-prefix | Remote review reads the obsolete log path and loses early brief authority; preserve current bounded evidence. |
| review-usage | AGT-4093 (6-completed) | review-prefix | Remote review misattributes models and missing cache splits; store observed usage and withhold unsupported cost. |
| grade-reuse | AGT-4094 (6-completed) |  | Local grade reuse can retain stale rubrics and wait on quota; key final prompts and serve valid hits before admission. |
| summary-budget | AGT-4095 (6-completed) |  | Unbounded fixed summary evidence can exceed the prompt cap; budget the complete evidence and log input. |
| prompt-manifest | open | review-prefix, review-usage | Final remote prompts lack collected provenance; preserve manifests linked to usage and cache evidence. |

## AGT-4085 · Read-only audit: the test suites themselves - tests that can fail without a defect, tests that cannot fail, an

12 of 12 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| C01 | open |  | Parse loop-inventory guard input identically with LF and CRLF so Windows checkouts do not stop the base gate. |
| C02 | open |  | Bound and isolate real-Git base fixtures while keeping deterministic guard and release coverage in the base suite. |
| C03 | open | C02 | Include engine and retention in declared routine verification while separating real-machine scenarios and asserting health bind failures. |
| C04 | open |  | Aggregate Playwright artifact outcomes across tests and retries so a later failure cannot retain an earlier pass status. |
| C05 | open |  | Verify narrow-gate command selection without comparing separately scheduled wall times. |
| C06 | open |  | Separate real latency benchmarks from routine checks and synchronize the authority reader after its first completed read. |
| C07 | open |  | Control kill-switch test authentication and worker completion while retaining the real 60-second contract in a machine-bound scenario. |
| C08 | open |  | Provide a controlled NowTickService in task-live-status tests so scheduler pauses cannot alter expected labels. |
| C09 | open |  | Make the different-project lane-lock test reject timeout/no-op acquisition instead of passing on no exception. |
| C10 | open |  | Share the immutable route census between guard assertions so each route profile boots only once per class. |
| C11 | open |  | Separate board-source multi-host acceptance from routine coverage and await publication and mirror completion deterministically. |
| C12 | open |  | Drive task-selection retry and lookahead clocks explicitly so mocked unit tests do not wait real seconds. |

## AGT-4086 · Read-only audit: security of the API as an attacker would read it - input that reaches a shell, a path, a URL 

0 of 9 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| C01 | AGT-4105 (5-human-review) |  | The privileged launcher accepts untrusted mounts and images, and must launch only approved sources and executables. |
| C02 | AGT-4106 (2-ready) | C01 | Release promotion runs a staged restart guard as root, and must authenticate releases and execute guards without privilege. |
| C03 | AGT-4107 (2-ready) | C01 | Launcher resource names cross attempt and repository boundaries, and must be authorized by live scoped capabilities. |
| C04 | AGT-4108 (5e-escalated) |  | Artifact and screenshot routes escape task storage, and must reject links and rooted sibling paths. |
| C05 | AGT-4109 (5-human-review) |  | Design evidence acceptance follows symlinks, and must read and stamp only regular project files. |
| C06 | AGT-4110 (5-human-review) |  | Project previews fetch internal HTTP endpoints, and must enforce approved connection destinations. |
| C07 | AGT-4111 (2-ready) | C06 | Readiness follows redirects past its address refusal, and must validate each connected destination. |
| C08 | AGT-4112 (6-completed) |  | Coding workers inherit unrelated credentials, and must receive only the selected provider auth inputs. |
| C09 | AGT-4113 (2-ready) | C03 | The launcher bypasses host grant admission, and must enforce reservations and resource ceilings. |

## AGT-4087 · Read-only audit for the styled version: where the application is inconsistent with itself - wording, status na

7 of 11 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| token-receipt | open |  | Keep the one-time ingest token visible after creation and distinguish an unreadable inventory from an empty one. |
| gate-draft | open |  | Preserve gate-capacity edits made while a previous save is pending. |
| model-route | AGT-4135 (6-completed) |  | Restore the acknowledged CLI route and explain rejected model changes. |
| review-files | AGT-4136 (6-completed) |  | Tie Git evidence to the selected commit and distinguish failed file reads from empty commits. |
| factor-audit | open |  | Display failed factor-audit reads distinctly from a successful empty history. |
| attention | AGT-4137 (6-completed) |  | Report incomplete attention reads, advance item ages and open backup warnings in installation Operations. |
| usage | AGT-4138 (6-completed) |  | Show spend for the current selection with accurate read states, comparable units and explicit UTC timestamps. |
| claim-history | open | gate-draft | Show claim-history outages and identify every historical host by its readable name. |
| session-actions | open |  | Show progress for the selected security session action and display role names consistently. |
| settings-save | open |  | Explain failed settings writes and restore the acknowledged field values. |
| deploy-confirm | open | token-receipt | Give deploy actions explicit confirmation labels, impact styling and readable targets. |

## AGT-4088 · Read-only audit: the life of a worker on a host - start, limits, timeouts, watchdogs, salvage and clean-up of 

9 of 11 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| R1 | AGT-4215 (2-ready) |  | Keep every test command owned by its attempt through worker death and report actual cgroup enforcement. |
| R2 | open | R1 | Stop coding preparation and detached execution at the confirmed lease boundary and clean up every setup failure. |
| R3 | open | R1 | Stop live review execution when authority expires and retain cleanup ownership until reaping succeeds. |
| R4 | open | R2 | Terminate lost-generation writers before salvage and retain any changes made after its snapshot. |
| R5 | open | R4 | Bound Git network operations and prevent one repository from blocking all coding projects. |
| R6 | AGT-4216 (2-ready) |  | Recheck fresh local capacity before each coding or review claim and queued worker start. |
| R7 | open | R3 | Preserve zero silence-watchdog settings and configured compose disk policy in detached review workers. |
| R8 | open | R2, R4 | Tail coding logs incrementally and bound acknowledged durable log storage without losing pending evidence. |
| R9 | open |  | Persist and replay an honest terminal post-merge receipt after cancellation or transport failure. |
| R10 | open |  | Measure actual temp and configured container filesystems for disk admission, telemetry and recovery. |
| R11 | open |  | Respect provider-status freshness on no-hold refreshes while retaining forced canary probes. |

## AGT-4089 · Read-only audit: can an operator see why nothing happens - log levels, messages and states for every reason th

9 of 12 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| lease-fifo | AGT-4206 (2-ready) |  | Integration lease retries must preserve FIFO position and grant a free lane to waiting work. |
| live-recovery | open |  | Live dispatch must let delivery recovery bypass scope holds while preserving the remaining admission rules. |
| live-budget | open | live-recovery | Live dispatch must use the real host and project slot allowance instead of a deprecated pinned-project cap. |
| admission-reason | open | live-budget | Coding claims must retain typed admission reasons and show prolonged host holds in Operations and Needs you. |
| capacity-truth | AGT-4205 (2-ready) |  | Coding capacity must use effective allocations and current admission facts before reporting free slots or claimable work. |
| starvation-scope | open | admission-reason | Queue starvation must preserve placement failures and isolate progress clocks for independently routed work. |
| postmerge-capacity | open | admission-reason | The post-merge host scheduler must adopt live central capacity for fallback admission and shard sizing. |
| coverage-unknown | open | admission-reason | Persistent unknown post-merge coverage must reach Operations and Needs you with accurate measurement wording. |
| integration-flow | AGT-4207 (2-ready) |  | Operations must measure the actual integration queue and stop counting human acceptance as integration work. |
| load-freshness | open | admission-reason, postmerge-capacity | The claim load gate must report stale measurements explicitly instead of extending high load without fresh evidence. |
| dependency-attention | open | admission-reason, coverage-unknown | Stalled dependency facts must reach Needs you once per prerequisite and clear when the hold recovers. |
| gate-io | open |  | Gate slot admission must distinguish lock contention from filesystem failures and preserve the real error. |

## AGT-4090 · Read-only audit for the styled version: the technical base of the frontend - what makes a consistent restyle c

8 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | AGT-4127 (5-human-review) |  | Make existing light and dark tokens selectable as runtime sets |
| F02 | AGT-4128 (5-human-review) | F01 | Connect a persisted surface density setting to existing row tokens |
| F03 | open | F01 | Add measured style-debt guards with explicit allowances |
| F04 | open | F02 | Expose existing control contracts in an isolated component area |
| F05 | open | F01 | Complete adoption rules for the existing Studio icon component |
| F06 | open | F04 | Define page composition adapters around existing layout primitives |
| F07 | open | F02, F03, F05 | Tokenize the board and legacy root paint behind compatibility aliases |
| F08 | open | F02, F03 | Give diagnostic table actions a shared accessible activation contract |
| F09 | open | F07 | Centralize renderer theming at the existing library seams |
| F10 | open | F06, F08, F09 | Decouple fragile appearance tests and add a bounded visual contract |

## AGT-4142 · Before it goes live: check that the token migration of the night changed nothing visible - compare every page 

0 of 2 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| AGT-4142-F1 | AGT-4174 (3-progress) |  | Collapse the empty release-state host in delivery claims |
| AGT-4142-F2 | AGT-4175 (3-progress) |  | Preserve Team title typography when removing the invalid tokenized font shorthand |

## AGT-4143 · Read-only audit: the task server - leases, fences and attempt authority as the hosts see them

7 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | AGT-4176 (2-ready) |  | Preserve caller bearers through file-backed Task Server proxy credentials by completing the existing AGT-4130 repair. |
| F02 | AGT-4177 (2-ready) |  | Protect process-unknown workers from orphan termination during Task Server restart and re-adoption. |
| F03 | AGT-4178 (2-ready) |  | Enforce host project binding before disclosing or granting any gate claim. |
| F04 | open |  | Keep failed historical review cleanup from reopening a card after an operator lane move. |
| F05 | open |  | Reject changed post-merge receipt replays and apply incidents from canonical stored evidence. |
| F06 | open | F04 | Keep expired or process-unknown review workers quarantined until continuity or containment is proved. |
| F07 | open | F03 | Enforce gate execution deadlines on renewals, phase writes, and first reports regardless of status polling. |
| F08 | open | F03, F05, F07 | Fence Studio post-merge receipts to their current server-issued execution authority. |
| F09 | open | F03, F07, F08 | Acknowledge exact gate phase and infrastructure-report replays after their first write committed. |
| F10 | open | F06 | Bound standalone review infrastructure retries with persisted backoff and visible exhaustion. |

## AGT-4144 · Read-only audit: deploy and set-up scripts - what a release, an update and a host installation can break or le

10 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | open |  | Run agent-staged host probes without root and admit only trusted privileged launcher code. |
| F02 | open |  | Drain one-box Docker workloads and verify store recovery before update or rollback. |
| F03 | open |  | Drain runners in every Update Service apply mode before stopping Stable. |
| F04 | open | F03 | Recover the previous Stable runtime when dependency restore fails after stop. |
| F05 | open |  | Build agent-work with a context that contains its credential helper. |
| F06 | open |  | Use published image repositories and version tags in control-plane installation defaults. |
| F07 | open | F06 | Gate control-plane readiness on each service’s actual health contract. |
| F08 | open | F01 | Verify drained Coding activation before requiring a post-resume completion. |
| F09 | open | F08 | Restore server admission when a networked deploy aborts before switching. |
| F10 | open | F08, F09 | Fetch and verify the requested commit once before networked artifact builds. |

## AGT-4145 · Read-only audit: the prompts the pipeline sends - instructions that contradict each other, promise what the pl

8 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | open |  | Make automatic integration recovery expose and repair the actual merge state instead of forbidding the aborted merge. |
| F02 | AGT-4179 (2-ready) |  | Send the preserved agent question to input-decision prompts instead of a classifier summary. |
| F03 | AGT-4180 (2-ready) |  | Apply the promised citation downgrade to local aspect verdicts before routing rework. |
| F04 | open | F03 | Remove the guaranteed human-review claim from prompts used with automatic acceptance. |
| F05 | open | F02 | Keep completed local deliveries out of NeedsInput when their final prose contains only an optional question. |
| F06 | open |  | Preserve authored constraints and disclose omissions when enhancing a task prompt. |
| F07 | open | F03, F04 | Preserve closing requirements and omission metadata in local review briefs. |
| F08 | open |  | Use one final-reply sentinel grammar so quoted tokens cannot determine remote completion. |
| F09 | open | F04 | Describe actionable concern rounds accurately in all stock review prompts. |
| F10 | open |  | Inject each claimed recovery continuation once while preserving its delivery identity. |

## AGT-4146 · Read-only audit: what the tests do not cover - the incidents of this week mapped to the tests that should have

8 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | open |  | Classify measured red lint baselines as integration branch debt without spending delivery infrastructure retries. |
| F02 | AGT-4181 (2-ready) |  | Continue gate candidate search past ineligible queue prefixes so eligible work can be claimed. |
| F03 | open | F01 | Attribute reproduced backend regressions from shared dependencies and changed tests using dependency reach. |
| F04 | AGT-4182 (2-ready) |  | Require post-merge green receipts to cover the registered command plan exactly. |
| F05 | open | F02 | Give overdue post-merge checks a bounded admission path under sustained merge traffic. |
| F06 | open |  | Separate required-reading paths from predicted writes so common documentation does not serialize unrelated cards. |
| F07 | open |  | Allow retry of an unchanged parked delivery after harmless metadata changes while preserving token preconditions. |
| F08 | open |  | Check composed verifier and consumer changes on the merged tree instead of reusing disjoint standalone lint evidence. |
| F09 | open |  | Run the standalone engine contracts in a recurring gate and diagnose the three reported cutover failures. |
| F10 | open |  | Include FeatureFolderBoundaryTests in every intended architecture guard selection. |

## AGT-4154 · Read-only audit: frontend state and data flow - polling, stale views, duplicate requests and leaks in the page

6 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| A01 | AGT-4183 (2-ready) |  | Stop project snapshot polling from erasing drafts or restoring stale settings. |
| A02 | AGT-4184 (2-ready) |  | Prevent stale Git pane reads from painting or populating another task or commit cache. |
| A03 | AGT-4185 (2-ready) |  | Prevent stale run, file and highlighting replies from replacing the current run view. |
| A04 | AGT-4186 (2-ready) |  | Prevent older board snapshots from overwriting newer push updates and deletions. |
| A05 | open | A04 | Replace repeated full CLI log downloads with bounded incremental output reads. |
| A06 | open | A05 | Defer hidden-tab grouped board reads and reconcile once when visibility returns. |
| A07 | open |  | Stop URL-process status reads and polling when their component is destroyed. |
| A08 | open |  | Show unavailable claim history, chat usage and factor audit separately from empty data. |
| A09 | open |  | Preserve runtime and agent-message evidence when reads fail and show an unavailable state. |
| A10 | open |  | Release attached reference-chip views when Wiki iframe documents are removed. |

## AGT-4155 · Read-only audit: git as the product uses it - every spawn, lock, fetch and ref the server and the hosts create

7 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | AGT-4187 (2-ready) |  | Automatic retention deletes recovery refs without collecting open-card protections; collect live ownership before deleting recovery refs. |
| F02 | AGT-4188 (2-ready) |  | Runner network git can hold a process-wide metadata gate indefinitely; bound git operations and isolate unrelated repositories. |
| F03 | open |  | Salvage inventory starts an ancestry process for every ref while blocking runner git; batch containment reads and bound admission pauses. |
| F04 | AGT-4189 (2-ready) |  | Gate materialization repeatedly checks and copies the entire source cache; reuse validated exact subjects without repeated whole-cache work. |
| F05 | open |  | Legacy workspace push requests have no durable retry after their three attempts; persist and coalesce workspace push retries until confirmed. |
| F06 | open |  | One remote integration fetches the same integration branch twice; reuse one fenced target refresh per merge. |
| F07 | open | F06 | Generic 30-second git budgets erase timeout identity and report missing refs or stale bases; retain typed timeout outcomes and reconcile ambiguous pushes. |
| F08 | open | F01 | Daily retention still does two ancestry spawns per ref and one network push per deletion; batch retention reads and expected-tip deletes. |
| F09 | open |  | Oversized artifact exclusion repeatedly rescans whole folders under the commit gate; skip unchanged refused files before recursive staging work. |
| F10 | open | F09 | Workspace packing holds the same monitor needed by evidence commits for up to minutes; keep object maintenance outside the evidence commit monitor. |

## AGT-4156 · Read-only audit: the HTTP interface as a client sees it - names, status codes, error bodies, pagination and wh

8 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | AGT-4190 (2-ready) |  | Title and task-type writes must report failed or uncertain persistence instead of returning success. |
| F02 | AGT-4191 (2-ready) | F01 | Unknown project selectors must fail explicitly instead of widening a card lookup across projects. |
| F03 | open | F01 | Prompt writes must advance the authored-card revision so stale edits are refused. |
| F04 | open | F01, F02, F03 | Card revision checks must commit atomically with the mutation so concurrent stale writes cannot both succeed. |
| F05 | open | F02 | Integration-pending GET requests must preserve card tags and leave reconciliation to an authorized writer. |
| F06 | open | F04 | Merge mutations must require card attention and revisions independently of route parameter names. |
| F07 | open |  | Acceptance-readiness must account for every requested card instead of silently dropping unresolved inputs. |
| F08 | open |  | Review-observation writes must normalize task aliases so evidence remains addressable by the same card key. |
| F09 | open | F02, F03 | Task API refusals must expose stable error codes and typed recovery actions while preserving completion concerns. |
| F10 | open | F09 | Accepted summary and gate mutations must return correlated receipts with pollable terminal outcomes. |

## AGT-4157 · Read-only audit: the orchestrator engine and the decision library - rules that exist twice, rules without a ca

10 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| C01 | open |  | Guarded acceptance discards the automatic Accept returned by the library; apply automatic acceptance consistently with guarded mode and project autonomy. |
| C02 | open |  | Engine review retries omit the veto facts and never observe the cause breaker; freeze complete infrastructure retry vetoes and cause observations for both decision owners |
| C03 | open |  | Local aspect review ignores the combined budget escalation and rebuilds its own verdict; apply the combined local review budget verdict before older host branches. |
| C04 | open | C02 | Review shadow receipts compare the library with itself instead of the actual host decision; compare real applied monolith decisions with engine shadow decisions. |
| C05 | open |  | Standalone budget transfer skips integration and marks the delivery ready for Human Review; publish budget-transferred deliveries before advancing standalone cards to Hum |
| C06 | open | C05 | Standalone ReviewInfra creates unlimited immediate retries outside the decision library; bound standalone infrastructure retries through shared policy and delayed review  |
| C07 | open | C04, C02 | Engine batch deferral overrides a required concern round; resolve semantic fix rounds before allowing Engine batch admission. |
| C08 | open | C06, C05 | Typed standalone finding rounds bypass the repeated-block and configured reissue ceilings; enforce the same configured reissue and repeated-block ceilings for typed and l |
| C09 | open | C01 | Acceptance recovery permits a different conflict budget from immediate integration recovery; use one effective automatic conflict recovery budget across entry points. |
| C10 | open | C07, C02, C04 | Cause-breaker opening and fleet parking remain host decisions outside the ownership switch; route cause-breaker opening and wait admission through the shared decision lib |

## AGT-4158 · Read-only audit, second reading on another model: what a restart, a deploy or a crash loses in the pipeline

9 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| R01 | open |  | Resume interrupted checkout updates so a stopped stack cannot be reported idle. |
| R02 | AGT-4192 (2-ready) |  | Recover a running permit without a slot so one interrupted handoff cannot disable the coding host. |
| R03 | open |  | Retain expected runner heartbeats so an API restart cannot clear a sleeping host’s outage. |
| R04 | open |  | Isolate slot inventory read failures so a concurrent completion cannot stop healthy adapters. |
| R05 | open |  | Recover a reserved local continuation so a pre-launch crash cannot hide the operator’s prompt. |
| R06 | open |  | Persist completed gate reports so a lost acknowledgement cannot discard the verdict. |
| R07 | open |  | Reconcile ambiguous integration pushes so a delivered task cannot be escalated on a lost reply. |
| R08 | open |  | Preserve the pre-import backup identity so a retried migration still identifies the correct restore point. |
| R09 | open |  | Stop post-work commands at the last confirmed lease deadline so expired work cannot overlap its replacement. |
| R10 | open | R04 | Reconcile completed review evidence before age-based cleanup can erase it. |

## AGT-4159 · Read-only audit, second reading on another model: concurrent writes and shared state in the API

8 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | open |  | Recover a damaged batch counter so new admissions retain their place in the queue. |
| F02 | AGT-4193 (2-ready) |  | Remove the legacy-card lock inversion so routing edits and core publications both finish. |
| F03 | AGT-4194 (2-ready) |  | Commit the lease fence before removing evidence of a torn authority journal. |
| F04 | open | F02 | Refuse a timed-out lane lock so every project mutation runs with exclusion. |
| F05 | open | F02, F04 | Persist attribution and its legacy head together so concurrent updates retain every owned commit. |
| F06 | open | F02, F04, F05 | Publish prompt content and its brief version together so completion checks the instructions the runner received. |
| F07 | open | F04, F05 | Recover interrupted lane moves so the card, index and move evidence agree. |
| F08 | open |  | Serialize audit writers across processes so accepted entries form one verifiable chain. |
| F09 | open | F04 | Preserve unrelated timeline entries when an archive override fails. |
| F10 | open |  | Persist the selected continuation base before making an older-brief delivery ready for pickup. |

## AGT-4164 · Review after the fact: everything integrated since 26 November in the pipeline, dispatch and post-merge code, 

6 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| R01 | open |  | Enforce project line stops in monolith integration so only authorized repairs can publish. |
| R02 | open | R01 | Apply line-stop and held-area admission to batch publication and recovery before pushing. |
| R03 | AGT-4212 (2-ready) |  | Preserve nightly full-suite obligations when post-merge windows are coalesced or superseded. |
| R04 | open | R03 | Bound post-merge gate waiting so ordinary gate traffic and unclaimable queue heads cannot starve it. |
| R05 | AGT-4210 (2-ready) |  | Keep owner lifts final until a new failure receipt justifies another quarantine. |
| R06 | AGT-4195 (2-ready) |  | Use the admitted local content disposition at completion so accepted concerns do not require an override. |
| R07 | open | R03, R04 | Fence post-merge maintenance updates so an older subject cannot erase a newer placement. |
| R08 | AGT-4211 (2-ready) | R02 | Make successful batch recovery supersede earlier failure records and remain idempotently settled. |
| R09 | open |  | Bind semantic conflicts to their exact claimed dispatch admissions so the live guard can count them. |
| R10 | open | R05 | Create regression and relapse repair cards on the policy-selected model rung before pickup. |

## AGT-4165 · Review after the fact: everything integrated since 26 November in security, access, tokens and the host protoc

6 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| R01 | open |  | Coding workers can read unrelated native credentials and must receive an enforced filesystem credential boundary. |
| R02 | AGT-4208 (2-ready) |  | A quota-only configuration stops claims after upgrade and must remain compatible with explicit routing enablement. |
| R03 | AGT-4217 (2-ready) |  | Project-scoped runner credentials can alter other projects' test state and must be checked against every target. |
| R04 | AGT-4218 (2-ready) | R03 | Unverified routing reports can open fleet provider circuits and must be bound to authenticated issued executions. |
| R05 | open |  | Requests racing session-key rotation terminate the signer and must recover safely without repeating an effect. |
| R06 | open | R05 | A lost committed renewal response strands the operator key and must allow narrowly bound reconciliation. |
| R07 | open | R06 | Failed hardware certification retains the wrong renewal key and must switch to the effective session binding. |
| R08 | open | R01 | The worker credential filter drops the durable clean-context root and must preserve the configured session location. |
| R09 | open | R06 | Increasing the idle limit revives expired sessions and must preserve terminal expiry. |
| R10 | AGT-4209 (2-ready) |  | The CLI parser cannot select routing drill and must route the documented invocation to its handler. |

## AGT-4166 · Review after the fact: everything integrated since 26 November in the frontend apart from the mechanical token

0 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | AGT-4203 (2-ready) |  | Live structure counts host capacity and the same runner capacity again; count each execution and reporting host once. |
| F02 | AGT-4202 (2-ready) |  | Multi-subscription usage loses account identity and creates duplicate detail sections; preserve subscription identity throughout usage details. |
| F03 | AGT-4204 (2-ready) |  | Releases erases rollback and redeploy occurrences by grouping only by commit; retain each deployment occurrence and its current live interval. |
| F04 | AGT-4219 (2-ready) | F01 | Live structure attaches the first runner on a host to every role on that host; show each role's own image and restart evidence. |
| F05 | AGT-4200 (2-ready) |  | Acceptance detail revives old concerns after readiness has already answered ready; use the current delivery verdict consistently. |
| F06 | AGT-4201 (2-ready) |  | Host deduplication removes the only visible host name when liveStatus is absent; keep exactly one visible readable host name. |
| F07 | AGT-4220 (2-ready) | F06 | Waiting-reason rendering removes the Ready card Switch to Auto action; keep recovery controls beside the authoritative wait reason. |
| F08 | AGT-4221 (2-ready) | F03 | Releases displays zero pending deliveries when release facts are unavailable; display unknown facts as unavailable. |
| F09 | AGT-4222 (2-ready) | F02 | Usage footer gives different weekly quota buckets the same WK label; retain a distinct label for each quota bucket. |
| F10 | AGT-4223 (2-ready) | F06, F07 | Expired dispatch-plan holds stay visible in the new waiting line; stop presenting expired plans as current waits. |

## AGT-4167 · Review after the fact: everything integrated since 26 November in the runner and the gate worker, read as one 

7 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| F01 | AGT-4198 (2-ready) |  | Post-merge verification starves behind merge work and must receive bounded gate admission. |
| F02 | AGT-4199 (2-ready) |  | Review uses the candidate environment for its baseline and must run each control with its own pinned declaration. |
| F03 | open | F01 | Post-merge receipts bypass gate lease fencing and must prove current attempt authority before changing branch state. |
| F04 | open | F03 | Per-test triage copies aggregate bisect blame and must attribute each test only from its own measurements. |
| F05 | open | F01, F03 | Maintenance can erase a replacement gate pointer and must update only the subject it inspected. |
| F06 | open | F04, F05 | A crash after gate creation duplicates post-merge work and must recover the original durable placement. |
| F07 | open | F01, F06 | Post-merge gate readiness ignores execution prerequisites and must require working state access and the selected tools. |
| F08 | open |  | Launcher source snapshots outlive interrupted launches and must be reconciled with owned runtime resources. |
| F09 | AGT-4197 (3-progress) | F03 | A faulted post-merge flight stops gate polling and must be cleared before its failure is handled. |
| F10 | open | F04, F07 | One unreadable project state aborts post-merge sweeps and must be isolated to that project. |

## AGT-4168 · Read-only audit: the public demo mode - what a visitor of a public installation can read, start or change

10 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| DEMO-AUDIT-01 | open |  | Standalone public-demo leaves CRUD and uploads writable through the sessionless BFF; enforce read-only admission across the BFF and Task Server. |
| DEMO-AUDIT-02 | open |  | Anonymous context-chat GETs create unlimited durable transcript files; make transcript GETs side-effect free. |
| DEMO-AUDIT-03 | open | DEMO-AUDIT-02 | Public artifact resolvers follow links outside the task and screenshot boundaries; confine every artifact read to regular files inside its boundary. |
| DEMO-AUDIT-04 | open | DEMO-AUDIT-02, DEMO-AUDIT-03 | Demo task file routes expose arbitrary regular checkout files, including untracked configuration; serve only approved public artifacts instead of arbitrary checkout files |
| DEMO-AUDIT-05 | open | DEMO-AUDIT-04 | The public startup profile publishes attached workspace data without requiring a scrubbed release; require an approved scrubbed scene before public startup. |
| DEMO-AUDIT-06 | open | DEMO-AUDIT-04, DEMO-AUDIT-05 | The system and environment read prefixes disclose operator infrastructure to anonymous viewers; restrict public system reads to explicit safe projections. |
| DEMO-AUDIT-07 | open | DEMO-AUDIT-06 | Public client listing exposes person notes and repository preflight details; return only synthetic public host identities. |
| DEMO-AUDIT-08 | open | DEMO-AUDIT-02, DEMO-AUDIT-07 | Public runner reads reveal raw prompts, conversations, operational logs, and token totals; publish only approved replay data and project subscriptions. |
| DEMO-AUDIT-09 | open |  | Semantic Wiki GETs bypass demo execution admission and write durable one-shot work; deny semantic execution before any queue or quota work. |
| DEMO-AUDIT-10 | open |  | The demo installer starts the mutable local profile instead of the read-only demo profile; install a functioning explicitly read-only demo topology. |

## AGT-4169 · Read-only audit: operations server, update service and retention - the parts that restart, update and delete

9 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| C01 | open |  | Recover interrupted updater deployments and restore every recorded runner mode before admitting another deployment. |
| C02 | open |  | Compact terminal operations so the 1,024-attempt active-state limit does not permanently stop dispatch. |
| C03 | open |  | Retain unintegrated salvage refs until current card and integration facts authorize their deletion. |
| C04 | open |  | Preserve archived run and review authority beyond runtime cleanup so history and recovery references remain available. |
| C05 | open |  | Retain verified recovery backups and pending uploads until a proven replacement is available. |
| C06 | open | C01 | Refuse normal updates until runner state is known and every affected role has drained. |
| C07 | open |  | Route supervisor updates through durable deployment ownership and resume only after verified completion. |
| C08 | open |  | Delete Git cleanup branches only at the exact remote tip proved merged. |
| C09 | open |  | Revalidate retention actions under task and manifest ownership before archiving or deleting evidence. |
| C10 | AGT-4224 (2-ready) |  | Segment oversized orchestrator journals so fresh evidence continues to reach workspace artifact storage. |

## AGT-4170 · Read-only audit: model routing and quota admission - which model a step really gets, and when a step waits for

7 of 10 open

| Draft | Card | Draft depends on | Title |
|---|---|---|---|
| C01 | AGT-4196 (3-progress) |  | Prevent expired subscription probe errors from vetoing current provider admission. |
| C02 | open | C01 | Bind quota admission to the subscription used by the claiming execution host. |
| C03 | open | C02 | Exclude host waits and transport failures from provider-error circuits and executed-call counts. |
| C04 | open | C01 | Qualify the coding route before admission so the newly assessed model and effort actually run. |
| C05 | open | C03 | Apply consumer policy to inherited pipeline steps and preserve actual explicit pins. |
| C06 | open | C03, C05 | Preserve explicit one-shot configuration and reasoning through consumer policy resolution. |
| C07 | AGT-4213 (2-ready) |  | Admit runner decision jobs against quota and accepted-model facts before claiming them. |
| C08 | open | C06 | Replace fragmented older-generation defaults with a qualified common fleet baseline. |
| C09 | AGT-4214 (2-ready) |  | Keep quota-deferred summaries pending without consuming generation-failure retries. |
| C10 | open | C06 | Retry auto-tag on admission recovery without charging a 24-hour failure backoff. |

# Research: Daily owner briefing, data readiness

Primary result: [German standalone prototype](report.html). Scope: research and a result-only prototype. No application integration, source changes, live API calls, queue mutations, or git operations. Evidence is the checked-out code, not verification that the sample day's events are persisted in this installation. The other comparison run was not consulted.

## Problem and proposed solution

The owner needs a statement of fleet health and the consequences of unresolved decisions, rather than another activity feed. Existing projections cover most individual facts. The missing work is a durable visit boundary, consistent joins across completion/integration/deployment, attributable reasons, and a ranked owner-decision projection. Build those as bounded slices over existing sources. Do not add transition rules outside `orchestration-decisions/`.

## Sample fidelity and uncertainty

- All day facts come from the supplied 26 November 2026 brief. The evening is represented at 20:40 UTC (21:40 Europe/Berlin); the precise timing of the evening creation burst is not supplied.
- The last visit is unknown. The prototype explicitly substitutes 00:00 UTC on the same day. It does not pretend to have a real owner watermark.
- Thirteen operator acceptances do not prove thirteen newly completed, integrated, or deployed cards. Completion total is unknown, at least one integration is named, and one deploy is named. These are separate, overlapping stages, not a funnel with reconciling totals. No invented card IDs fill the gaps.
- Fifteen cards were refused, but their current unresolved count and dependency reach are not supplied. Four repair cards are not four downstream blocked cards. The ranking uses the available impact evidence (15 affected, four repairs, two waiting, one undelivered fix), explicitly exposing the different meanings and the missing downstream counts. It is a provisional ranking, not an authoritative queue.
- Owner questions and recommendations are proposals derived from the narrative. There is no evidence that existing permissions or policy require each proposed decision. Technical conflict resolution remains delegated work.
- Quota durations are absent. Both seven-day windows are explicit scenario assumptions. With 168 h windows: Codex elapsed `(168-23)/168 = 86.31%`, projected use `30/0.8631 = 34.76%`, unused immediately before reset `65.24%`. Claude elapsed `(168-120)/168 = 28.57%`, projected use `13/0.2857 = 45.5%`, unused `54.5%`. The 24 h Codex counterexample produces 4.17% elapsed and 720% implied full-window demand, hence exhaustion before reset. This intentionally demonstrates why reset distance alone cannot establish pacing. These are linear scenarios from window-average consumption, not measured burn-rate forecasts.
- The integrated layout fix waited 9 h 34 min between 11:06 and 20:40 UTC. Deploy 61 precedes the fix. Host health, free disk, available runner slots, round counts, and individual acceptance reasons remain unknown.

## Implementation slices

### 1. Visit boundary and coherent snapshot, shared by all sections

**Already present:** `GET /api/operator/decisions?after=…&limit=…` in `backend/Features/Operator/OperatorEndpoints.cs` returns events, cursor, head, oldest cursor, retention hours, `hasMore`, and `gap`. `GET /api/operator/log?project=…&after=…` in `OperatorLogEndpoints.cs` has a separate numeric cursor. Task Server `GET /api/v1/projects/{projectId}/board` and `/board/changes` are in `task-server/BoardReadModelEndpoints.cs`.

**Missing:** no owner briefing visit record was found in the examined paths. Client `lastSeenAt` represents host/client contact and must not substitute for the owner's visit. Persist a per-owner, per-installation acknowledgement containing snapshot time and source watermarks. Opening, refreshing, or changing theme must not advance it. A first visit needs a labelled default range; a retention gap needs a visible incomplete-history state. Build a read-only briefing snapshot with source timestamps and coverage flags, so different source ages cannot silently become one claim of current truth.

**Acceptance:** two visits have stable, non-overlapping event ranges; an unread snapshot survives reload; missing and stale sources remain distinct from zero and healthy.

### 2. Fleet sentence and capacity denominator, sections 1 and 5

**Already present:** `GET /api/runner/status` in `backend/Features/Runner/RunnerEndpoints.cs`; `RunnerStatus.cs` includes project slot occupancy. `GET /api/operator/attention` publishes current facts, including overlap starvation, red develop, quota, host, and disk conditions. `GET /api/operator/capacity` in `Operator/Capacity/OperatorCapacityEndpoints.cs` returns quota freshness, waiting cards, active fallbacks, routing pins, and queued-card routing outcomes. It does **not** itself provide a complete runner-slot denominator. `GET /api/system/gate-capacity` in `Pipeline/GateCapacityEndpoints.cs` returns configured capacity and gate use; `GET /api/system/gate-slots` is in `Host/SystemEndpoints.cs`. Project `GET /api/projects/{projectName}/throughput` is mapped in `ProjectOperatorDashboardEndpoints.cs`.

**Missing:** combine fresh active claims with eligible available host slots, project parallelism constraints, and holds at the same snapshot boundary. Keep card execution slots and build/test gate slots separate. Derive the top sentence from existing typed holds and observed progress, including whether a problem affects the whole fleet or only some cards. Capture setting changes and resulting concurrency as distinct facts rather than assuming the latter proves causality.

**Acceptance:** five cards running with capacity unknown never renders as 5/5 or 100%; a resolved two-day overlap incident appears as quiet history, not a current fleet stop.

### 3. Completion, integration, and live reconciliation, section 2

**Already present:** `GET /api/tasks/{jobId}?project=…` in `TaskCrudEndpoints.cs`, `TaskInfo.IntegrationRecords`, `TaskInfo.CompletionClaim` in `backend/Shared/Models/TaskInfo.cs`, and `GET /api/tasks/{jobId}/timeline?project=…` in `TaskRunnerEndpoints.cs`. `GET /api/projects/{name}/integration-conflicts?from=…&to=…` in `Projects/ProjectIntegrationConflicts.cs` joins archive-inclusive integration receipts and conflict history. `GET /api/projects/{projectName}/deploy/instance` in `Deploy/Instance/InstanceDeployEndpoints.cs` returns `InstanceDeployView`: `Live`, `LatestRun`, `NotLiveYet`, develop identity, and `FactsComputedAtUtc`. `InstanceReleaseView` includes live time, commit, cards, `CardsResolved`, component versions, and version-route provenance. `InstanceDeployService` derives commit reachability in a background refresh. General project `deployment/summary` exists, but the Studio's own deployment needs the instance view.

**Missing:** a range projection for unique completion events, accepted events, integrations, and first-live events. Join by project, card, delivery attempt/epoch, and verified commit attribution. Include archives and reopened deliveries; distinguish a new delivery from a repeated attempt. Preserve unresolved attribution and partially updated components. `NotLiveYet` is a current snapshot, not a historical time series of when each card first became eligible to ship. Persist or derive that transition to calculate delay accurately.

**Acceptance:** AGT-4034 shows integrated at 11:06 but absent from live deploy 61; a later successful release moves it to live exactly once. Unknown release-card attribution never becomes zero shipped cards.

### 4. Owner decision queue and downstream impact, section 3

**Already present:** `GET /api/operator/attention` exposes `OperatorAttentionItem` (`cards`, reason, observed time, suggested operations, optional owner options and evidence). `GET /api/tasks/{jobId}/core?project=…` in `TaskCoreEndpoints.cs` includes dependencies, dependency state, and blockers. `TaskInfo` has `BlockedBy`; the existing task index holds `DependsOnGraph`. `POST /api/tasks/acceptance-readiness` is a dry-run assessment in `Acceptance/AcceptanceReadinessEndpoints.cs`, not an acceptance mutation. `AcceptanceReadinessItem` already has `Concern`, `Missing`, `Reason`, `Refusal`, aspect/status, current run/review IDs, review time, report reference, override permission, and a proposed round. These concern fields are present today; do not describe this as an entirely missing backend capability.

**Missing:** build an owner-only queue from typed decision obligations and delegated authority. Join unique still-waiting descendants, deduplicate overlapping roots, and disclose incomplete graph coverage. Order by a consistent downstream-card count; place unknown counts separately. Add the consequence of no action, deadline/default if any, recommendation and alternatives. Retrieve the actual current requirement-fit concern and linked report; if missing, show missing evidence rather than synthesizing an explanation. Historical refusal counts require event receipts, not rerunning today's readiness check. Integration-conflict count alone does not establish the wait graph.

**Acceptance:** a card reachable through two dependency paths counts once; the same underlying incident appears once. An explicit owner policy decision is separate from an operator's technical next step. Unknown impact is not ranked as zero.

### 5. Accountable operator work and disagreement, section 4

**Already present:** `GET /api/operator/log` returns `OperatorLogEntry`: actor, time, project, kind (`observed`, `decided`, `did`, `handoff`), text, card keys, audit IDs. `GET /api/auth/audit/operator-activity` in `Security/Audit/ControlPlaneAuditEndpoints.cs` provides attributable operations, target, outcome, parameter digest, session, delegation, integrity and forwarding state. `GET /api/runner/orchestrator-feed` includes reasoning and task/attempt/incident references, but is a capped feed, not a complete daily ledger. Task timelines identify per-card history. Routing changes have `/api/model-selection/events`, `/active`, and `/effective` clients in `frontend/src/app/features/quota/services/quota-api.service.ts`.

**Missing:** guarantee a journal receipt for each acceptance, continue round, intake burst and setting mutation; correlate intent, outcome and evidence. Record structured reason, exact affected cards, before/after configuration, authority, and scope/expiry. Existing free text and audit parameter digests do not guarantee meaningful reasons or reversible before/after values. Add a durable owner disagreement attached to the receipt, with a visible response. Never imply an undo when the effect is irreversible.

**Acceptance:** the 13 acceptances, 15 creations, actual rounds, and overlap setting change can each be inspected and disputed independently. Fifteen refusal events never become fifteen rounds or fifteen successful operator actions.

### 6. Quota pacing and remaining-at-reset forecast, section 5

**Already present:** `GET /api/cli/quota` and `GET /api/cli/quota/history?cli=…&hours=…` in `backend/Features/Cli/CliEndpoints.cs`. `QuotaWindow` in `frontend/src/app/features/quota/models/quota.model.ts` already includes nullable `windowHours`, `elapsedPct`, `usedPct`, `resetAt`, `observedStartAt`. Snapshots include fetch time, error, suspicious status, and failed-probe time. `QuotaHistoryResponse` includes trusted history and a three-hour rate forecast with statuses such as `insufficient-data`, `idle`, `full-before-reset`, and `unknown-reset`; code is in `Features/Cli/Quota/QuotaHistoryReport.cs`. Workspace budget `/api/workspaces/{workspaceId}/quota` is a different concept from these subscription windows.

**Missing:** compose all applicable provider windows and account/subscription identity with freshness and current routing. Prefer the existing measured rate to the prototype's assumed average. Calculate projected unused quota at reset from a valid rate and exact reset time; show model basis, update time, sample count and uncertainty. If window start/duration is unknown, omit elapsed progress. If burn data is insufficient, show remaining now and no forecast. Distinguish unused quota immediately before reset from newly available quota after reset.

**Acceptance:** 30% used is never described as low or safe without elapsed-window context; an exhausted secondary window remains visible; stale or suspicious probes do not support an unqualified forecast.

### 7. Red develop, host/disk risks and repeating loops, section 6

**Already present:** `GET /api/develop-states` and `GET /api/runner/post-merge/projects/{project}` in `Pipeline/PostMerge/PostMergeRunEndpoints.cs`, backed by `PostMergeRunStore`, run failures, incidents, repair references, holds and quarantines. Batch modes also expose `/api/projects/{projectName}/batch-gate`, `/failed-tests`, `/state`, and `/queue-stalls` in `ProjectSettingsEndpoints.cs`. `GET /api/projects/{projectName}/pipeline-health` returns `PipelineHealthSnapshot` with captured time, active gate, fingerprints, stalled lanes, and alerts. `GET /api/projects/{name}/integration-conflicts` supplies conflict history. `GET /api/clients`, `/api/clients/{id}/telemetry?window=…`, and `/api/clients/{id}/runner-capacity` are in `Clients/ClientEndpoints.cs`; `/api/host/filesystems` covers the API host. `HostTelemetryStore` records filesystems and pressure findings. `GET /api/v1/management/remote-hosts` supplies role capability and held-work facts. Operator attention already classifies host/disk issues.

**Missing:** correlate continuous red duration with the exact failing SHA/test run and repair-card lanes/age. Join repair obligations to the queue to show starvation, without treating all waiting work as blocked by develop. Establish per-host freshness, available GiB and trend coverage. Use durable incident identity to show repeated failures of one card across attempts. The pipeline detector deliberately avoids counting one repeated card as a cross-card systemic fingerprint; do not repurpose that aggregate for AGT-4011's three conflicts. Keep a resolved incident out of acute alerts.

**Acceptance:** reproduce the 12 h / eight tests / four unstarted repairs combination; expose three conflict attempts with two actual waiting descendants; absent disk telemetry reads unknown, not healthy.

### 8. Read-only composition, responsive presentation and delivery

**Already present:** semantic tokens in `frontend/src/styles/_tokens-semantic.scss`, primitive values in `_tokens-primitives.scss`; the UI uses `--font-ui`, `--font-mono`, a 4/8/12/16/24/32/48 px spacing scale, 22 px card pills and 7 px pill radius. References read: project overview dashboard, deployment overview, workspace quota, access operator activity, and the operations admin design guideline.

**Missing:** a product-owned briefing read model, permission-aware aggregation, freshness/error states, acknowledgement and disagreement workflow, then the real frontend. Current endpoints have distinct permission scopes and cursor semantics; do not merge them by assuming identical identities or complete retention. Render the summary from existing decisions, not a new transition engine. A future implementation needs integration tests for coverage gaps, duplicate events, releases after integration, stale telemetry, missing concern details, ranking, and desktop/phone views in both themes.

**Prototype validation:** see [visual review](visual-review.md) and [browser verification](verification.json). The delivered HTML copies resolved Studio tokens, uses the existing font stack with installed fallbacks, and has no external font or other runtime request. It works via `file:`. Disclosure, theme selection, quota scenario and reversible local disagreement drafts are illustrative interactions only. Source docs need no update because no application behavior, architecture, or public contract was changed.

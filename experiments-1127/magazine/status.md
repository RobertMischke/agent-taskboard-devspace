# Research: From persona report to magazine issue

[Read the 27 November issue](report.html)

A persona can already publish findings and Studio can already rank items, freeze an issue and compose slides. The missing contract is the join between a report occurrence, the article a person reads, its measured figure and the choice the owner faces. Keep the existing importance service and immutable revisions. Add a small, versioned editorial payload and validate it before publication.

## The input for one report

The limits below are **proposed magazine limits**. Apply the smaller of an editorial limit and the active descriptor’s word or item budget. Text limits count Unicode characters unless the existing API specifies bytes. The rendering host supplies labels and formatting. A persona supplies text and typed evidence, never executable content.

| Field | Required shape and limits | Who supplies it |
|---|---|---|
| Identity | Version 1, workspace ID, stable report ID, occurrence key, persona ID, role ID, display byline, descriptor revision. One article per eligible report per issue. Use a revision-pinned article reference after publication. | Host from activation, report and article stores |
| Time and model | Observed interval with zone and precision, report publication instant in UTC, issue-local display zone, requested and actual model, optional thinking level. A missing receipt gives a null actual model and null filing time with a reason. | Host joins report and occurrence receipt. Keep edition time separate. |
| Finding | One headline up to 120 characters, one standfirst sentence up to 220 characters, 2 to 5 short body paragraphs, at most 300 body words. One lead finding ID and up to 7 related item IDs, within descriptor limits. | Persona writes. Host resolves item IDs. |
| Coverage | Publication state, sources read and missing, coverage anchors, reporting window. Carry a stub, shadow or partial report as such. Keep a missing metric null. Publish a zero only when a source measured zero. | Existing report plus host validation |
| Sources | 1 to 10 distinct source records per editorial report. Each has a resolvable reference, a stable revision or as-of where available, source label, evidence kind (observed, inferred or proposed) and measured flag. Link a claim to one or more source IDs. Two extracts of the same brief count as one source. | Persona selects from the bounded grounds pack. Host resolves sources within scope. |
| Main figure | Exactly one. Kind is count, partition, comparison or range. A short title, metric, unit, period, denominator if applicable, a caption up to 200 characters, and 1 to 8 labelled rows. Each row has a value or low/high pair, unit, source IDs and exact/approximate/derived flag. A derived value specifies operands and operation. | Persona selects evidence. Renderer draws marks and labels. |
| Impact | Integer 1 to 5. Record cards affected and hours held where known, with unit, window and exact/range/approximate qualifier. Record work at risk, measured loss if known, and any overlap between populations. Limit rationale to 70 words. | Persona states factors against the evidence |
| Urgency and confidence | Urgency 1 to 5 with deadline or time horizon and whether a person must act. Confidence 0 to 1 with source basis. Carry floor fact and manager-adjustment receipt only if present. | Persona proposes factors. Host caps confidence, applies policy and computes score. |
| Next action | One action up to 240 characters, accountable role, deciding role, and a review trigger or time window. | Persona proposes. Host checks roles. |
| Decision | Zero or more references to typed decision requests, at most 3 per report. Each has a stable ID, source article and revision, state, owner, question up to 160 characters, 2 to 4 options up to 240 characters each, one recommended option with reason, and deadline or trigger. Explicitly distinguish an owner request from an editorial proposal. | Persona drafts. Owner decides. |
| Publication | Store the final score and factors, source snapshots, selected article revision, figure values, role and byline, and decision snapshot on the issue or in its immutable referenced revision. Set coverage on missing sources or refusals. | Host composes. Presenter reads that frozen issue. |

## How the importance number is derived

Use the lead finding’s importance for the report. Summing several items would let a long report outrank a single loss of data.

1. Anchor impact in the consequence. Studio uses 1 for cosmetic change, 2 for one person’s friction, 3 for a slowed project or wrong output, 4 for an installation slowdown or work or money at risk, and 5 for data loss, a breach, an outage or unrecoverable state. A credible exposure can support impact 5 when described as potential harm. It is distinct from an observed breach.
2. Anchor urgency in when action is needed. The Dossier assigns 1 within a quarter, 2 within a month, 3 within a week, 4 within a day, and 5 for a current or overdue condition. Existing open items can also rise in urgency with age or a deadline. Holding up twenty cards justifies a consequence estimate. Needing an owner authorisation supplies urgency only when a next action actually depends on it.
3. Cap confidence as implemented. Zero distinct evidence references cap it at 0.50, one at 0.70, and multiple at 1.00 when at least one is measured, otherwise at 0.50. A requested value may be lower than the cap. The occurrence validator normally requires evidence on all items except report lines.
4. Compute `base = round(4 × impact × urgency × (0.5 + 0.5 × confidence))`, rounding midpoint values away from zero. Apply the typed fact floor and then the bounded, recorded manager adjustment using `importance = clamp(max(base, floor) + adjustment, floor, 100)`. The Dossier permits a manager change of up to 15 points. The host owns the final value and history.
5. Freeze factors and score at issue composition. Sort descending by score, then oldest item, then stable ID. In this prototype the cover takes the first three reports. Product composition has additional Critical-item and per-persona coverage rules. Preserve them in the production issue and show overflow explicitly when necessary.

Every score below uses floor 0 and adjustment 0. The night brief is a single primary source for the observations. The four scores above the one-reference confidence cap also use the named develop records in the articles. Those records corroborate specific integrated changes, not every number in the brief.

| Desk | Impact × urgency | C | Score | Consequence and action behind the factors |
|---|---:|---:|---:|---|
| Security | 5 × 5 | 0.70 | 85 | Four open boundaries can expose privileged work or data. Nine fix cards remain outside integration. Propose a release-scope decision now. No attack or lost work is claimed. |
| Pipeline and gates | 4 × 5 | 0.95 | 78 | Two hours of broken lint and about twenty returns. Arrivals continue to exceed merge capacity. The owner can change the allocation. |
| Reliability | 5 × 4 | 0.85 | 74 | Four loss events. The repair has yet to reach the live system. Propose a release decision within the day. |
| Capacity | 4 × 4 | 0.70 | 54 | Installation contention and a blocked host enrolment. The owner supplies identity and access. Waiting hours unknown. |
| Quality and tests | 4 × 3 | 0.70 | 41 | Visual changes can escape a gate and three failing engine tests have no gate. Quality can measure and trial coverage this week. |
| Token economy | 3 × 3 | 0.90 | 34 | Each follow-up can cost another first run. Cost controller can sample this week. Aggregate spend unknown. |
| Operations | 3 × 3 | 0.70 | 31 | Three operator errors could generate rework on a busy project. Correct the next handover. Rework hours unknown. |
| Design | 3 × 2 | 0.95 | 23 | 6,476 local style values slow project-wide changes. Design can start on a touched screen within a month. |

**Worked transformation.** For Security, the editor selects 14 fix cards and 5 integrated, assigns the unit “card” to both, and derives 9 remaining by subtraction. The figure shows five filled sheets and nine outlined sheets. Impact 5, urgency 5 and one source at confidence 0.70 yield 85. The record points to the Release scope decision. The cover and first slide reuse that 85. The last page links the decision back to the same security article. None of those projections supplies a new score.

## What exists on develop

Inspected local `develop` at `37fd5f49c979c1862d8e2e59ad86d9aad7491380`, also the task checkout and the local origin/develop ref at inspection. This is a source audit, not a live deployment check. Paths below are repository-relative and the symbols are searchable at that revision.

| Boundary | Implemented evidence | What this issue still requires |
|---|---|---|
| Charter and cadence | `backend/Features/Personas/PersonaDescriptor.cs`, `backend/Policies/personas/*.persona.json` and `PersonaReportTemplates.cs` describe identity, model class and thinking, cadence, budgets, report sections, max items/words and coverage anchors. `line-guardian.role.v1.json` defines a delivery role. The operator concept is in `docs/operator-persona/index.html`. | Assign a reporting persona to each article using its activation and occurrence key. Product covers the capacity decision in this issue. The Dossier and catalogue do not prove these people or models filed at a particular time. |
| Occurrence and evidence | `backend/Features/Personas/PersonaOccurrence.cs` defines the grounds source and measured flag, bounds draft items and resolves references against allowed grounds. `PersonaSchedulingService.cs` records requested/actual model, finish time and token usage. | Join on occurrence key with explicit missing-metadata handling. Bind individual measurements and claims to frozen sources. |
| Immutable report | `PersonaReports.cs`, `PersonaReportRecordV1`, `SaveStub` and `SaveCompleted` persist occurrence-keyed reports with IDs, publication state/time, open item summaries, sources read/missing, coverage, tokens and sessions. | The envelope stores item ID, title and importance for open items. A figure, article body, standfirst and explicit action owner need a typed editorial extension or pinned reference. Preserve refusal and shadow visibility. |
| Scored items and decisions | `docs/app/schemas/persona-item.schema.json`, `PersonaItems.cs` and `PersonaOccurrence.cs` cover title up to 120, body up to 1,200, evidence up to 10, impact, urgency, confidence, floors, fingerprint, history and state. Decision requests have options, recommendation and optional deadline. | Reuse score and typed decision ID. Add impact quantities and units, action ownership, stable report-to-item linkage and a decision-to-article backlink. |
| Articles and revisions | `backend/Features/Magazine/MagazineModels.cs` and `MagazineStore.cs` implement scoped Markdown revisions, authenticated bylines, up to 100 card/Dossier/batch refs, title 200, summary 600 and body 256 KiB. `docs/system/domains/magazine.md` documents revision checks and access. | Use summary as standfirst and keep Markdown prose. Store structured figures and score provenance with the same revision. A free-text summary alone cannot validate a chart. |
| Issue composition | `WeeklyIssue.cs` and `WeeklyIssueService.cs` compose immutable weekly workspace issues, sorted stories, decisions, watch rows, trends, correction and byline data, and immutable article citations. `WeeklyIssueHtml.cs` exports standalone HTML. The optional daily issue is front-page-only. | Add an explicit full dated edition for this Friday prototype. Select a lead item for each report and a revision for each article. Build contents, cover and owner index from those same selections. |
| Presenter | `PresenterDeck.cs`, `PresenterDeckService.cs` and `PresenterDeckExport.cs` compose and validate claim references against frozen weekly issues. The normal weekly deck has seven slides, plus a separate monthly path. | Allow slides to cite typed figure fields and owner-decision IDs in a full dated edition. This prototype’s four-slide cover briefing is a proposed reading mode. |
| Existing verification | `backend.Tests/WeeklyIssueTests.cs` and `backend.Tests/PresenterDeckTests.cs` exercise the issue and presenter contracts. `docs/persona-team/index.html#importance` anchors factors, floors and ranking. | Add replay cases for conflicting units, overlapping populations, missing actual model/time, changed article revisions and a closed decision. |

## Small delivery slices

1. **Report-to-article contract.** Extend the occurrence report with an optional versioned editorial record. Join identity, model and filing time from receipts and preserve earlier reports and refused runs. Accept a fixture without an actual model and display “unrecorded”. Replaying an occurrence must still yield one report.
2. **Measured figure and scoring rationale.** Validate sources, units, time windows, ranges and totals before saving the editorial revision. Derive display scores using the existing importance service. Replay this issue and reproduce 5 + 9 = 14, 850 + 2,908 + 2,718 = 6,476 and the eight scores. Reject a comparison that silently converts characters to tokens.
3. **Freeze and compose the dated issue.** Pin report, lead item, score history point, decision state and article revision under the existing workspace authority. Render the cover, contents, article end matter and owner index from this snapshot. Recomposition must keep an existing issue byte-stable. Closing a decision later must affect only the next issue.
4. **Render and present.** Add the offline article layout and number-based figure renderer to the existing export path. Extend presenter validation for article figures and decisions. Follow source links in both directions, verify keyboard operation, exact totals, print flow, light and dark, 1440 and 390 px, and a network-denied browser. Keep the existing weekly/monthly exports readable for older issues.

The night evidence does not resolve the seven individual flaky-test names, exact run timestamps, interval-by-interval queue depth, or total lost work. The schema keeps those fields unknown. The report does not estimate them from unrelated totals.

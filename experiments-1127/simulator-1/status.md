# Research: Pipeline simulator findings

Open [report.html](report.html), the single primary result. It contains the fully offline simulator, the side-by-side reconstruction, editable rules, model assumptions, results and links to every supporting artifact.

## What changed throughput most

The preset is a synthetic reconstruction of the supplied 26 November 2026 constraints, not a recorded historical replay. It uses 12 coding slots, 19 cards in chains of 7/6/6, same-area serialisation, and A1 forced through three conflicts with 75-minute human waits. All scenarios cover 08:00–18:00. Done requires post-merge green.

Measured independently against the reference, across 200 paired seeds (1–200):

| Lever | Mean completed cards/h | Change | Completed cards p10–p90 |
|---|---:|---:|---:|
| Reference | 0.365 | baseline | 2–5 |
| Full tests after merge | 0.681 | +86.6% | 6–8 |
| Turn same-area serialisation off | 0.593 | +62.5% | 4–8 |
| Automatic conflict rounds | 0.522 | +43.0% | 4–6 |
| All three together | 1.239 | +239.5% | 11–14 |

These are the three largest individual effects among the tested controls. The other tested controls were 12→24 coding slots (0%), 1→3 gate slots (+13.8%), and 1,600→5,000 quota units (0%). These effects interact and cannot be added. The p10–p90 ranges describe simulated variation, not confidence intervals or measured product uncertainty.

1. **Test placement shortens the dependency path.** Children release at integration, before final post-merge green. Moving full tests after merge releases chains sooner. It also lets defects reach the integrated state; repairs remain part of the completion cost. This model does not freeze the project after a red.
2. **Serialising a broad area creates head-of-line waits.** A and B share Runner. Holding the area lock across A1's conflicts and human waits blocks B even with spare coding slots. Coarse area locks discard useful concurrency.
3. **Human response delay compounds at chain heads.** A1's three scheduled waits total 225 minutes. Automatic conflict rounds remove those waits but still need rework, review and testing. Correct automatic resolution is assumed, not empirically established.

## Exact display seed: 26112026

| Result by 18:00 | A: reference | B: rule off + automatic | B plus tests after merge |
|---|---:|---:|---:|
| Done / 19 | 4 | 7 | 12 |
| Integrated | 4 | 7 | 14 |
| Cards/h | 0.40 | 0.70 | 1.20 |
| Completed-card lead median (min) | 342.0 | 343.4 | 379.8 |
| Completed-card lead p90 (min) | 522.7 | 476.1 | 533.8 |
| Unfinished | 15 | 12 | 7 |
| Coding utilisation | 6.6% | 13.1% | 20.6% |
| Unused quota before reset (units) | 1,083.4 | 617.1 | 46.7 |
| Conflict attempts | 4 | 4 | 6 |

The completed-card latency sample is censored. More throughput lets slower cards finish; median latency among completions can rise even as delivery improves. Do not interpret these as final-wave latency percentiles. Slot utilisation integrates busy / available slot-minutes across the whole day, including idle time. Capacity decreases drain in-flight work and admit no new work above the requested target.

Quota is an abstract agent-minute budget: coding duration units plus two per review. It is not provider points, tokens or USD. Work reserves its cost at admission; insufficient residual balance blocks new work until reset. The quota stress preset makes this visible. Balances are recorded immediately before the assumed 18:00 refill; in-flight work finishes.

## Measurements needed for calibration

- Timestamped Ready arrivals, dependency graph, claims, phase transitions, integration and final test outcomes, with card/run IDs. Retain unfinished and cancelled work.
- Time-varying coding/review/gate occupancy and capacities, other projects' load, exact queue/admission reasons, and overlap-lock acquisition/release.
- Coding and follow-up duration distributions by model and run kind; review duration and findings share by aspect and attempt.
- Conflict attempts with coding base, review age, elapsed delivery wait, changed files and overlapping pairs, intervening merges, resolution outcome/duration, person notification/answer timestamps and automatic resolution success.
- Gate shape, test/window membership, test duration, real regression versus flaky red attribution, repair/quarantine/revert scope and restoration time.
- Provider quota receipts at run start/end, reservations/refunds, model routing/fallback, reset windows and four disjoint token counters. These establish any relationship between simulated units and real quota.
- The actual 26 November event trace and settings, followed by held-out days. Check throughput, queue-age tails, unfinished-card age, first-pass/rework totals and completed-card latency. The Dossier proposes fit tolerances of 15% throughput, 25% median gate wait and 20% USD. This prototype has no measured fit.

The model omits batch formation/isolation, stale reviews, windowed post-merge testing, cross-project contention, broad red freezes, reverts and failure to resolve a conflict. It compresses file overlap to two areas and assumes independent sampled durations/failures. Numerical findings explain this assumed scenario only.

## Verification and scope

- `node "$JOB_RESULTS_DIR/test.mjs"`: PASS. 550 scenarios, 27,447 card journeys and 67,301 event snapshots. Checks dependency integration before coding, pool capacities, repeatability, live capacity draining, quota admission, input immutability, three forced human escalations and playback chunking. The test extracts the actual inline engine from report.html and verifies it matches core.js.
- `node "$JOB_RESULTS_DIR/measure.mjs"`: regenerated nine scenarios across 200 paired seeds and the display seed. See [measurements.json](measurements.json).
- `node "$JOB_RESULTS_DIR/browser-test.mjs"`: PASS, 24 offline browser checks, including live controls, streaming reset cleanup, lane counts, quota exhaustion, selection and responsive Inspect mode. Zero page/console errors and zero network requests.
- Two visual capture rounds cover desktop and phone in light and dark with no overflow or runtime errors. Final scores: Content 4/5, Originality 4/5, Design 4/5, Feel 4/5 and Technical execution 5/5. Screenshots and the critique are linked from [report.html](report.html).
- Only the absolute job results directory was written. No source/product change, repository docs update, product build, commit, push or merge was needed. Research evidence is standalone.

# Research: What releases the 26 November wave?

The historical preset finishes 6 of 19 cards by the midnight reset. The same arrivals and seed finish all 19 with three rules changed. These are modeled completions for one day. Historical receipts for that date have yet to calibrate the replay. [Interactive report](report.html)

| Policy change | Completions when applied alone | Gain alone | Share of the combined gain |
|---|---:|---:|---:|
| Dispatch repair immediately on red | 12 | +6 cards/day | +6 cards/day |
| Disable the shared-file overlap rule | 12 | +6 cards/day | +5 cards/day |
| Start a conflict round automatically | 9 | +3 cards/day | +2 cards/day |

**Repair frees a whole chain.** One inherited red test holds the six cards of chain C at publication. In the historical preset the repair request stays queued for all 24 hours. Immediate dispatch uses a coding slot and the test worker to verify the repair and reopen the area.

**Overlap lets one parked head block another chain.** A and B share a predicted file group from pickup through publication. Removing that lock allows B to progress during A1’s conflict rounds. This changes which work can use the 12 slots.

**The answer delay costs 405 card-minutes.** A1 makes three 135-minute waits. Automatic handling still pays for all three sync rounds, reviews and returns to the gate. It removes the response delay.

## Separating the effects

Every combination uses seed 261126. We counted Done at 24:00 with the same counter-based draws for each card, round and operation. Each contribution in the last column averages that lever's marginal gain over all six orders of introducing the three changes. The contributions sum to the observed difference of 13. The diagram's bottleneck cost is a different question: the gain from changing one rule while holding the selected scenario fixed. Repair and overlap tie in the initial preset.

| Enabled fixes | Person answers after 135 min | Plus automatic conflict rounds |
|---|---:|---:|
| None of repair or overlap | 6 | 9 |
| Immediate repair | 12 | 15 |
| Overlap off | 12 | 13 |
| Immediate repair and overlap off | 18 | 19 |


| Midnight measurement | As it was | With the fixes |
|---|---:|---:|
| Done / opening wave | 6 / 19 | 19 / 19 |
| Median completed-card lead time | 16h 16m | 9h 33m |
| 90th percentile completed-card lead time | 23h 01m | 16h 58m |
| Coding slot utilisation | 5.2% | 12.4% |
| Direct person wait / unfinished card-minutes | 1.6% | 0.0% |
| Quota before reset (100 points at opening) | 73 points | 37 points |

The lead-time sample excludes 13 unfinished historical cards. Successors blocked behind A1 contribute to elapsed lead time but only A1 contributes direct person-wait minutes.

## Measurements to collect from the Studio

| Model input or output | Product measurement and calibration method |
|---|---|
| Wave, dependencies and overlap | Recover the arrival timestamp, dependency edges and first integrated timestamp of all 19 cards from task records, history and published lane receipts. Match each dispatch evaluation to its candidate and incumbent predicted paths. Count eligible-but-skipped minutes by reason. If historical selection decisions are missing, record the predicted file group, decision and timestamp at selection. Final diffs alone cannot establish what the dispatcher predicted. |
| Coding and review | Join runner pool settings and occupancy to first-pass, sync, fix, repair and review entries in `pipeline-execution.json`. Fit per-kind service time distributions using start/end timestamps, plus the fraction of review verdicts returning findings. Check occupied slot-minutes against the run trace. |
| Gate, integration and conflict age | Read enqueued, dequeued, lock-acquired, gate-finished, ejected and published records in `integration-lane-events.jsonl` and gate receipt durations in `GET /api/gate-economics`. Join successful and conflicted attempts by card, target, SHA and tip. Bin attempts by elapsed time since review passed. Divide conflicts by all observed attempts in each age bin to fit base risk and slope. Keep missing verdict times unknown. |
| Person response | Match each parked conflict to the operator decision timestamp, sync-round dispatch and eventual publication. Separate waiting for an answer from waiting for a free slot after the answer. Deduplicate retries at the same tip with the version-1 integration conflict records. |
| Red area and repair | Join `PostMergeRunStore` results and `/api/develop-states` transitions to repair request, pickup, verified green and resumed publication. Measure red onset, affected files/areas, queue delay and service time. Check which of the three chains really remained eligible during the hold. |
| Quota and reset | Align provider quota snapshots, reset timestamps and `task.json` token receipts by provider and model. Estimate point draw separately for first pass, follow-up and repair, controlling for concurrent work. Replace the assumed 100-point opening window, 3/1 charges and midnight reset with that day's observations. |
| Validation target | Replay actual arrivals, dependencies and recorded outcomes first. Compare hourly published and green completions, outstanding cards at reset, lead-time ranks, direct person wait and per-pool utilisation. Then repeat sampled runs across seeds and validate the distributions on a held-out wave. |

Repository sources at `c491b14848` are `docs/pipeline-simulator/model.html` for model vocabulary and replay method, `docs/system/contracts/integration-conflicts.md` for recorded conflict fields and tip identity, and `docs/integration-lane-throughput/measurement-agt-3070.md` for lane and gate counting rules. Published source material describes instrumentation. The 26 November timings above are assumptions.

Run `node check.cjs` beside the report to check dependency order, pool limits and deterministic replay against the embedded engine. [Check source](check.cjs)

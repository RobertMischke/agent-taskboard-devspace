# Deploy durations

Durations of every deployment from develop to Stable, so runs can be compared. Add one row after each deployment (newest first). All times are UTC.

## Measurement points

| Phase | Start | End | Source |
| --- | --- | --- | --- |
| Promotion | `promote-develop-to-main.sh --execute` started | `promotion-record.json` written | Evidence directory on agent-runner-01, `/home/agent/promotion-evidence/<tag>/` |
| of which gate | Gate start | Gate end | `gateDurationSeconds`, `hostLoadAtGateStart/End` in the record |
| Release package | `run-final-verified-release.sh <sha>` started | `releases/<sha>/release.sha256` written | `/home/agent/operator-verification/agt-memory-remote-20261004/` |
| Stable update | `update-stable.sh` started | Stable reports the new SHA, backend healthy | Wrapper log with a timestamp per line |
| of which wait | Quiescence check starts | "Stable runner is quiescent" | Wrapper log |
| of which downtime | `stop-stable.sh` | Backend `/healthz` returns 200 | Wrapper log and health probe |
| End to end | Promotion started | Stable healthy on the new SHA | |

Since 10 October the promotion and the release package run in parallel on the same SHA. End to end is therefore promotion start to Stable healthy, not the sum of the phases.

## Runs from 10 October 2026

| Date | Tag / SHA | Commits | Promotion | Gate | Load start→end | Release package | Stable update | Wait | Downtime | End to end | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 15.10. | release/20261015-144059Z / 2fad8023c | 15 | 52 min (14:41–15:33) | 51 min | 2.2 → 4.8 | written by the promotion (--release-dir) on agent-runner-01, copied to kori-gate (7 s) | 3.1 min (15:34:03–15:37:09) | 0 s | 2.9 min (15:34:14–15:37:07) | 56 min (14:41–15:37) | First attempt green. Quiet window (remote pickup paused until the gate ended) with the release gate window; gate host kori-gate. Contains operator candidates 21 and 22: AGT-3060 (background deciders into the decision library, all transition switches on Monolith), AGT-3139, AGT-3144, plus a test fix for the decision harness after AGT-3060. OrchestratorApi.Tests 10,173 tests in 30:43 min. AGT-3060 and AGT-3144 fell back to Human Review after the restart and were re-accepted (fixed by AGT-3145 in the next deploy). Update: artifact fetch 10 s; stop 1:20 min; fast-forward 5 s; backend start 86 s; frontend 1 s |
| 15.10. | release/20261015-091406Z / 9dac5ae7a | 40+ | 53 min (09:14–10:07) | 53 min | 2.7 → 9.3 | written by the promotion (--release-dir) on agent-runner-01, copied to kori-gate | 3.6 min (10:07:54–10:11:28) | 0 s | 3.3 min (10:08:10–10:11:26) | 57 min (09:14–10:11) | First attempt green. Quiet window (remote pickup paused) with the release gate window. Reviews already back on KORI in the new Hyper-V VM kori-docker, which boots without login (since 06:30Z). With this update the gate host moved back from agent-runner to kori-gate in the VM. Contains operator candidates 15–20: AGT-3059 (engine with shadow mode, engine not deployed, all switches on Monolith), 3055, 3061, 3063, 3135, 3138, 3141 (batch gate test isolation), 3140 (connector matrix), 3120, 3129, 3130, 3133, 3136, 3137, plus execution route inventory updates. Update: artifact fetch 15 s; stop 1:39 min; backend start 80 s |
| 14.10. | release/20261014-193909Z / b842b3cda | 59 | 42 min (19:39–20:21) | 41 min | 4.6 → 7.7 | written by the promotion (--release-dir) on agent-runner-01 | 3.3 min (20:21:42–20:25:02) | 1 s | 3.0 min (20:21:58–20:25:00) | 46 min (19:39–20:25) | Fifth promotion attempt for this deploy. KORI was down all day: rebooted 10:33Z with no login, so no Docker, no review containers and no kori-gate. Gates, reviews, coding and promotions all ran on agent-runner-01. Attempts 1–4 failed: two test races (TaskCore warm index, review-guard fixture; fixed by AGT-3131/3134), load timeouts, and an engine contract test after AGT-3058 added OperatorSweep (fixed b842b3cda). Attempts 3–5 ran in a quiet window: remote pickup paused until load < 6, plus the release gate window, which works since the sudoers rule `/etc/sudoers.d/agent-release-gate-window` was installed (coding 200 %, review 500 % during the gate). Contains operator candidates 10–14 (AGT-3037, 3057, 3058, 3070, 3110, 3115, 3119, 3121, 3123, 3125–3128, 3131, 3134) and pipeline integrations. Update: artifact fetch 15 s; stop 1:28 min; backend start 67 s |
| 13.10. | release/20261013-193834Z / 2d9e6a52f | 25 | 56 min (19:38–20:34) | 56 min | 5.4 → 9.5 | 1 min on kori-gate (20:39–20:40) | 7.9 min (20:40:19–20:48:11) | 1 s | 7.5 min (20:40:38–20:48:09) | 70 min (19:38–20:48) | Operator candidate 9 (AGT-3044, 3103, 3111, verified on kori-gate; one frontend flake, two re-runs green, AGT-3125) plus the frontend fix ee12547f2 for the taskKey crash in tabs that still ran the pre-deploy bundle (AGT-3124) and one pipeline commit. Stable had been stopped 16:02–19:24Z on request. The first promotion start was refused because develop had moved to 2d9e6a52f. Release build 34 s on kori-gate during the promotion. OrchestratorApi.Tests 9,806 tests in 45:48 min. Update: artifact fetch 17 s; stop 4:27 min; fast-forward 9 s; backend start 174 s; frontend 1 s |
| 13.10. | release/20261013-135313Z / 029e1cdb5 | 41 | 53 min (13:53–14:46) | 53 min | 2.5 → 23.3 | 1 min on kori-gate (14:47) | 7.9 min (14:48:05–14:55:57) | 1 min | 7.1 min (14:48:51–14:55:55) | 63 min (13:53–14:56) | Operator candidate 7 (AGT-3043, 3096, 3097, 3100, 3102, 3104, 3107, 3109, 3113, verified on kori-gate) plus the AGT-3043 record merge. Release build prepared on kori-gate during the promotion; packaging 31 s. The stop took 4:24 min. Before and during this deploy about 30 completed cards fell back to Human Review with "Integration branch develop diverged": the server-observed dev checkout lagged 63 commits behind origin/develop after operator pushes, and the integration lane refs/agent-studio/integration/develop held an unpublished batch merge of AGT-3109. Healed by a checkout sync, dropping the lane ref and re-accepting the cards. OrchestratorApi.Tests 9,708 tests in 39:42 min. Update: artifact fetch 26 s; stop 4:24 min; fast-forward 10 s; backend start 149 s; frontend 1 s |
| 13.10. | release/20261013-084750Z / aeb25d97b | 22 | 55 min (08:49–09:43) | 55 min | 15.2 → 4.7 | 1 min on kori-gate (09:43–09:44) | 4.7 min (09:44:54–09:49:37) | 0 s | 4.4 min (09:45:12–09:49:35) | 61 min (08:48–09:49) | Operator candidate 6 (AGT-3105, AGT-2738, AGT-3077, AGT-2806, AGT-3093, AGT-3108) plus two test fixes for HttpListener port races in ReviewPrivateRepositoryTests and GitSmartHttpServer that failed AgentRunner.Tests on kori-gate. The first start was refused because the runner-01 operator checkout still stood on the previous develop. Release build 27 s and packaging 23 s on kori-gate from the promotion gate log. OrchestratorApi.Tests 9,634 tests in 37:20 min. Update: artifact fetch 10 s; stop 2:37 min; fast-forward 4 s; backend start 106 s; frontend 1 s |
| 13.10. | release/20261013-063017Z / 3a632ba1e | 61 | 77 min (06:30–07:47) | 76 min | 3.5 → 34.5 | 1 min on kori-gate (07:48–07:49) | 5.0 min (07:49:25–07:54:27) | 0 s | 4.7 min (07:49:47–07:54:26) | 84 min (06:30–07:54) | Operator candidates 4 and 5 (AGT-3054, 2974, 3099, 3072, 3094, 3098, 2804, 3036, 3046, 3071, 3086, 2817 and others) plus the task-detail fix for the frontend crash "n.relatedTo is not iterable". The Release build was prepared on kori-gate during the promotion, so packaging from the promotion gate log took 26 s. Coding and review kept running during the gate, and host load rose from 3.5 to 34.5; OrchestratorApi.Tests 9,581 tests in 52:51 min (56 min at 9,370 tests on a quiet host in the run before). Update: artifact fetch 11 s; stop 2:30 min; fast-forward 11 s; backend start 115 s; frontend 0 s |
| 13.10. | release/20261013-045858Z / 99cec0135 | 54 | 68 min (04:59–06:07) | 66 min | 4.1 → 8.2 | 1 min on kori-gate (06:07–06:08) | 4.7 min (06:08:09–06:12:54) | 0 s | 4.5 min (06:08:25–06:12:52) | 74 min (04:59–06:12) | Operator candidate 3 (13 wave-4 approvals plus AGT-3075) merged with the batch-gate candidate cfc30864e (AGT-3095, AGT-2835, AGT-2859) before the batch could publish; the running batch was abandoned as StaleBase. Release package again from the promotion gate log (Release build prepared on kori-gate during the promotion). OrchestratorApi.Tests 9,370 tests in 56 min on a quiet runner-01. Update: artifact fetch 15 s; stop 1:39 min; fast-forward 2 s; backend start 2:31 min; frontend 1 s |
| 13.10. | release/20261013-021749Z / b5a83d5d2 | 35 | 79 min (02:18–03:37) | 79 min | 17.5 → 17.9 | 1 min on kori-gate (03:37–03:38) | 4.5 min (03:39:03–03:43:30) | 1 min | 4.2 min (03:39:17–03:43:28) | 85 min (02:18–03:43) | Operator batch candidate 2 (14 deliveries plus the review replan fix). The parallel release gate on kori-gate failed on the overlayfs-only flake ReadOnlyGitRefFingerprintTests (1 of 9,240), so the package was built from the Release build on kori-gate with the promotion gate log of the same SHA as proof (no second full gate; card AGT-3099 makes this the default). Gate-priority renice loop on runner-01 again. OrchestratorApi.Tests 9,225 tests in 66 min. Update: artifact fetch 13 s; stop 2:29 min; fast-forward 7 s; backend start 93 s; frontend 1 s |
| 13.10. | release/20261012-230839Z / 9e2526be5 | 30 | 95 min (23:08–00:43) | 91 min | 23.1 → 57.3 | 97 min on kori-gate (23:16–00:53) | 4.5 min (00:54:09–00:58:41) | 1 min | 4.3 min (00:54:23–00:58:39) | 110 min (23:08–00:58) | Operator batch: batch-gate key fix plus AGT-3040/3041/3045/3048/3069/3075/3076 and guard fixes. First release package built on kori-gate in parallel to the promotion; the first attempt stopped after 2 min because the release shell contract test needs the docker CLI (installed in the gate container). No sudo for the CPU window, so a loop reniced every other agent process on runner-01 to 10 during the gate; the gate kept about 78 % of the CPU at load up to 135. OrchestratorApi.Tests 9,070 tests in 72 min. Stable now uses kori-gate as RemoteGate host. Update: artifact fetch 13 s; stop 86 s; fast-forward 6 s; backend start 162 s; frontend 1 s |
| 12.10. | release/20261012-150920Z / e21984dc5 | 37 | 78 min (15:09–16:27) | 78 min | 19.4 → 18.4 | 81 min (15:09–16:30) | 3.5 min (17:01:34–17:05:04) | 0 s | 3.2 min (17:01:50–17:05:02) | 116 min (15:09–17:05) | Brings AGT-3052 (batch gate); the gate enabled for Agent Studio right after. Promotion 6 (b0981a658) was blocked after about 50 min on a quiet host: a loop-owner count test (five vs six after AGT-3052) and a flaky prompt-save 503; both fixed in e21984dc5. This run kept the fleet running at coding capacity 2 with a load guard that paused pickup above load 32. OrchestratorApi.Tests 9,026 tests in 66 min. 31 min passed between the ready release package and the update because the watcher missed the ready state |
| 12.10. | release/20261012-123218Z / 1126212ee | 94 | 51 min (12:32–13:23) | 51 min | 13.8 → 14.0 | 52 min (12:32–13:24) | 4.0 min (13:26:25–13:30:25) | 0 s | 3.6 min (13:26:49–13:30:24) | 58 min (12:32–13:30) | Third attempt that day. Promotion 3 (13dfb3cc8) was blocked after 74 min by a lease-heartbeat race in BatchGatePilotServiceTests; promotion 4 (aec37c5d1) after 100 min by HTTP timeouts in OrchestratorApi.Tests at load 42–45. This run had a quiet window: pickup paused in all projects and the review service stopped. OrchestratorApi.Tests 8,983 tests in 39:22 min. Update: artifact fetch 14 s; stop 1:49 min; fast-forward 5 s; backend start 99 s; frontend 1 s |
| 11.10. | release/20261011-132659Z / d6b9dfbd4 | 74 | 58 min (13:27–14:25) | 58 min | 18.8 → 8.2 | 45.5 min (20:14–20:59, second attempt) | 3.7 min (12.10. 08:19:25–08:23:09) | 0 s | 3.6 min (08:19:35–08:23:08) | not comparable (19 h) | Promotion 1 (release/20261011-112905Z) was blocked by the clock guard after 68 min and is not listed. The first release package attempt failed on a Vitest teardown flake (diff2html EnvironmentTeardownError). The workstation restarted at 20:07 and corrupted the attempt authority store, so the Stable update waited until the next morning. Update: artifact fetch 9 s; stop 1:49 min; fast-forward 7 s; backend start 96 s; frontend 1 s |
| 10.10. | release/20261010-210620Z / bc98c2717 | 660 | 46.5 min (21:07–21:53) | 47 min | 1.1 → 44.9 | 49 min (21:07–21:56) | 7.4 min (21:59:12–22:06:38) | 0 s | 6.9 min (21:59:44–22:06:36) | 60 min (21:07–22:06) | .NET suite done 21:46 (OrchestratorApi.Tests 8,961 tests, 37:50 min); gate window `unavailable` (no throttling); both gates in parallel on 12 cores. Update: artifact fetch 31 s; stop 2:19 min (backend ignored graceful stop, forced after 20 s); fast-forward 1:36 min; backend start 176 s; frontend 1 s |

## Earlier values (backfilled 10 October)

### Promotion develop → main

Total = tag timestamp to record written. Gate duration and load have been in the record only since 4 October.

| Date | SHA | Commits | Total | Gate | Load start→end |
| --- | --- | --- | --- | --- | --- |
| 05.10. 01:21 | b60de354d | 221 | 58 min | 58 min | 12 → 21 |
| 27.09. 15:12 | 6759fe303 | 8 | 32 min | | |
| 27.09. 12:46 | 9fc1cc36c | 81 | 30 min | | |
| 25.09. 22:57 | b3692985f | 53 | 18 min | | |
| 25.09. 08:43 | 09e189092 | 4 | 23 min | | |
| 25.09. 06:53 | 0238dfb0d | 85 | 25 min | | |
| 18.09. 02:46 | d98b06cb6 | 8 | 22 min | | |
| 17.09. 19:25 | dbdc2d466 | 7 | 16 min | | |
| 17.09. 15:26 | 551484dca | 25 | 16 min | | |
| 17.09. 06:18 | 35d798416 | 32 | 18 min | | |
| 16.09. 10:40 | 3c25d7f72 | 88 | 24 min | | |
| 14.09. 05:58 | 8ec569f8e | 13 | 12 min | | |
| 13.09. 19:21 | 879623565 | 15 | 15 min | | |
| 13.09. 02:37 | 62ac41f5c | 219 | 13 min | | |

Red gates (not promoted) are not listed. On 4 October four red gates ran for 6, 6, 56 and 26 min at loads up to 103.

### Stable update through the update service

From `GET http://127.0.0.1:5039/update/history`, successful updates with a SHA change only. The update to c076d2da on 4 October ran without the update service and has no measurements.

| Date | From → to | Total | Backend start |
| --- | --- | --- | --- |
| 28.09. 12:11 | 9fc1cc36c → 6759fe303 | 11.5 min | 230 s |
| 27.09. 13:21 | b3692985f → 9fc1cc36c | 12.8 min | 219 s |
| 25.09. 23:18 | 09e189092 → b3692985f | 20.1 min | 184 s |
| 25.09. 09:08 | 0238dfb0d → 09e189092 | 6.5 min | 157 s |
| 18.09. 03:16 | dbdc2d466 → d98b06cb6 | 5.5 min | 134 s |

## Observations

- The promotion grew from 12–15 min (mid September) to 58 min (5 October) and 47 min (10 October). Most of it is the .NET suite, mainly OrchestratorApi.Tests (10 October: 8,961 tests, 38 min).
- Backend start during a Stable update grew from 134 s to 230 s.

# Research: Review and integration capacity under fast

Source: user-authored task for AGT-4151, supplied on 27 November 2026. This is a scope and fact record, not an independent production measurement.

## Task

Write a draft Dossier as research. Put every artifact under the job results directory. Read two existing Dossiers under docs first. Do not integrate anything or change source files. Do not build or run test suites; read code and documents. Use English and sober language. Use inline SVG where it carries structure.

The mode-specific delivery contract selects exactly one primary document, report.html. The requested Dossier entrypoint remains dossier/index.html as linked supporting research, with status.md. No publication is authorized by this run.

## Question

Ten coding slots deliver eight to ten cards an hour. Reviews and the serial integration lane absorb three to six. What has to change so that the pipeline integrates twenty reviewed deliveries an hour without advancing the integration branch on an unchecked tree, and so that a delivery waits minutes, not hours, between review and push?

## Supplied production facts: 27 November 2026

- Review: three review containers with three slots each on one 24-core VM that also hosts the gate container; a review of a code card runs a solution build, a release build check, a frontend build, lint, guard tests of three test projects and four model aspects; about 5 minutes on an idle machine, 15 to 20 under load. Machine load 20 to 38 with nine reviews.
- Integration: serial; per delivery a build check on the gate host, about 10 minutes per cycle, two cycles for a mechanically rebased delivery (24 minutes observed); about ten minutes pass between dispatch and the start of the checkout although the gate container uses a quarter of a core.
- On the morning of 27 November sixteen to nineteen reviewed or delivered cards were waiting; 30 merges in eight hours.
- 10 of 40 integration attempts on 26 November conflicted, mostly in a few registry-like files that almost every card edits.
- The post-merge suite, the only full test of the integration branch under this strategy, waited for free coding slots and did not run; a change moves it to gate capacity on the same VM.
- The backend suite takes 8.5 minutes on that VM when idle and does not finish reliably under review load (five-minute test host start-up timeouts).
- The run host (12 cores) holds ten coding slots at a load of 100 to 180; a second machine with 24 cores hosts review and gate.

## Required coverage

1. Present state from code: components, files and flow, with a diagram.
2. Put the measurements on the flow diagram and explain time and capacity.
3. Two or three materially different target designs, changes, build cost in one-card slices, risks, throughput and a recommendation.
4. Recommended slices in early-payoff order with dependencies.
5. Owner decisions: review slot count/placement; speculative parallel checks with ordered publication; exact merged-tree review reuse; post-merge placement; second coding host; operator bottleneck metrics. Give options and recommended defaults.
6. Unknowns after reading and how to measure them.

## Method boundaries

Read-only research. No source changes, builds, test suites, commit, merge or push. All result files are in /home/agent/runner-work/tasks/AGT-4151/results. No runtime production evidence or external web research was collected. The source register pins the repository revision separately from supplied observations.

# Research: Gate topic Dossier draft

Source card: AGT-4153. Research date: 27 November 2026.

## Authored task

Write the draft of a Dossier, as research: every file goes under results/ (results/dossier/index.html as the main page in the Dossier conventions of this repository - read two existing Dossiers under docs/ first - plus results/status.md). Nothing is integrated; change no file outside results/. Do not build or run test suites; read the code and the documents. English, sober language, no slogans. Diagrams (inline SVG) where they carry the structure.

### Subject

The gate topic as a whole: per-card review checks, the merge check, post-merge suites, red-test isolation, acceptance checks.

### The question

The owner wants the gate topic to disappear: gates measure, the line reacts by itself, and a person is asked only for a real decision. After the changes of this week, what is the complete target state, which stops remain in the code, and in which order are they removed? Use the census of all stopping paths that exists as card AGT-4077 if its result is available in the repository; otherwise rebuild the list from the code.

### Facts from production (27 November 2026)

- Two cards green alone and red together broke the lint on the integration branch for two hours; reviews then failed as infrastructure errors and about twenty cards had to be sent back by an operator.
- A delivery on a red base is diagnosed as "environment, not charged to the card" and still fails the review; the retry reuses the failed results; two retries, then a person.
- Completion accepts only a literal pass while review accepts concerns after a spent budget: fifteen cards refused.
- The automatic acceptance exists and is discarded by a default (guarded mode).
- One automatic conflict round per card, then a person; the round told the agent not to merge while the runner had aborted the merge.
- Repair cards for a red branch waited in Preparation; post-merge suites starved; a recovery loop retried 45 abandoned batches every 5.6 minutes.
- The Dossier "a failing test is isolated, it does not stop the line" was built this week and its guardian runs in shadow.

### Required contents

1. The present state, from the code: the components involved, with files, and how the work flows through them. One diagram.
2. The measurements above placed on that diagram: where the time and the capacity go.
3. Two or three target designs that differ in kind, not in detail, each with what it changes, what it costs to build (slices of one card each), what it risks, and the throughput it should reach. A recommendation.
4. The slices of the recommended design in an order that pays off early, each small enough for one card, with dependencies.
5. The decisions the owner has to take, each with options and a recommended default: which checks may still stop a delivery before integration (build only? base suite?); when a red measurement creates a repair card, a quarantine or a revert; whether acceptance of integrated and verified cards is automatic; what the owner sees instead of escalations (a daily digest?).
6. What you could not determine by reading and how to measure it.

## Research delivery and execution constraints

Read-only investigation: no source modifications, builds, test suites, Git commit/merge pipeline, card mutations, configuration changes or deployment. All artifacts belong in `/home/agent/runner-work/tasks/AGT-4153/results`, the absolute `JOB_RESULTS_DIR`; a checkout-relative results directory is not collected.

Exactly one primary document is `report.html`, self-contained HTML in operations-document house style, inline CSS, light and dark themes, no external runtime dependency, problem/solution first. Link all supporting documents from it. Preserve `dossier/index.html` as the same report's publication form, with relative links rebased. Publication belongs to the managed delivery process. Keep the prompt and primary report visibly headed `Research:`. Each file must be at most 8 MB; all result files at most 100 MB.

Repository instructions and indexed docs apply. Orchestration rules belong in the decision library; workspace changes use application APIs; Git handling remains platform-owned. No permission to mutate production or send external messages is implied. The final reply requires the task terminal sentinel.

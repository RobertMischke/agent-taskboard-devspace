# Research: adding coding hosts to a Studio installation

## Authored task

Write the draft of a Dossier, as research: every file goes under results/ (results/dossier/index.html as the main page in the Dossier conventions of this repository - read two existing Dossiers under docs/ first - plus results/status.md). Nothing is integrated; change no file outside results/. Do not build or run test suites; read the code and the documents. English, sober language, no slogans. Diagrams (inline SVG) where they carry the structure.

## Subject

Adding coding hosts to a Studio installation, with the idle 24-core machine of this installation as the first case.

## The question

What exactly does a machine need to take coding claims (programs, provider sign-ins, repository credentials with push rights for result refs, an identity towards the task server, resource envelope, work directories), how is it enrolled and revoked by the owner in the product instead of by hand, and how does the pipeline place work across hosts (capabilities, load, quota per provider account, data locality of project caches)?

## Facts from production (27 November 2026)

- One run host with 12 cores carries ten coding slots (per-worker CPU quota 141 percent) and five review slots; with ten cards building at once its load was 100 to 180 and a solution build took up to 21 minutes instead of one to two.
- A second machine (24 cores, 49 GB) runs three review containers and the gate container; before the night its load was 0.03.
- Review hosts carry a read-only repository credential by design; coding needs push rights for result refs.
- The operator may not create host identities or handle provider credentials; that is the owner's step. Today it is a manual procedure with files on the hosts.
- The claim gate of a host closes above a load per core (default 4.0); the central record sets max parallelism, target load and ramp strategy per host.
- Provider quota is per account, not per host; two hosts on one account share one window.
- An existing Dossier describes dynamic placement with one container per job and an own scheduler; read it and build on it.

## What the Dossier must contain

1. The present state, from the code: the components involved, with files, and how the work flows through them. One diagram.
2. The measurements above placed on that diagram: where the time and the capacity go.
3. Two or three target designs that differ in kind, not in detail, each with what it changes, what it costs to build (slices of one card each), what it risks, and the throughput it should reach. A recommendation.
4. The slices of the recommended design in an order that pays off early, each small enough for one card, with dependencies.
5. The decisions the owner has to take, each with options and a recommended default: who may enrol a host and with which second factor; whether coding and review may share a host; whether provider sign-ins are per host or brokered; how a host is drained and removed; the default slot count per core.
6. What you could not determine by reading and how to measure it.

## Research-mode delivery constraints

This is a report-only run. No source edits or git commit/merge pipeline. Exactly one primary document at results/report.html, self-contained HTML in operations-document house style, inline CSS, light and dark themes, no external runtime dependencies, problem/solution-first. Link every supporting document from the primary report. Keep the task prompt and primary report visibly headed Research:. Preserve the Dossier entry point and status.md requested above. No publication is performed.

The collection root is the absolute job directory `/home/agent/runner-work/tasks/AGT-4152/results`, not a relative directory in the checkout. Every file must remain below 8 MB and the total below 100 MB. Web access is allowed; prefer primary sources and cite URLs relied upon.

## Interpretation used

`report.html` is the sole primary document. `dossier/index.html` is the required Dossier entry/navigation page into the report. `workbench.json` follows the repository's Dossier descriptor pattern, with unapproved bounded card prompts. This results-only draft is not placed under docs/ and is not passed off as published or promoted.

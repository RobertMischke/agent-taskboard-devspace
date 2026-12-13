# Research: adding coding hosts

Completed the results-only research draft. Primary: [report.html](report.html). Dossier entry: [dossier/index.html](dossier/index.html).

Read the dynamic-placement and credentials-and-logins Dossiers first, then traced current enrollment, principal, provider-login, Git proof, claim, capacity, placement, quota, executor and cache code. The report separates supplied production observations, code facts, inferences and unapproved proposals.

Recommendation: extend existing host-pull placement. Owner enrolls a distinct coding role on the 24-core machine; start at one canary, then two sessions only after measured shared review/gate headroom. Keep provider account quota separate from host capacity. Includes three target designs, fourteen bounded proposed cards with dependencies, six owner decisions, one annotated inline-SVG flow diagram and a measurement plan.

Material findings: this checkout defaults to 1.5 load/core, versus the brief's 4.0; its default CPU formula gives 160%, versus the reported 141%; multi-account provider admission lacks an account selector; role/capacity/gate accounting does not yet express one fully weighted physical budget; repository attempt tokens are not provider OAuth credentials. None is represented as a freshly reproduced production defect.

Files:

- [Primary report](report.html)
- [Dossier entry](dossier/index.html)
- [Descriptor and fourteen bounded card prompts](dossier/workbench.json)
- [Research task brief](dossier/brief.md)
- [Portable source excerpts](dossier/evidence.html)
- [Hashed source inventory](dossier/source-inventory.json)
- [Supplied production facts](dossier/production-facts.json)
- [Pre-existing platform preparation manifest, preserved unchanged](preparation-manifest.json)
- [Static verification](verification.json)
- This status file

Verification: parsed HTML and JSON; checked relative links and anchors, Dossier section/descriptor structure and dependency order, inline-SVG presence, no external runtime dependencies, artifact size limits, and clean source checkout. Exact static check outcomes are in verification.json. No build, test suite, Playwright run, credential file read, production API action, host operation, git commit/push/merge or publication was performed. Repository source and docs were unchanged; no source documentation update is required for this research-only output.

Limits: host configuration and production timings are supplied, not live measurements. Throughput figures are conditional build-stage scenarios, not measured cards/hour. Provider concurrency, the deployed owner journey, result-push policy and shared-host peak headroom need the later owner-authorized measurements listed in the report. All decisions remain pending.

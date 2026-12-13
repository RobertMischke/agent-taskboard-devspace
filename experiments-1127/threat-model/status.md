# Research: Self-hosted Agent Studio threat model

Complete. Primary result: [report.html](report.html).

The primary HTML contains the complete threat model in the operations-document style, inline CSS, light/dark themes and two inline SVG diagrams. It covers the requested assets and actors, all eight trust boundaries, present/partial/missing source controls, ten damage-ranked attack paths, placement of all eight supplied findings and twelve proposed testable invariants.

Supporting artifacts, all linked from the primary report:

- [threat-model.md](threat-model.md): requested full Markdown companion.
- [source-evidence.html](source-evidence.html): 24 citation groups, 127 excerpts with original paths and line numbers, including the security documents and both required Dossiers.
- [source-manifest.json](source-manifest.json): full source-file hashes, excerpt hashes and line ranges.
- [trust-boundaries.svg](trust-boundaries.svg) and [credential-custody.svg](credential-custody.svg): standalone versions of the embedded diagrams.
- [preparation-manifest.json](preparation-manifest.json): pre-existing runner receipt, unchanged; not research verification.

Source revision: `caeef69e8558a71c058e39eb8e22e84dc0b65e17`.

Method and limits: static source/document reading only. No builds, tests, provider probes, exploits, service queries or deployment actions were run. No installed security configuration or deployed fix is attested. No external sources were required. Controls implemented in source are explicitly distinguished from Dossier proposals and deployment-dependent properties.

Verification: Python standard-library HTML/XML parsing, local link and fragment resolution, source/excerpt hash comparison, output size checks and read-only git status. The report and source manifest were checked against the inspected revision. Both standalone SVGs parse; both are embedded in report.html. All supporting links resolve. Every generated file is below 8 MB and the complete directory is below 100 MB. Git status remains clean. No repository file was changed, and no git commit, merge, push or remote mutation was performed.

Writes were restricted to `/home/agent/runner-work/tasks/AGT-4171/results/`. No docs index update is needed for this results-only delivery. The managed result collector owns presentation/publication; report.html is the sole primary result.

# Research: Visual review of the owner briefing

[Primary prototype](report.html) · [Implementation slices](status.md)

## Direction and references

A sober operational reading surface using the Studio's own semantic tokens, flat sections, a single fleet-state sentence and explicit release evidence. The characteristic element is the contrast between the 11:06 integration and the still absent fix at 20:40, placed before throughput or quota interpretation. Desktop uses two reading columns; phone preserves the question order in a single column. There is no decorative diagram or motion. Expandable native disclosures reveal decision alternatives; the header button switches theme.

Repository references inspected before building:

- `frontend/src/styles/_tokens-semantic.scss` and `_tokens-primitives.scss`: resolved light/dark surfaces, text, status pigments, typography stack, spacing scale and chip geometry. The copied token names and resolved values are grouped at the start of the HTML stylesheet.
- `frontend/src/app/features/project-detail/components/project-overview-dashboard/project-overview-dashboard.html`: separate completion and deployed/pending evidence, quiet metric lines and section headings.
- `frontend/src/app/features/deployments/components/workspace-deployment-dashboard/workspace-deployment-dashboard.html`: explicit live-release/environment states and unknown-state treatment.
- `frontend/src/app/features/environment-health/components/environment-health-overview/environment-health-overview.component.html`: compact health labels backed by concrete observations.
- `docs/operations/admin-design-guideline/index.html`: flat surfaces and readable document hierarchy. Its separate illustrative palette was not copied.
- `docs/quality/design/style-guide-hard-rules.md`: no left accent bars, full-width layout, reconciled numbers, acute status signals and both themes.

No external references or comparison-run results were used. Product font stacks fall back to installed system fonts; no external font is fetched. The fleet-state tint is derived from `--studio-warn` at 7% over the existing surface; quota tracks use the elevated surface and existing text/info pigments. No new palette was invented. Structural zoom is not applicable to this document; native disclosures provide the extra decision detail.

## Round 1

All four screenshots were opened and inspected:

- [Desktop, light](round1--mocked-desktop-light.png)
- [Desktop, dark](round1--mocked-desktop-dark.png)
- [Phone, light](round1--mocked-phone-light.png)
- [Phone, dark](round1--mocked-phone-dark.png)
- [Capture report](round1--mocked-capture.json): zero issues in all four cases.

| Dimension | Score | Evidence and defect |
|---|---:|---|
| Content | 4 | All four views contain sample facts, IDs, times, inaction consequences and unknown states. No missing-data invention. Long explanatory copy makes the phone report lengthy. |
| Originality | 4 | Desktop light: the delivery gap and attributed operator actions shape the page around this specific day. |
| Design | 3 | Desktop light/dark: paired grid rows leave excessive space beneath delivery; quota remainder inherits oversized emphasis from a broad selector. |
| Feel | 4 | Phone light/dark: wrapping chips, section anchors and native disclosures are readable. The time bar could announce the model assumption sooner. |
| Technical execution | 4 | Clean capture report at desktop 1440 × 900 and phone 390 × 844, full-page capture. Interaction checks still pending at this round. |

Changes for round 2:

1. Stack delivery and operator content in the left column and decisions/capacity in the right; preserve the original section order on phone using layout order. This removes the first grid-row gap without deleting detail.
2. Limit the large quota figure style to the main observed value, keeping projected remainder at body size.
3. Label elapsed-time bars `Zeit* (Modell)` directly rather than relying only on footnotes.

## Round 2, delivered

All four final screenshots were opened and inspected:

- [Desktop, light](round2--mocked-desktop-light.png)
- [Desktop, dark](round2--mocked-desktop-dark.png)
- [Phone, light](round2--mocked-phone-light.png)
- [Phone, dark](round2--mocked-phone-dark.png)
- [Capture report](round2--mocked-capture.json): zero console errors, page errors, failed requests or horizontal overflow in all four cases. Median frame interval 16.7 ms in each capture.

| Dimension | Round 1 | Round 2 | Final evidence |
|---|---:|---:|---|
| Content | 4 | 4 | All sample detail preserved across all four final screenshots; uncertainty stays visible. |
| Originality | 4 | 4 | Desktop light: owner questions and integration-to-live gap provide the organizing logic. |
| Design | 3 | 4 | Desktop light/dark: less top-half whitespace, subdued forecast text, consistent flat separators. Residual column-height difference is acceptable. |
| Feel | 4 | 4 | Phone light/dark: no sideways scrolling; decisions precede operator/capacity; model labels are explicit. |
| Technical execution | 4 | 4 | Clean four-state capture; offline and keyboard interaction checks below. |

## Reproduction and interaction checks

Capture command for each round, run from the assigned worktree:

```sh
node .agents/skills/visual-design/scripts/capture.mjs \
  --target "$JOB_RESULTS_DIR/report.html" --out "$JOB_RESULTS_DIR" \
  --name round2--mocked --full-page
```

Round 1 uses `--name round1--mocked`. Screenshots are labeled mocked because they show the static task-brief sample rather than a production backend. Capture JSON files describe browser runtime/overflow checks, not real fleet health.

[Interaction results](interaction-checks.json), produced by [the retained verification script](verify.cjs), exercise direct `file://` opening at both widths, theme switching, Enter-key disclosure activation, overflow, script errors, runtime requests and supporting links. Run with `node "$JOB_RESULTS_DIR/verify.cjs"` from this checkout. No application server, production endpoint or mutation is involved.

Known limitations: actual visit interval, slot denominator, current downstream dependency counts, concern text, individual action reasons and host/disk measurements are unavailable in the sample. Quota elapsed time and remainder use an explicitly hypothetical seven-day linear model. The prototype uses native local font fallbacks rather than packaging a font binary. It is a long single document on phone; section anchors provide direct access. No loading animation is included because the data is entirely local and static. No product integration or persistence is claimed.

# Research: Visual review

The operator reads the overnight decision on the left and its declarative specification on the right. The evidence trail runs from a verdict, through the attribution disclosure, to the exact named fact record. On a phone the same inspector follows the reading, with links in both directions. The capacity chart puts both rate intervals on one scale. Its empty interval between six and eight cards per hour carries the operational finding.

The references were the team Dossier’s signed persona items and importance scale, the Operations document’s calm blue head, and the Studio source pane’s distinction between editable JSON and recorded facts. The report maps Studio semantic foreground, surface, spacing and accent tokens to both themes. Blue identifies persona content, teal identifies product evidence, and amber marks an actionable warning. A diamond and a square repeat the first two meanings without colour. Font stacks start with Space Grotesk, Inter and JetBrains Mono for headings, prose and code. System fallback is intentional.

| Criterion (out of 5) | First capture | Final capture | Change observed |
|---|---:|---:|---|
| Content | 4 | 5 | The verdict appears in the initial JSON viewport alongside its rendered text. The range chart and date labels remain visible at phone width. |
| Originality | 4 | 4 | The reader can inspect the named fact behind an authored statement, remove the interpretation, and edit the specification. |
| Design | 3 | 4 | On the phone the switch moved up beside the reporting period, leaving the full line for the title. Chart units and tick marks are easier to scan. |
| Feel | 3 | 4 | The chart’s scale is legible at a glance. The phone uses a native view picker, and the inspector has a return link. |
| Technical execution | 4 | 5 | Every example was exercised at both widths and themes with network access disabled. |

**Capture matrix.** Actual Chromium screenshots use the mocked provenance suffix because the fixtures replay the supplied historical data. Viewport captures are 1440 × 900 and 390 × 844. The [primary report](report.html) links all twelve images, grouped by view. The first four captures were inspected, revised and superseded. The final captures were also inspected in both themes. Long tables continue down the page. Phone source inspection requires a jump to the lower pane.

**Verification.** From the prepared worktree, run `node "$JOB_RESULTS_DIR/verify.cjs"`. The [browser checks](verify.cjs) exercise three view selectors, theme switching, source disclosures, editor changes and reset, per-block rejection, document-level fallback, missing assessments and expiry. They also compare the inspector with the shipped JSON, check local links, assert no horizontal overflow and record browser errors and HTTP requests. The check uses the checkout’s installed Playwright and Chromium; opening the report itself only requires a browser.

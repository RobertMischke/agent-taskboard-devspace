# Research: Visual review of Studio Review

[Open the issue](report.html) · [Generation contract](status.md)

The audience is the owner coming on shift after the night of 26/27 November. The cover gives three findings, their scores and a route to the four decisions. The contents opens all eight reports. Each article puts the observation, the measured figure, the risk assessment and the proposed action in reading order.

## Visual direction and references

The Studio persona-team Dossier supplies the ranked editorial hierarchy and bylines. The operations article-document template supplies the reading measure, evidence captions and print structure. The Studio visual style guide supplies the flat surfaces, neutral hairlines and themed ink. A single solid royal-blue masthead and a sheet for every security fix card distinguish this edition. Each chart has a unit and an explicit count, range or denominator. Motion is unnecessary for this document.

| Role | Light | Dark |
|---|---|---|
| Page and headline | Studio surface white and grey-950 | Mocha base-0 and slate-50 |
| Masthead | Royal blue #2c50d0, white type | Same |
| Figures | Studio strong blue, green and violet | Same semantic tokens with 300-level pigments |
| Figure grounds | 8% chart ink mixed with page surface | Same derivation |
| Type | Space Grotesk display, Inter reading, JetBrains Mono numbers, each followed by local fallbacks | Same |
| Grid | Lead report and two secondary reports, then prose beside a labelled figure | Same structure, plus single-column phone layout |

The named fonts are system stacks as requested. No font files are loaded. Shapes in the cover diagram represent cards. The pipeline graphic plots only the endpoints of the two reported ranges.

## First review

[Desktop light](visual-review/round1-desktop-light.png) · [Desktop dark](visual-review/round1-desktop-dark.png) · [Phone light](visual-review/round1-phone-light.png) · [Phone dark](visual-review/round1-phone-dark.png) · [Capture log](visual-review/round1-capture.json)

| Dimension | Score / 5 | Finding |
|---|---:|---|
| Content | 4 | Cards and scores read clearly. The difference between the reported finding and the proposed release response needed to be visible on the cover. |
| Originality | 4 | The five integrated sheets and nine outstanding sheets gave the cover an identifiable data illustration. |
| Design | 3 | The phone chart key was too small and the pipeline axis did not start at the left edge of the track. |
| Feel | 3 | The phone retained the theme and presenter controls but dropped quick access to contents and decisions. |
| Technical execution | 5 | All four cover captures completed without overflow or browser errors. |

## Changes after inspection

- Added the security desk’s recommended release response to the cover. Kept the actual decision with its alternatives on the last page.
- Added phone shortcuts for contents and owner decisions. Enlarged the chart key and gave the two groups their own full-width figure row.
- Aligned the cover range chart axis to its track. On phones the main article figure now precedes the body, so someone arriving from the contents can see the measurement immediately.
- Increased the dark-theme contrast of the publication icon. Captioned the audit-loss marks as four events with no implied timeline.

## Final evidence

| Surface | 1440 × 900 | 390 × 844 |
|---|---|---|
| Cover | [Light](visual-review/cover-desktop-light.png) · [Dark](visual-review/cover-desktop-dark.png) | [Light](visual-review/cover-phone-light.png) · [Dark](visual-review/cover-phone-dark.png) |
| Pipeline report | [Light](visual-review/report-desktop-light.png) · [Dark](visual-review/report-desktop-dark.png) | [Light](visual-review/report-phone-light.png) · [Dark](visual-review/report-phone-dark.png) |
| Owner agenda | [Light](visual-review/agenda-desktop-light.png) · [Dark](visual-review/agenda-desktop-dark.png) | [Light](visual-review/agenda-phone-light.png) · [Dark](visual-review/agenda-phone-dark.png) |
| Presenter | [Light](visual-review/presenter-desktop-light.png) · [Dark](visual-review/presenter-desktop-dark.png) | [Light](visual-review/presenter-phone-light.png) · [Dark](visual-review/presenter-phone-dark.png) |

| Dimension | Score / 5 | Evidence and remaining limitation |
|---|---:|---|
| Content | 5 | Eight complete articles, comparable importance factors, source notes, and a decision register with backlinks. Missing model receipts and filing times are labelled. |
| Originality | 4 | The fourteen-sheet illustration derives its shape and its two groups from the repair inventory. The other figures use familiar range or count graphics. |
| Design | 4 | Cover, articles and agenda keep the same editorial grid. System fallbacks can change line breaks on another operating system. |
| Feel | 4 | Direct phone shortcuts, whole contents rows, keyboard presentation controls and source jump links. The full issue remains a long vertical read on a phone. |
| Technical execution | 5 | Both viewports and themes passed the offline interaction checks. The cover capture recorded zero errors, failed requests and horizontal overflow. |

A separate file-URL Playwright pass disabled network access, traversed all eight articles and four owner backlinks, recomputed every importance score from the byline article’s factors, opened a source inside its disclosure, toggled the theme and exercised all four slides, arrow keys, Escape and the decision slide’s source link. Browser checks ran in Chromium. The [final cover capture log](visual-review/cover-capture.json) records the viewport and frame samples.

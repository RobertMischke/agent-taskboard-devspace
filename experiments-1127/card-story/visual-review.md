# Research: Visual review of the card story

[Open the prototype](report.html) · [Data and sources](status.md)

## Reading direction

The operator first sees the reviewed outcome, the three unsuccessful rounds and the one remaining release check. A two-line branch diagram shows exactly where the fourth round brought current develop into the delivery. Horizontal position encodes sequence. Crosses identify conflicted cycles and a check marks integration. The sections below expand into run receipts, concern text and file-level evidence. A desktop outline follows the reader; a native section picker serves the narrower screen.

The detail header supplied the card identity and controls, the Timeline supplied the event order and actors, and the Git provenance ladder supplied the distinction between integration and release. The operations research document supplied the problem, solution and source-note structure. The color roles are Studio surface, sidebar, foreground, muted foreground, border, strong brand and strong success. A tint mixes the brand or success pigment with the current surface. Text stacks start with Inter, Space Grotesk and JetBrains Mono, with named system fallbacks. No font file or network request is required. Only the disclosure chevron rotates, in 140 ms, with reduced motion honored.

## Screenshot review

| Dimension (out of 5) | First capture | Delivered | Observation |
| --- | ---: | ---: | --- |
| Content | 4 | 4 | The last round and the release gap are visible before scrolling. The original brief now starts inside the phone viewport. The incomplete review extract limits historical detail. |
| Originality | 4 | 4 | The two-branch drawing explains why three apparent repairs did not change the outcome. |
| Design | 3 | 4 | The first heading wrapped awkwardly and generic font substitution weakened weight contrast. A shorter state sentence, explicit installed fallbacks and larger diagram labels restored hierarchy. |
| Feel | 3 | 4 | A seven-link phone outline pushed the first story section to about 987 px. The native picker preserves direct access to every stage and the first section starts at about 758 px. |
| Technical execution | 4 | 5 | Both themes and widths passed offline interaction and expanded-layout checks. |

All four first captures were inspected before revision. The final four were recaptured and inspected at their native dimensions. The extra integration capture shows the compact state after opening the rounds and files. The screenshot set retains the corrected version.

| View | Light | Dark |
| --- | --- | --- |
| Desktop, 1440 × 900 | [Overview](desktop-light.png) | [Overview](desktop-dark.png) |
| Phone, 390 × 844 | [Overview](phone-light.png) | [Overview](phone-dark.png) |
| Desktop, compact, expanded | [Integration rounds and conflict paths](integration-detail.png) | |

## Verification

Chromium opened the file URL in offline Playwright contexts. The checks switched the theme in both directions, confirmed compact mode reduced stage height, followed the release action and opened its receipt, jumped to integration with the desktop outline or phone picker, and opened the round group with Enter. All disclosures were then opened together. Ten run rows and four incident rounds were present, every internal anchor and icon target resolved, and document width matched the viewport in all four combinations. No page errors, console errors or HTTP requests occurred. This verifies the static artifact; the managed Result tab will receive it after delivery.

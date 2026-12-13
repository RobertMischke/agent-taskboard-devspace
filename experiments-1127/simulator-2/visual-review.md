# Research: Visual review of the delivery flow

An operator can follow a 19-card wave from Ready to Done, see which outlet constrains the day, and change the corresponding rule. The report opens paused at 09:00, when A1 is waiting for a person and C1 is waiting to publish. Day totals cover the full run at every cursor position. [Open the simulator](report.html)

## Direction

Use the Studio operations document as the page frame and the simulator concept's slot pools as reservoirs. The main route reads left to right on desktop and top to bottom on a phone. Band width encodes the crossing rate. Level and count show how many items occupy a stage. Returning work bends back to its receiver. In the inspector, queue IDs, recent timestamps and editable rules explain the stage reading. Playing or scrubbing advances the same recorded simulation frames.

| Design reference | Choice |
|---|---|
| Agent Host Protocol diagram convention in the contribution guide | Keep a stable stage order and use execution teal and control blue. Reserve the red mark for the constraining outlet. |
| Pipeline simulator model dossier | Count first passes, fix rounds, conflict rounds, repair requests and verification separately. |
| Studio Wiki reading surface and operations documents | Use a question-led title and outcome, a side-by-side measurement table and expandable model notes. |

The inline theme block resolves the Studio ground, surface, foreground, muted ink, info blue, teal, purple, alert red, spacing and small action radius from the semantic token sheet. The return-path ink uses the strong purple accent. Tints mix those tokens with the current surface. The product sans stack handles headings and prose. System monospace aligns the readings. Both are available offline.

## Review rounds

| Dimension (out of 5) | Initial | Delivered | Evidence |
|---|---:|---:|---|
| Content | 4 | 5 | The final view identifies the tied bottlenecks and names the affected chain and parked head. The inspector identifies the two cards at Integration. |
| Originality | 4 | 4 | The reservoir and return circuits carry the data across both layouts. |
| Design | 3 | 4 | Stronger bands make the bottleneck visible. Return ports now enter beside the lower desktop labels, and phone text has its own column. |
| Feel | 3 | 4 | Phone playback controls moved ahead of the diagram. Keyboard and pointer tests cover each stage. |
| Technical execution | 3 | 5 | Explicit SVG keyboard activation and a full node hit target fixed issues found during interaction testing. The final capture passed on all four viewport/theme combinations. |

Three problems drove the second pass. Thin active bands made their rates difficult to compare, repair routes crossed stage captions, and phone playback controls required scrolling past the entire flow. The final phone layout retains a vertically scrollable diagram with legible labels. The node inspector provides card-level detail. It includes the latest five matching events through the cursor.

| Evidence | Desktop light | Desktop dark | Phone light | Phone dark |
|---|---|---|---|---|
| Initial | [View](proof/first-desktop-light.png) | [View](proof/first-desktop-dark.png) | [View](proof/first-phone-light.png) | [View](proof/first-phone-dark.png) |
| Final | [View](proof/final-desktop-light.png) | [View](proof/final-desktop-dark.png) | [View](proof/final-phone-light.png) | [View](proof/final-phone-dark.png) |
| Final with integration rules open | [View](proof/final-desktop-light-after.png) | [View](proof/final-desktop-dark-after.png) | [View](proof/final-phone-light-after.png) | [View](proof/final-phone-dark-after.png) |

The capture sizes were 1440 × 900 and 390 × 844 CSS pixels. The final capture had zero console errors, page errors, failed requests or horizontal overflow across both themes. Separate offline-file interaction checks covered the two presets, applying edits in the third column, pre-merge routing, a long-chain workload, exhausted quota, replay, scrubbing, theme switching and keyboard access. [Initial capture log](proof/first-capture.json) · [Final capture log](proof/final-capture.json)

The replay uses an assumed incident fixture. Historical calibration and service-time distributions are documented in the [measurement report](status.md).

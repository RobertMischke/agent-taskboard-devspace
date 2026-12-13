# Research: Decision desk visual review

The owner needs to identify the work at stake, read the operator's reasoning and see the effect of an answer. The desk uses a flat two-pane layout. The queue carries the affected quantity and its unit, the selected card explains the decision, and the member list and receipt carry individual results. On a phone a labelled native selector gives the detail sheet the full width. One outline mark in a delivery group's impact panel represents one affected card.

## Product references

- The Studio **Needs you** control supplies the request vocabulary, class labels and the distinction between a review verdict and readiness for acceptance.
- The **flat admin surface guideline** supplies the shared rows, shallow hierarchy and local detail sheet.
- The **operator decision briefing** supplies the cost-of-delay ordering and the separation of recommendation, evidence and consequence.

The light and dark surfaces use the Studio editor, sidebar, surface, foreground, muted, border and accent roles. Selection and recommendation use a tint derived from the brand accent, and the impact-panel rule mixes the dim foreground with the surface. System stacks name Space Grotesk for headings, Inter for body and JetBrains Mono for identifiers. Local font availability determines the fallback. Short hover changes last 120 ms and reduced-motion mode removes the transition.

## Inspection and corrections

| Dimension, out of 5 | First | Final | Evidence |
|---|---:|---:|---|
| Content | 4 | 4 | The quantity, time estimate and spent review budget stayed visible through the revisions. Case evidence identifies the source of each figure. The phone outline remains a selector. |
| Originality | 4 | 4 | A delivery group carries one visible mark per member. The same group opens into individually named records in the batch preview and receipt. |
| Design | 3 | 4 | The first pass left the notices strip below the desktop fold and compressed the small unit labels. The final queue uses shorter rows, proportional unit labels and a clearly separated notices strip. |
| Feel | 3 | 4 | The phone's first pass pushed evidence and delegation below the initial viewport. Reduced gaps and shorter case copy keep both actions visible. The notes button now has a text label on the phone. |
| Technical execution | 5 | 5 | The four final capture runs recorded zero horizontal overflow, console errors, page errors and failed requests. The separate file-mode interaction test completed with network access disabled. |

The initial page put the case-study disclosure in the footer. The revised header identifies the offline context before the owner encounters an action. I inspected both themes at each size after the revision and inspected the batch preview, batch receipt and standing-rule screens.

| Viewport | First pass | Final desk |
|---|---|---|
| 1440 × 900, light | [First desktop light](visual-review/initial-desktop-light.png) | [Final desktop light](visual-review/desk-desktop-light.png) |
| 1440 × 900, dark | [First desktop dark](visual-review/initial-desktop-dark.png) | [Final desktop dark](visual-review/desk-desktop-dark.png) |
| 390 × 844, light | [First phone light](visual-review/initial-phone-light.png) | [Final phone light](visual-review/desk-phone-light.png) |
| 390 × 844, dark | [First phone dark](visual-review/initial-phone-dark.png) | [Final phone dark](visual-review/desk-phone-dark.png) |

## Interaction checks

- Opened all nine questions at each tested width, checked each single-line heading and single safe-default marker, opened the evidence packet and dismissed it with Escape.
- Inspected six eligible members, cancelled, then confirmed the batch. The count changed from nine open to eight. All six member rows in the answered receipt showed Completed. [Batch preview](visual-review/batch-preview.png) · [Answered receipt](visual-review/batch-receipt.png).
- Selected the third of four escalated specimens. An empty override reason held the form open. A written reason applied to that one card, and the reopened queue showed three still waiting.
- Rejected a zero daily cap. Issued a two-handoff rule and applied it once. The next matching group consumed the remaining allowance. The disabled action showed that the cap was reached. Revoking the rule removed its matching action and preserved the recorded uses. [Active rule after first use](visual-review/rule-active.png).
- Exercised all 25 answer buttons on the final formatted page. Each produced a receipt. Answering once for each of the nine cases reached the empty queue, with zero open and nine answered.
- Expanded the notice strip, switched themes and opened the source-audit link from Research notes. Reloading restored the initial case state. The offline interaction test monitored browser requests and JavaScript errors. It observed no HTTP requests or browser errors during the desk interactions.

The bundled capture tool served the standalone document on loopback for the screenshots. Phone captures use a 390 CSS-pixel viewport at device-pixel ratio 2. The capture JSON files contain the viewport measurements and issue arrays. [First capture measurements](visual-review/initial-capture.json) · [Final capture measurements](visual-review/desk-capture.json).

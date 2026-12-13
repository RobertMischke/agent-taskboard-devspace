# Visual review: Model usage prototype A

## Brief and direction

The owner needs to follow one night’s cost down to its cause and its underlying receipt. The design uses a flat operations report with a fixed desktop outline and an hourly stack that opens the contributing cards. Blue headings, ruled rows, and a small number of chart colors put the emphasis on the records. Inter carries headings and labels. JetBrains Mono carries timestamp and grid figures. The phone uses the same sections and stacks the grids vertically.

At overview level, the report gives spend, token classes, response counts, and coverage. A filtered breakdown names the contributing cards. A card names the runs and their cause, model and level. A run reveals the changing input context, with waiting and status marks, and opens individual receipts with price and provenance. The outline tracks the active section on desktop, and the drill-down breadcrumbs preserve the return path. There is no idle motion.

## References

- The operator’s 28 November model-call analysis supplies the night chronology, vocabulary, and distinction between work, waiting, and repeated status.
- The Studio Access UI pilot supplies the outline, flat sections, and gridded detail rows.
- Studio semantic tokens supply both themes, spacing, and typography. Royal blue is the requested light-theme heading color. The dark theme uses Studio’s readable blue. Waiting uses the Studio warning pigment. Repeated status and output use violet in their respective charts. Cached input uses teal.

## Rounds

| Dimension | First | Final | Evidence and change |
|---|---:|---:|---|
| Content | 4 | 5 | The compact phone outline brings the complete hourly plot into the first viewport. The token strip now offers a token-volume view alongside spend. The run and receipt captures show further evidence at each level. |
| Originality | 4 | 4 | The hourly stack leads directly to a card, a marked conversation trace, and a priced receipt. |
| Design | 3 | 4 | Hourly ticks use round increments, breakdown numbers align, and desktop outline labels fit on one line. The report stays flat in both themes. |
| Feel | 3 | 4 | The phone outline takes two rows and the hourly select provides a full-size touch target. Enter opens a receipt, Escape closes it and returns focus, and run navigation brings its selected totals into view. |
| Technical execution | 4 | 4 | Final browser capture recorded zero errors or overflow at both sizes in both themes. Chromium interaction checks passed with the network disabled. |

First captures · [desktop light](round1/round1-desktop-light.png) · [desktop dark](round1/round1-desktop-dark.png) · [phone light](round1/round1-phone-light.png) · [phone dark](round1/round1-phone-dark.png) · [capture checks](round1/round1-capture.json)

Final captures · [desktop light](overview-desktop-light.png) · [desktop dark](overview-desktop-dark.png) · [phone light](overview-phone-light.png) · [phone dark](overview-phone-dark.png) · [capture checks](overview-capture.json)

Interaction captures · [run context](desktop-light-run.png) · [phone receipt](phone-dark-receipt.png)

The phone receipt scrolls to reveal all provenance fields. Review rounds have aggregate usage, so they cannot open individual receipts. No provider invoice or historical rate data is available.

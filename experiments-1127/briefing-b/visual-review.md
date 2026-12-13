# Research: Visual review of the daily owner briefing

Primary result: [report.html](report.html). Audience: the Studio owner visiting once or twice daily. Job: establish operating state, actual delivery, and decisions with consequences in a single reading surface.

## References read before building

- `frontend/src/app/features/project-detail/components/project-overview-dashboard/`: real Studio typography, operational headings and summary/detail relationship.
- `frontend/src/app/features/project-detail/components/project-deploy-overview/`: distinguish live environments from pending deliveries; preserve explicit unavailable states.
- `frontend/src/app/features/quota/components/workspace-quota/` and quota models: window identity, elapsed share, resets, uncertainty, and forecast semantics.
- `frontend/src/app/features/access/components/access-operator-activity/`: flat evidence rows, attributable actions and secondary audit details.
- `docs/operations/admin-design-guideline/index.html`: flat, full-width operations document grammar, sober copy, theme proof and progressive detail. Its legacy illustrative palette is not copied; the current Studio semantic tokens own colour.

Read the visual-design skill, its chart guidance and rubric, root/frontend instructions, contribution guide, hard design rules and documentation index. No external assets or other comparison result were read.

## Direction and content plan

A flat operational reading page, with delivery and owner decisions on the left and capacity and current risks on the right. The memorable distinction is the explicit separation of accepted, integrated and live, including the 9 h 34 min release gap. Blue is reserved for navigation, disclosures and the quota comparison; warning and danger pigments are used only for unresolved conditions. Completed deploy history stays neutral. The phone stacks the six questions in reading order. A permanent section outline replaces canvas navigation; expanded decision rows reveal evidence and the proposed owner policy. No spatial zoom is needed for this document. Native disclosure, a reversible local disagreement draft and a quota sensitivity control provide depth without a second page or modal.

No animation is needed. Reduced motion is respected. Font stacks are the existing `--font-ui` and `--font-mono`; no repository Inter/JetBrains font assets were present, so installed fallback fonts are used with no font request. Screenshot typography can therefore differ across operating systems.

| Token / role | Light | Dark |
|---|---|---|
| `--studio-bg-surface`, reading ground | `#ffffff` | `#0f0f1a` |
| `--studio-bg-titlebar`, chrome | `#f3f3f3` | `#181825` |
| `--studio-fg-strong`, headings | `#1a1a1a` | `#f8fafc` |
| `--studio-fg`, text | `#333333` | `#e2e8f0` |
| `--studio-fg-dim`, secondary text | `#555555` | `#94a3b8` |
| `--studio-accent-3-strong`, interaction / quota | `#1d4ed8` | `#93c5fd` |
| `--studio-accent-warn-strong`, unresolved concern | `#7b3d08` | `#fcd34d` |
| `--studio-accent-6-strong`, red develop | `#b91c1c` | `#fda4af` |
| Spacing | 4 / 8 / 12 / 16 / 24 / 32 / 48 px | same |
| Card pill radius / height | 7 / 22 px | same |

All values are copied/resolved from `_tokens-semantic.scss` and `_tokens-primitives.scss` into one inline token block. Tint derivations use existing foreground pigments mixed over the existing surface. No new palette roles are introduced. Bar position/length encodes chart data; neutral ticks encode elapsed-window percentage on the same 0–100% scale.

## Round 1

Viewed all four screenshots: [desktop light](round1-desktop-light.png), [desktop dark](round1-desktop-dark.png), [phone light](round1-phone-light.png), [phone dark](round1-phone-dark.png). [Capture report](round1-capture.json): zero console/page errors, failed requests or horizontal overflow. Median frame interval 16.7 ms in all four; one isolated long frame on the dark phone capture.

| Dimension | Score | Evidence and costliest defect |
|---|---:|---|
| Content | 4 | All six questions, concrete IDs/times and uncertainty are visible. The completion metric says “offen”, which can be mistaken for unfinished work rather than missing data. True downstream ranks and individual operator reasons cannot be reconstructed from the supplied narrative. |
| Originality | 4 | The accepted/integrated/live distinction and time-to-release gap reflect this owner's day rather than a generic metric mosaic. |
| Design | 3 | Desktop risk section is anchored to the operator row, producing a large needless gap below the quota panel in both themes. |
| Feel | 4 | Phone uses a single reading flow, section anchors and 44 px controls. The long document needs scrolling; the always-visible outline offers direct jumps. |
| Technical execution | 4 | Both widths/themes pass capture checks. Font fallback is explicit; no integration or saved state is implied. |

Iteration priorities:

1. Replace shared grid row placement with independent primary and secondary column flows. Place risks immediately below capacity, removing the unused desktop gap.
2. Replace the ambiguous completion value with “unbekannt”; preserve all details and the explicit lack of a total.
3. Correct capture-report links to the actual `*-capture.json` filenames. Add explicit initial pressed state to local-draft controls and links to interaction evidence.

## Round 2

Viewed all four updated screenshots: [desktop light](round2-desktop-light.png), [desktop dark](round2-desktop-dark.png), [phone light](round2-phone-light.png), [phone dark](round2-phone-dark.png). [Capture report](round2-capture.json): zero issues; all four median frame intervals 16.7 ms, no frames over 50 ms. The primary and secondary columns now read independently; the content sequence on phone is unchanged.

| Dimension | Round 1 | Final | Evidence |
|---|---:|---:|---|
| Content | 4 | 4 | Missing completion data is explicit in all final screenshots; all concrete day facts remain. Owner decisions and quota projections visibly separate proposed/assumed values from observations. |
| Originality | 4 | 4 | Release lag and the two-stage quota comparison remain the subject-specific organising ideas. |
| Design | 3 | 4 | Desktop risks follow quota immediately in both themes. Same flat separators, chip geometry, token colours and type scale throughout. |
| Feel | 4 | 4 | Single-column phone, direct section links, native disclosures and reversible local drafts. Evidence includes [phone decision detail](phone-detail.png) and [desktop decision detail](desktop-detail.png). |
| Technical execution | 4 | 4 | Clean captures; [verification](verification.json) covers offline file loading, 320/390/768/1440 px with all disclosures open in both themes, keyboard theme selection, scenario switching and draft reset. |

## Delivered and limits

The four `round2-*` files above are the final light/dark desktop/phone evidence. [Phone end-of-report detail](phone-bottom.png) supplements the tall full-page image. The footer also links every supporting artifact, including the platform's [preparation manifest](preparation-manifest.json).

Known limits: the supplied day does not contain enough evidence for actual completion totals, a true visit delta, fully comparable downstream counts, individual reasons or measured quota forecasts. The prototype says so. Local disagreement is intentionally ephemeral and sends nothing. This is one HTML research artifact, not a product implementation. No application build, backend startup, runtime probe, or repository modification was necessary.

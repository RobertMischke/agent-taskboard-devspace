# Research: Visual review of Pipeline world

## Brief and visual direction

An operator changes delivery rules and compares what actually moves under one shared seeded clock. The direction is the Studio's flat operations surface: compact labelled lanes, explicit waiting reasons, selectable card journeys and two worlds whose only experimental difference is the policy. Blue means active work, Studio orange means rework, and a labelled warning tint marks a current human wait. Overview shows card keys, areas, counts and pool occupancy. Inspect mode adds dependency, wait reason and phase age to every card; selection adds the full event history and last conflict risk. The visible lane outline and jump links expose the whole system. Cards move only between places, in 200 ms; reduced motion removes that movement.

References:

- Studio `_tokens-semantic.scss`: both themes, font aliases, compact density, geometry and spacing.
- Pipeline simulator Dossier, `world.html` and `surfaces.html`: one seeded comparison clock, card journeys and explicit experimental provenance.
- Admin Surface Design Guideline: flat comparable rows, neutral operational copy and optional detail.

## Token contract

| Role | Existing token | Light | Dark |
|---|---|---|---|
| Ground | --studio-bg-surface | #ffffff | #0f0f1a |
| Ink | --studio-text-primary | #1a1a1a | #f8fafc |
| Secondary | --studio-text-muted | #555555 | #94a3b8 |
| Working/link | --studio-accent-3-strong | #1d4ed8 | #93c5fd |
| Rework | --studio-accent-strong | #8d5a3d | #ecaf95 |
| Warning | --studio-warn | token alias | token alias |
| Spacing | --studio-spacing-1 through -7 | 4, 8, 12, 16, 24, 32, 48 px | same |
| Type | --font-ui / --font-mono | existing platform fallbacks | same |

No new pigment or font was introduced. Inter has no bundled woff2 in this checkout; the existing Studio system fallback is retained and makes no network request. Tints derive directly from Studio semantic pigments and surfaces, including the rework background. Native meter fill was replaced with the existing informational blue so the browser's default green no longer introduces an unrelated status colour.

## Round 1

[Desktop light](visual/round1--mocked-desktop-light.png), [desktop dark](visual/round1--mocked-desktop-dark.png), [phone light](visual/round1--mocked-phone-light.png), [phone dark](visual/round1--mocked-phone-dark.png).

[Capture report](visual/round1--mocked-capture.json): zero console/page errors, failed requests or horizontal overflow in all four cases. Frame median 16.7 ms, p95 16.8 ms. All four screenshots were opened and inspected.

| Dimension | Score | Evidence and main defect |
|---|---:|---|
| Content | 4 | Desktop comparisons expose counts, capacity and waits; phone preserves all cards. The selected journey starts at the oldest event and conceals its latest cause below the fold. |
| Originality | 4 | Two rule-bound worlds on one clock directly reveal the stalled chain head. |
| Design | 4 | Both themes use Studio tokens. Native meter green and the lighter link pigment need attention. |
| Feel | 3 | Controls scroll out of reach on the long phone board; timeline requires unnecessary scrolling to current truth. |
| Technical execution | 5 | Four clean capture reports, no overflow or runtime errors. |

Changes for round 2:

1. Keep playback transport sticky while the simulation is in view; add A/B/journey/results outline links.
2. Scroll the selected card's event history to the latest event and replace missing-latency unit strings with Pending.
3. Use Studio's stronger blue for links and meter fills. Apply triangular-duration inputs atomically to prevent an invalid partial configuration after validation. Browser interaction testing also caught obsolete streaming cards surviving a preset reset; the renderer now removes absent IDs, with checks for reset cleanup and lane-count reconciliation.

## Round 2

[Desktop light](visual/round2--mocked-desktop-light.png), [desktop dark](visual/round2--mocked-desktop-dark.png), [phone light](visual/round2--mocked-phone-light.png), [phone dark](visual/round2--mocked-phone-dark.png).

[Capture report](visual/round2--mocked-capture.json): all four captures are clean, with zero console/page errors, failed requests or horizontal overflow, median frame time 16.7 ms and p95 no more than 16.8 ms. All four captures and the five interactive captures were opened and inspected. [Browser checks](browser-results.json) provide further technical evidence. Browser captures additionally show the replay after interaction and quota exhaustion. Screenshots represent the local prototype and synthetic data, hence the `--mocked` provenance label. No screenshot claims real product telemetry.

| Dimension | Round 1 | Round 2 | Final evidence |
|---|---:|---:|---|
| Content | 4 | 4 | Named phases, counts, coding/review/test pool occupancy, waiting-card minutes, completion forecasts and exact per-card histories. Inspect adds concrete per-card details. |
| Originality | 4 | 4 | Shared-seed A/B worlds reveal head-of-line blocking and the shifted bottleneck. |
| Design | 4 | 4 | Consistent tokens and stronger link/meter treatment in light and dark. |
| Feel | 3 | 4 | Sticky transport, visible outline, latest event in view, keyboard focus and 44 px phone controls. |
| Technical execution | 5 | 5 | Offline browser checks and clean four-viewport capture; tests also cover live controls, reset, quota and card selection. |

## Delivered evidence

- [Replay desktop light](visual/replay-1440-light--mocked.png) and [dark](visual/replay-1440-dark--mocked.png).
- [Replay phone light](visual/replay-phone-light--mocked.png) and [dark](visual/replay-phone-dark--mocked.png).
- [Quota stress](visual/quota-stress-desktop-light--mocked.png).

Known limits: phone worlds stack and require vertical scrolling; broad two-area overlap is deliberately simplified; native platform font metrics vary by OS. Card details use two semantic levels and selection rather than spatial pan/zoom. There is no product backend in this prototype.

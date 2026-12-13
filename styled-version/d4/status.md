# Research: Studio workbench synthesis

## Design in five sentences

The board opens with four occupied lanes and shows a card key at each stop. Choosing a lane narrows the working set, where compact rows identify each claim and full cards expose the reason, owner, CLI, timeline and files. A single inspector connects review concerns to integration evidence and to cards on either side of a dependency. Every page starts with a purpose and an outline, then places its diagram above the records that explain it. Solid royal blue carries the diagrams, while hairlines, flat pills and a dedicated monospace key keep dense records legible in both themes.
 
## What each direction contributes

| Direction | Choice | Reason |
|---|---|---|
| Calm and dense | Hairline records, one accent, a 60-minute run trace, three evidence densities | A stopped review and a running claim remain distinguishable without adding another dashboard. |
| Editorial and structured | A purpose line, visible page outline and overview before records | The reader can start at the system boundary or jump directly to evidence. |
| Workbench | Labelled rail, selectable flow, inspector and searchable command palette | The same card can be followed from a dependency edge to a decision and back to its claimant. |

## Semantic token mapping

Names in the input columns omit the common Studio prefix where space is limited.

| Role | Prototype | Calm and dense | Editorial and structured | Workbench | Adoption decision |
|---|---|---|---|---|---|
| Color | --studio-brand-royal, --studio-link, --studio-on-brand | --studio-accent / link | --studio-accent / on-accent | --studio-brand-royal / link | Keep the blue field fixed at #2c50d0. Links turn lighter on dark surfaces. |
| Surfaces | --studio-bg-editor, --studio-bg-sidebar, --studio-bg-surface | editor / sidebar / elevated | surface-muted / card-bg | editor / sidebar / card-bg | Separate canvas, navigation and evidence with one hairline. |
| Ink | --studio-fg-strong, --studio-fg-dim, --studio-fg-muted | fg-strong / dim / muted | text-primary / secondary / muted | fg-strong / fg-dim | Use strong ink for titles and dim ink for secondary facts. |
| State | --studio-status-running, --studio-status-success, --studio-lane-human-review | running / success / lane-human-review | running / success / accent-4-strong | running / success / accent-4-strong | Pair state color with a word. The highlighted station carries an explicit legend. |
| Diagram | --studio-chart-ink, --studio-chart-grid, --studio-chart-gate | on-accent / status-warning | on-accent / status-warning | on-brand / status-warning | White ink and translucent white guides on blue. The gate marker borrows the dark-theme warning ink. |
| Type | --font-display, --font-ui, --font-mono | Inter / JetBrains Mono | Space Grotesk / Inter / JetBrains Mono | display / UI / mono stacks | Give the statement a display face and reserve mono for keys, counts and clocks. |
| Density | --studio-spacing-1 through --studio-spacing-7, --studio-line | 4–48 px scale / stroke | 4–48 px scale / stroke | spacing scale / line | Use 8–16 px inside records and 24–32 px between groups. |
| Controls | --studio-radius-pill, --studio-control, --studio-focus-width | radius-pill / row-min-h / ring | radius-pill / button-height / focus-width | pill-radius / toolbar-control / focus-width | 34 px controls expand to 44 px on phones. Focus has a separate outline. |
| Reading order | --studio-type-statement, --studio-inset, --studio-pair | font-size-title / inset-page | type-head / gutter / pair-columns | statement-size / pane-pad | Use a fluid 32–48 px statement and keep the outline beside the reading path. |
| Workbench | --studio-rail-width, --studio-split, --studio-compact-grid | side / detail-grid / col | sidebar-width / record-grid | rail-width / inspector-width / column-count | A labelled rail and adjacent inspector collapse into navigation and a selection dialog on phones. |

## Rollout order

1. Adopt the semantic tokens and keyboard states in Components. Check both themes against the same fixture.
2. Introduce the shared shell, page outlines and command palette. Keep existing destinations reachable.
3. Pilot Flow, Compact and Cards on Board with Card detail. Compare counts, key visibility and dependency links at each zoom.
4. Roll out Needs you, then Operations. Verify the affected cards for each decision and reconcile claims against project quota.
5. Add Releases and Access. Check release membership against verified integration evidence and review the scoped grant view with operators.

## Evidence and assumptions

The eight pages share an illustrative snapshot dated 27 November 2026 at 14:32 UTC. Studio Core has two concurrent-run permits. Both are claimed, although three of five installed host slots are available. A receipt beyond the running revision counts as pending delivery. The first observed revision supplies the release baseline.

No intended font binary was present in the installed frontend packages or the checked npm caches. The prototype names Space Grotesk, Inter and JetBrains Mono before system fallbacks. The normal entry point is [the research report](report.html). [Browse all screenshots](index.html).

# Research: Editorial Studio adoption notes

[Open the primary research report](report.html) · [Open the prototype](prototype/board.html) · [Compare screenshots](index.html)

## Direction

Each page opens with a large Space Grotesk statement, a royal-blue action or rule, and a short linked outline. A lane map leads from the six cards under active supervision to individual records and their evidence. Inter keeps the working lists compact while JetBrains Mono distinguishes identities, revisions and timestamps. Blue and teal distinguish authority from execution in the Operations diagram, with a separate ink for each CLI. Access opens one identity directory at a time and discloses delegated authority and emergency controls below it.

## Deliverables

Open [the board](prototype/board.html) from disk. The [research report](report.html) contains the decision and evidence. The [gallery](index.html) links every page, the full-page screenshots and four interaction captures. The data is an illustrative workspace snapshot at 14:32 UTC on 26 November 2026. A few task keys reference application cases, while people, timings, usage and the example revision are fixtures.

## Implementation boundary

The prototype uses six static HTML entries, one [shared component stylesheet](prototype/studio.css), one [token sheet](prototype/tokens.css) and one [interaction script](prototype/studio.js). Controls, layouts, status tones and focus treatments share those rules across pages. The card record selects a prerendered article using its query parameter. An invitation exists for the life of the Access document. Workspace actions operate on these fixtures.

Fonts came from the offline shared font bundle in `PROJ-025/shared/fonts` on this runner. The Latin variable WOFF2 files for Space Grotesk, Inter and JetBrains Mono ship with their matching [Space Grotesk](prototype/fonts/LICENSE-space-grotesk.txt), [Inter](prototype/fonts/LICENSE-inter.txt) and [JetBrains Mono](prototype/fonts/LICENSE-jetbrains-mono.txt) licences. The prototype uses local URLs, system fallbacks and `font-display: swap`.

## Token mapping

The comparison uses the [semantic aliases](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/styles/_tokens-semantic.scss) and [primitive values](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/styles/_tokens-primitives.scss) at `2944abf91324`. Kept means the same public name and effective design value. Changed means the public name is retained with a new value in at least one theme. New means a prototype addition. Theme-invariant geometry inherits from the base block.

Royal blue replaces the orange action ink at the page head. White replaces the dark foreground on the primary pill. The shell keeps its neutral surfaces and the existing teal, blue, violet, amber, green and red families. CLI ink uses the existing light-theme model-family colours and resolves a readable dark pigment for each family.

| Migration | Public token | Current application, light / dark | Prototype, light / dark |
|---|---|---|---|
| Kept | `--font-ui` | `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif` | `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif` |
| Kept | `--font-mono` | `'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace` | `'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace` |
| New | `--font-display` | New role | `'Space Grotesk', var(--font-ui)` |
| Kept | `--studio-spacing-1` | `4px` | `4px` |
| Kept | `--studio-spacing-2` | `8px` | `8px` |
| Kept | `--studio-spacing-3` | `12px` | `12px` |
| Kept | `--studio-spacing-4` | `16px` | `16px` |
| Kept | `--studio-spacing-5` | `24px` | `24px` |
| Kept | `--studio-spacing-6` | `32px` | `32px` |
| Kept | `--studio-spacing-7` | `48px` | `48px` |
| Kept | `--studio-font-size-sm` | `12px` | `12px` |
| Kept | `--studio-font-size-md` | `13px` | `13px` |
| Kept | `--studio-font-size-lg` | `14px` | `14px` |
| Kept | `--studio-font-size-xl` | `18px` | `18px` |
| Kept | `--studio-font-size-2xl` | `20px` | `20px` |
| Kept | `--studio-lane-header-secondary-size` | `11px` | `11px` |
| New | `--studio-type-body` | New role | `16px` |
| New | `--studio-type-section` | New role | `clamp(24px, 2.4vw, 34px)` |
| New | `--studio-type-head` | New role | `clamp(44px, 4.65vw, 76px)` |
| New | `--studio-type-card` | New role | `clamp(17px, 1.3vw, 20px)` |
| New | `--studio-weight-normal` | New role | `400` |
| New | `--studio-weight-medium` | New role | `500` |
| New | `--studio-weight-bold` | New role | `650` |
| New | `--studio-leading-display` | New role | `1.04` |
| New | `--studio-leading-title` | New role | `1.22` |
| New | `--studio-leading-body` | New role | `1.5` |
| New | `--studio-tracking-display` | New role | `-.058em` |
| New | `--studio-tracking-title` | New role | `-.035em` |
| New | `--studio-tracking-index` | New role | `.085em` |
| Kept | `--studio-action-radius-sm` | `6px` | `6px` |
| Kept | `--studio-card-radius` | `12px` | `12px` |
| New | `--studio-radius-pill` | New role | `999px` |
| New | `--studio-motion-feedback` | New role | `140ms ease-out` |
| New | `--studio-motion-none` | New role | `0s` |
| Changed | `--studio-accent` | `var(--color-orange-500)` | `#2c50d0` |
| Changed | `--studio-on-accent` | `var(--color-grey-950)` | `#fff` |
| New | `--studio-stroke` | New role | `1px` |
| New | `--studio-focus-width` | New role | `2px` |
| New | `--studio-focus-gap` | New role | `3px` |
| New | `--studio-icon` | New role | `18px` |
| New | `--studio-stamp-size` | New role | `44px` |
| New | `--studio-gutter` | New role | `clamp(20px, 3vw, 56px)` |
| New | `--studio-sidebar-width` | New role | `212px` |
| Changed | `--studio-header-nav-h` | `44px` | `60px` |
| New | `--studio-outline-width` | New role | `190px` |
| New | `--studio-diagram-glyph` | New role | `55px` |
| Changed | `--studio-measure-prose` | `74ch` | `68ch` |
| New | `--studio-dialog-width` | New role | `460px` |
| Kept | `--studio-target-coarse-min` | `44px` | `44px` |
| New | `--studio-z-overlay` | New role | `10` |
| New | `--studio-grid-share` | New role | `minmax(0,1fr)` |
| New | `--studio-work-columns` | New role | `repeat(4, var(--studio-grid-share))` |
| New | `--studio-pair-columns` | New role | `repeat(2, var(--studio-grid-share))` |
| New | `--studio-stack-columns` | New role | `var(--studio-grid-share)` |
| New | `--studio-field-columns` | New role | `repeat(auto-fit, minmax(min(100%, 220px), 1fr))` |
| New | `--studio-header-columns` | New role | `minmax(0, 1fr) var(--studio-outline-width)` |
| Kept | `--studio-text-muted` | `var(--studio-fg-dim)` | `var(--studio-fg-dim)` |
| Kept | `--studio-text-primary` | `var(--studio-fg-strong)` | `var(--studio-fg-strong)` |
| Kept | `--studio-text-secondary` | `var(--studio-fg)` | `var(--studio-fg)` |
| Changed | `--studio-card-bg` | `var(--studio-bg-surface)` / `var(--studio-bg-elevated)` | `var(--studio-bg-surface)` |
| Changed | `--studio-card-border` | `var(--studio-border)` / `var(--studio-border-strong)` | `var(--studio-border)` |
| New | `--studio-focus` | New role | `var(--studio-status-running)` |
| Kept | `--studio-status-neutral` | `var(--studio-fg-dim)` | `var(--studio-fg-dim)` |
| New | `--studio-border-control` | New role | `var(--studio-fg-muted)` |
| Changed | `--studio-nav-active-bg` | `color-mix(in srgb, var(--studio-accent) 26%, var(--studio-bg-elevated))` / `color-mix(in srgb, var(--studio-accent) 30%, var(--studio-bg-selected))` | `color-mix(in srgb, var(--studio-focus) 8%, var(--studio-bg-surface))` |
| Kept | `--studio-bg-editor` | `var(--color-grey-50)` / `var(--color-mocha-base-0)` | `#fff` / `#0f0f1a` |
| Changed | `--studio-bg-surface` | `#ffffff` / `var(--color-mocha-base-0)` | `#fff` / `#181825` |
| Kept | `--studio-bg-sidebar` | `var(--color-grey-100)` / `var(--color-mocha-mantle)` | `#f8f8f8` / `#181825` |
| Changed | `--studio-surface-muted` | `color-mix(in srgb, var(--studio-fg-muted) 6%, var(--studio-bg-surface))` / `color-mix(in srgb, var(--studio-fg-dim) 7%, var(--studio-bg-elevated))` | `#f8fafc` / `#1e1e2e` |
| Changed | `--studio-bg-hover` | `var(--alpha-black-05)` / `var(--alpha-white-04)` | `#ececec` / `#313244` |
| Changed | `--studio-border` | `var(--color-grey-400)` / `var(--alpha-white-06)` | `#d4d4d4` / `#45475a` |
| Kept | `--studio-fg-strong` | `var(--color-grey-950)` / `var(--color-slate-50)` | `#1a1a1a` / `#f8fafc` |
| Kept | `--studio-fg` | `var(--color-grey-900)` / `var(--color-slate-200)` | `#333333` / `#e2e8f0` |
| Kept | `--studio-fg-dim` | `var(--color-grey-800)` / `var(--color-slate-400)` | `#555555` / `#94a3b8` |
| Changed | `--studio-fg-muted` | `var(--color-grey-750)` / `var(--color-slate-450)` | `#626262` / `#a6adc8` |
| Kept | `--studio-status-running` | `var(--studio-accent-3-strong)` | `#1d4ed8` / `#93c5fd` |
| Kept | `--studio-status-success` | `var(--studio-success)` | `#15803d` / `#86efac` |
| Kept | `--studio-status-warning` | `var(--studio-warn)` | `#7b3d08` / `#fcd34d` |
| Kept | `--studio-status-danger` | `var(--studio-error)` | `#b91c1c` / `#fda4af` |
| Kept | `--studio-status-info` | `var(--studio-accent-teal)` | `#0f766e` / `#94e2d5` |
| Kept | `--studio-accent-4-strong` | `var(--color-violet-700)` / `var(--color-violet-300)` | `#6d28d9` / `#c4b5fd` |
| Changed | `--model-family-claude` | `#c2410c` / `Host fallback` | `#c2410c` / `#fab387` |
| Changed | `--model-family-codex` | `#0369a1` / `Host fallback` | `#0369a1` / `#89b4fa` |
| Changed | `--model-family-gemini` | `#6d28d9` / `Host fallback` | `#6d28d9` / `#cba6f7` |
| New | `--model-family-copilot` | New role | `#475569` / `#cbd5e1` |
| Kept | `--studio-scrim` | `var(--alpha-black-40)` / `rgba(2, 6, 23, 0.65)` | `rgba(0,0,0,.4)` / `rgba(2,6,23,.65)` |
| Kept | `--elevation-popover` | `var(--shadow-200-light)` / `var(--shadow-200)` | `0 4px 14px rgba(0,0,0,.1)` / `0 2px 6px rgba(0,0,0,.3)` |
| Kept | `--elevation-modal` | `var(--shadow-400-light)` / `var(--shadow-400)` | `0 12px 32px rgba(0,0,0,.16)` / `0 12px 32px rgba(0,0,0,.32)` |
| New | `--studio-shell-columns` | New role | `var(--studio-sidebar-width) var(--studio-grid-share)` |
| New | `--studio-rail-display` | New role | `flex` |
| New | `--studio-mobile-display` | New role | `none` |
| New | `--studio-head-gap` | New role | `var(--studio-spacing-7)` |
| New | `--studio-outline-list` | New role | `grid` |
| New | `--studio-outline-line` | New role | `var(--studio-stroke) solid var(--studio-border)` |
| New | `--studio-work-grid` | New role | `var(--studio-work-columns)` |
| New | `--studio-map-grid` | New role | `var(--studio-work-columns)` |
| New | `--studio-record-grid` | New role | `minmax(0,1.5fr) minmax(0,1fr)` |
| New | `--studio-brand-size` | New role | `22px` |
| New | `--studio-mark-size` | New role | `32px` |
| New | `--studio-dot-size` | New role | `7px` |
| New | `--studio-viewport` | New role | `100dvh` |
| New | `--studio-full` | New role | `100%` |
| New | `--studio-zero` | New role | `0` |
| New | `--studio-outline-pad` | New role | `var(--studio-spacing-4)` |
| New | `--studio-section-space` | New role | `var(--studio-spacing-6)` |
| New | `--studio-track-width` | New role | `3px` |
| New | `--studio-menu-width` | New role | `192px` |
| New | `--studio-sr-size` | New role | `1px` |
| New | `--studio-icon-stroke` | New role | `1.6` |
| New | `--studio-stroke-offset` | New role | `-1px` |
| New | `--studio-button-height` | New role | `36px` |
| New | `--studio-pop-gap` | New role | `6px` |
| New | `--studio-usage-height` | New role | `6px` |
| New | `--studio-hero-measure` | New role | `20ch` |
| New | `--studio-fact-indent` | New role | `88px` |
| New | `--studio-chip-inset` | New role | `3px` |
| New | `--studio-fixed-date` | New role | `inline` |
| New | `--studio-shift-press` | New role | `translateY(1px)` |
| New | `--studio-grid-table` | New role | `table` |
| New | `--studio-grid-row` | New role | `table-row` |
| New | `--studio-grid-cell` | New role | `table-cell` |
| New | `--studio-chip-percent` | New role | `7%` |
| New | `--studio-usage-codex` | New role | `38%` |
| New | `--studio-usage-claude` | New role | `24%` |
| New | `--studio-topology-columns` | New role | `minmax(0, 1.1fr) minmax(0, .62fr) minmax(0, 2fr)` |
| New | `--studio-origin-column` | New role | `1` |
| New | `--studio-actor-column` | New role | `3` |
| New | `--studio-origin-row` | New role | `1` |
| New | `--studio-actor-row` | New role | `1` |
| New | `--studio-wire-display` | New role | `block` |
| New | `--studio-actor-layout` | New role | `auto minmax(0,1fr) auto` |
| New | `--studio-metric-column` | New role | `3` |
| New | `--studio-metric-row` | New role | `1 / 3` |
| New | `--studio-outline-target` | New role | `auto` |
| New | `--studio-station-padding` | New role | `var(--studio-spacing-5) var(--studio-spacing-4)` |
| New | `--studio-node-diagram-size` | New role | `60px` |
| New | `--studio-grid-header` | New role | `table-header-group` |
| New | `--studio-grid-body` | New role | `table-row-group` |
| New | `--studio-grid-other-header` | New role | `table-cell` |
| New | `--studio-cell-label` | New role | `none` |
| New | `--studio-cell-columns` | New role | `minmax(0, 6.5rem) minmax(0, 1fr)` |
| New | `--studio-cell-border` | New role | `var(--studio-stroke) solid var(--studio-border)` |
| New | `--studio-record-border` | New role | `none` |
| New | `--studio-record-padding` | New role | `0` |
| New | `--studio-cell-padding` | New role | `var(--studio-spacing-3) var(--studio-spacing-2)` |
| New | `--studio-end-align` | New role | `end` |
| New | `--studio-tab-inset` | New role | `var(--studio-spacing-4)` |
| Changed | `--studio-tooltip-fg` | `var(--color-grey-900)` / `var(--color-slate-200)` | `var(--studio-bg-surface)` |
| Changed | `--studio-tooltip-bg` | `rgba(255, 255, 255, 0.97)` / `rgba(15, 17, 28, 0.96)` | `var(--studio-fg-strong)` |
| Changed | `--studio-nav-active-fg` | `var(--studio-fg-strong)` | `var(--studio-focus)` |
| Changed | `--studio-count-radius` | `10px` | `var(--studio-radius-pill)` |
| Changed | `--studio-card-pill-radius` | `7px` | `var(--studio-radius-pill)` |
| Removed from card styling | `--shadow-running` | Running card glow | Current running state uses a labelled dot and chip. |
| Removed from the navigation treatment | `--studio-nav-active-bar` | Active-item stripe | A blue selection surface and text carry the active state. |

### Responsive and motion overrides

| Condition | Token | Override |
|---|---|---|
| `(prefers-reduced-motion: reduce)` | `--studio-motion-feedback` | `var(--studio-motion-none)` |
| `(max-width: 1150px)` | `--studio-sidebar-width` | `174px` |
| `(max-width: 1150px)` | `--studio-work-grid` | `var(--studio-pair-columns)` |
| `(max-width: 1150px)` | `--studio-gutter` | `var(--studio-spacing-5)` |
| `(max-width: 1150px)` | `--studio-outline-width` | `160px` |
| `(max-width: 760px)` | `--studio-shell-columns` | `var(--studio-stack-columns)` |
| `(max-width: 760px)` | `--studio-rail-display` | `none` |
| `(max-width: 760px)` | `--studio-mobile-display` | `inline-flex` |
| `(max-width: 760px)` | `--studio-work-grid` | `var(--studio-stack-columns)` |
| `(max-width: 760px)` | `--studio-map-grid` | `var(--studio-pair-columns)` |
| `(max-width: 760px)` | `--studio-record-grid` | `var(--studio-stack-columns)` |
| `(max-width: 760px)` | `--studio-header-columns` | `var(--studio-stack-columns)` |
| `(max-width: 760px)` | `--studio-head-gap` | `var(--studio-spacing-5)` |
| `(max-width: 760px)` | `--studio-outline-list` | `flex` |
| `(max-width: 760px)` | `--studio-outline-line` | `none` |
| `(max-width: 760px)` | `--studio-outline-pad` | `var(--studio-zero)` |
| `(max-width: 760px)` | `--studio-type-head` | `42px` |
| `(max-width: 760px)` | `--studio-gutter` | `18px` |
| `(max-width: 760px)` | `--studio-section-space` | `var(--studio-spacing-5)` |
| `(max-width: 760px)` | `--studio-diagram-glyph` | `40px` |
| `(max-width: 760px)` | `--studio-button-height` | `var(--studio-target-coarse-min)` |
| `(max-width: 760px)` | `--studio-fixed-date` | `none` |
| `(max-width: 760px)` | `--studio-grid-table` | `block` |
| `(max-width: 760px)` | `--studio-grid-row` | `grid` |
| `(max-width: 760px)` | `--studio-grid-cell` | `grid` |
| `(max-width: 760px)` | `--studio-topology-columns` | `var(--studio-spacing-6) minmax(0,1fr)` |
| `(max-width: 760px)` | `--studio-origin-column` | `1 / -1` |
| `(max-width: 760px)` | `--studio-actor-column` | `2` |
| `(max-width: 760px)` | `--studio-actor-row` | `2` |
| `(max-width: 760px)` | `--studio-wire-display` | `none` |
| `(max-width: 760px)` | `--studio-metric-column` | `2` |
| `(max-width: 760px)` | `--studio-metric-row` | `3` |
| `(max-width: 760px)` | `--studio-outline-target` | `var(--studio-target-coarse-min)` |
| `(max-width: 760px)` | `--studio-station-padding` | `var(--studio-spacing-3) var(--studio-spacing-2)` |
| `(max-width: 760px)` | `--studio-node-diagram-size` | `var(--studio-stamp-size)` |
| `(max-width: 760px)` | `--studio-grid-header` | `block` |
| `(max-width: 760px)` | `--studio-grid-body` | `block` |
| `(max-width: 760px)` | `--studio-grid-other-header` | `none` |
| `(max-width: 760px)` | `--studio-cell-label` | `block` |
| `(max-width: 760px)` | `--studio-cell-border` | `none` |
| `(max-width: 760px)` | `--studio-record-border` | `var(--studio-stroke) solid var(--studio-border)` |
| `(max-width: 760px)` | `--studio-record-padding` | `var(--studio-spacing-3) 0` |
| `(max-width: 760px)` | `--studio-cell-padding` | `var(--studio-spacing-1) 0` |
| `(max-width: 760px)` | `--studio-end-align` | `start` |
| `(max-width: 760px)` | `--studio-tab-inset` | `var(--studio-spacing-2)` |
| `(min-width: 761px) and (max-width: 1150px)` | `--studio-sidebar-width` | `190px` |
| `(min-width: 761px) and (max-width: 1150px)` | `--studio-brand-size` | `20px` |
| `(min-width: 761px) and (max-width: 1150px)` | `--studio-metric-column` | `2` |
| `(min-width: 761px) and (max-width: 1150px)` | `--studio-metric-row` | `3` |

## Component adoption map

Repository paths point to the implementation that owns the corresponding production component.

| Component | Prototype contract | Existing implementation | Adoption work |
|---|---|---|---|
| Action buttons & pending state | `.btn, .iconbtn` | [frontend/src/styles/_mixins.scss](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/styles/_mixins.scss)<br>[frontend/src/app/components/async-feedback/pending-button.directive.ts](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/async-feedback/pending-button.directive.ts) | Keep the directive and its pending behaviour. Apply the new radius, hit area and focus treatment in the shared button mixin. |
| Chips, counts & CLI identity | `.chip, .count, .cli` | [frontend/src/app/components/chip/chip.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/chip/chip.component.html)<br>[frontend/src/app/components/count-badge/count-badge.component.ts](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/count-badge/count-badge.component.ts)<br>[frontend/src/app/components/status-indicator/status-indicator.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/status-indicator/status-indicator.component.html)<br>[frontend/src/app/features/studio-shell/studio-shell.utils.ts](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/studio-shell/studio-shell.utils.ts) | Retain the semantic tone and accessible label. Resolve CLI inks through theme tokens. |
| Service identity & task key | `.identity, .cardmeta, .key` | [frontend/src/app/components/identity-chip/identity-display.ts](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/identity-chip/identity-display.ts)<br>[frontend/src/app/components/copyable-task-key/copyable-task-key.component.ts](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/copyable-task-key/copyable-task-key.component.ts)<br>[frontend/src/app/features/board/components/task-card/task-card.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/board/components/task-card/task-card.component.html) | Give the key an intrinsic column. The adjacent identity may shrink, retains its suffix and opens its full name. |
| Grids, sorting & row actions | `.gridwrap, [data-sort]` | [frontend/src/app/components/data-grid/data-grid.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/data-grid/data-grid.component.html)<br>[frontend/src/app/components/overflow-menu/overflow-menu.component.ts](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/overflow-menu/overflow-menu.component.ts) | Keep the column definitions, sort semantics and selection. Reuse each column label when rows stack on a phone. |
| Context menu | `.menu` | [frontend/src/app/components/menu/menu.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/menu/menu.component.html)<br>[frontend/src/app/components/overflow-menu/overflow-menu.component.ts](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/overflow-menu/overflow-menu.component.ts) | Keep one menu model for card and grid actions, including focus return and arrow-key navigation. |
| Dialog | `dialog` | [frontend/src/app/components/dialog/dialog.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/dialog/dialog.component.html)<br>[frontend/src/app/components/app-dialog/confirm-dialog/confirm-dialog.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/app-dialog/confirm-dialog/confirm-dialog.component.html) | Restyle the current dialog host. Retain its focus trap, close requests, return target and sizing tiers. |
| Fields | `.field` | [frontend/src/app/features/access/components/access-grant-form/access-grant-form.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/access/components/access-grant-form/access-grant-form.component.html)<br>[frontend/src/app/features/access/components/access-invite-form/access-invite-form.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/access/components/access-invite-form/access-invite-form.component.html) | Keep existing validation, scope selection and required permissions. Apply one labelled field treatment. |
| Tabs | `.tabs` | [frontend/src/app/components/pane-tabs/pane-tabs.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/pane-tabs/pane-tabs.component.html)<br>[frontend/src/app/components/segmented-control/segmented-control.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/segmented-control/segmented-control.component.html) | Retain active, inactive and keyboard selection. Use pressed buttons for the three cumulative diagram levels. |
| Page outline & section | `.outline, .sectionhead` | [frontend/src/app/components/page-outline/page-outline.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/page-outline/page-outline.component.html)<br>[frontend/src/app/components/page-section/page-section.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/page-section/page-section.component.html) | Use the existing anchors in the title area. Wrap them into a visible list at phone width. |
| Side navigation, header & project switch | `.rail, .navlink, .project, .topbar` | [frontend/src/app/features/studio-shell/studio-shell.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/studio-shell/studio-shell.component.html)<br>[frontend/src/app/features/studio-shell/components/studio-activity-bar/studio-activity-bar.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/studio-shell/components/studio-activity-bar/studio-activity-bar.component.html) | Map the existing project selection and permission-aware destinations onto the rail and mobile dialog. |
| Usage footer | `.railfooter, .pagefoot` | [frontend/src/app/features/shell/components/status-bar/status-bar.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/shell/components/status-bar/status-bar.html)<br>[frontend/src/app/features/shell/components/status-bar-usage-host/status-bar-usage-host.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/shell/components/status-bar-usage-host/status-bar-usage-host.html) | Bind percentages to the existing quota window. Display the same readings in the mobile footer. |
| Empty state | `.empty` | [frontend/src/app/components/empty-state/empty-state.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/empty-state/empty-state.component.html) | Retain the message and next action. Reuse the empty-project treatment in the directory and Components. |
| Toast | `.toast` | [frontend/src/app/components/notification/notification.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/notification/notification.component.html)<br>[frontend/src/app/components/app-dialog/notification-stack/notification-stack.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/app-dialog/notification-stack/notification-stack.component.html) | Bind to the existing notification service and Undo contract where a mutation is reversible. |
| Tooltip | `.tooltipbox, .tip` | [frontend/src/app/components/tooltip/app-tooltip.directive.ts](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/tooltip/app-tooltip.directive.ts) | Keep the existing overlay placement and trigger semantics. Provide a persistent full-name record for touch. |
| Lane & card | `.lane, .taskcard` | [frontend/src/app/features/board/components/task-column/task-column.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/board/components/task-column/task-column.html)<br>[frontend/src/app/features/board/components/task-card/task-card.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/board/components/task-card/task-card.component.html)<br>[frontend/src/app/models/lane-presentation.ts](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/models/lane-presentation.ts) | Keep the lane catalogue, grouping, eligibility reasons and status logic. Only the layout selects the four working lanes. |
| Verdict, integration & timeline | `.panel, .facts, .timeline` | [frontend/src/app/features/task-detail/components/human-review-decision-panel/human-review-decision-panel.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/task-detail/components/human-review-decision-panel/human-review-decision-panel.component.html)<br>[frontend/src/app/components/integration-status-badge/integration-status-badge.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/components/integration-status-badge/integration-status-badge.component.html)<br>[frontend/src/app/features/task-detail/components/protocol-pane/run-timeline/run-timeline.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/task-detail/components/protocol-pane/run-timeline/run-timeline.component.html) | Render the real review head and integration projection independently. Reuse the existing event order. |
| Structure diagram & inspector | `.topology, .node, .diagram` | [frontend/src/app/features/structure/structure-view/structure-view.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/structure/structure-view/structure-view.component.html)<br>[frontend/src/app/features/project-detail/components/project-operations/project-operations.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/project-detail/components/project-operations/project-operations.html) | Reuse the structure projection and environment samples. Selection must bind to a stable node ID across refreshes. |
| Attention record | `.trace` | [frontend/src/app/features/studio-shell/components/attention-control/attention-control.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/studio-shell/components/attention-control/attention-control.html) | Group by the existing attention reason and preserve the row-to-card deep link. |
| Access directory & disclosures | `.tabs, .disclosure, .gridwrap` | [frontend/src/app/features/access/components/access-area/access-area.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/access/components/access-area/access-area.component.html)<br>[frontend/src/app/features/access/components/access-people/access-people.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/access/components/access-people/access-people.component.html)<br>[frontend/src/app/features/access/components/access-service-accounts/access-service-accounts.component.html](https://github.com/agent-orc/agent-studio/blob/2944abf9132458009b9156d3cc2e79fb656f2dbd/frontend/src/app/features/access/components/access-service-accounts/access-service-accounts.component.html) | Show one principal kind at a time. Keep delegated controls and emergency routes discoverable under named disclosures. |

## Adoption cost

| Cost | Work | Reason |
|---|---|---|
| Low | Font declarations, semantic aliases, focus, heading scale, pill geometry and count badges | Existing templates already read shared aliases and action classes. Scope the initial alias overrides to a migrated route. |
| Low | Protect the key column and reveal the full identity | The card already exposes both identity and task key. The fix changes intrinsic sizing and disclosure. |
| Moderate | Responsive grids, outline placement, review facts and lane grouping | Phone records need accessible column names. Filtering and windowed collections must preserve visible counts and task deep links. |
| High | Access reorganisation | Binding inheritance, approval expiry, elevated sessions, second-factor checks and emergency actions have different visibility and permission rules. Exercise each role and empty/error state against real APIs. |
| High | Runtime topology, project switch and shell adoption | The diagram needs correlated execution and review records. The shell coordinates permissions, shortcuts, project persistence, quotas and focus across destinations. |

## Rollout order

1. **Components.** Introduce scoped aliases, font assets and the interaction gallery. Verify the two theme matrices before migrating a product route.
2. **Board.** Fix the non-shrinking key first. Move lane heads and the working-set cards onto the shared metrics while retaining real sorting and pickup behaviour.
3. **Card detail.** Pair the verdict with its reviewed revision and integration state. Keep the timeline and raw identity reachable from the same outline.
4. **Needs you.** Reuse the card record and reason labels. Preserve acceptance eligibility, pending checks and navigation to the correct task.
5. **Access.** Pilot the identity directory with People and service accounts. Bring over groups, tokens, runners and scope bindings, then test all permission-gated controls.
6. **Operations.** Bind the diagram to real node and revision IDs. Verify that selection survives a refresh and that stale or missing telemetry is visible.
7. **Shell.** Enable the shared rail, header, project switch and usage footer across the migrated pages after cross-project and mobile checks pass.

## Measured contrast

The browser resolved theme colours and chip tints into sRGB pixels. Ratios use relative luminance. The text threshold was 4.5:1, the focus and control-boundary threshold 3:1.

| Pair | Light foreground on background | Light ratio | Dark foreground on background | Dark ratio |
|---|---|---:|---|---:|
| Statement / editor | `#1a1a1a on #ffffff` | 17.40:1 | `#f8fafc on #0f0f1a` | 18.19:1 |
| Body / editor | `#333333 on #ffffff` | 12.63:1 | `#e2e8f0 on #0f0f1a` | 15.44:1 |
| Muted / surface | `#555555 on #ffffff` | 7.46:1 | `#94a3b8 on #181825` | 6.85:1 |
| Muted / sidebar | `#555555 on #f8f8f8` | 7.02:1 | `#94a3b8 on #181825` | 6.85:1 |
| Action / royal | `#ffffff on #2c50d0` | 6.63:1 | `#ffffff on #2c50d0` | 6.63:1 |
| Active link / selection | `#1d4ed8 on #edf1fc` | 5.93:1 | `#93c5fd on #222636` | 8.33:1 |
| Tooltip / tooltip surface | `#ffffff on #1a1a1a` | 17.40:1 | `#181825 on #f8fafc` | 16.78:1 |
| Focus ring / surface | `#1d4ed8 on #ffffff` | 6.70:1 | `#93c5fd on #181825` | 9.74:1 |
| Input border / surface | `#626262 on #ffffff` | 6.10:1 | `#a6adc8 on #181825` | 7.89:1 |
| Running / chip tint | `#1d4ed8 on #eff3fc` | 6.03:1 | `#93c5fd on #212434` | 8.52:1 |
| Waiting / chip tint | `#7b3d08 on #f6f1ee` | 7.45:1 | `#fcd34d on #282528` | 10.51:1 |
| Parked / chip tint | `#7b3d08 on #f6f1ee` | 7.45:1 | `#fcd34d on #282528` | 10.51:1 |
| Escalated / chip tint | `#b91c1c on #faefef` | 5.75:1 | `#fda4af on #28222f` | 8.17:1 |
| Pass / chip tint | `#15803d on #eff6f1` | 4.57:1 | `#86efac on #20272e` | 10.75:1 |
| Info / chip tint | `#0f766e on #eef5f5` | 4.96:1 | `#94e2d5 on #212631` | 10.17:1 |
| Archived / chip tint | `#555555 on #f3f3f3` | 6.72:1 | `#94a3b8 on #21222f` | 6.14:1 |
| Claude / card surface | `#c2410c on #ffffff` | 5.18:1 | `#fab387 on #181825` | 9.92:1 |
| Codex / card surface | `#0369a1 on #ffffff` | 5.93:1 | `#89b4fa on #181825` | 8.34:1 |
| Gemini / card surface | `#6d28d9 on #ffffff` | 7.10:1 | `#cba6f7 on #181825` | 8.64:1 |
| Copilot / card surface | `#475569 on #ffffff` | 7.58:1 | `#cbd5e1 on #181825` | 11.82:1 |

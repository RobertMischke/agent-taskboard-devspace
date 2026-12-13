# Research: Calm and dense Studio

## Direction

The task key occupies a fixed column while the owner chip gives up width. Hairlines and aligned figures carry the reading rhythm through lanes, tables and run history. Royal blue identifies the primary action, with state and CLI colours reserved for the work itself. Wider cards expose project facts, and the Detail control opens the evidence behind them. Access keeps one directory in view and follows a selected identity into its role bindings.

[Open the primary report](report.html) · [Open the board](prototype/board.html) · [Screenshot gallery](index.html)

## Adoption sequence

The prototype is a local read model. The product retains the API, permission gates, notifications, run selection and lane authority. Geometry, text styles, focus treatment and table chrome are cheap to share. The expensive changes join data across runs or change the global shell.

| Order | Surface | Relative cost | Migration checkpoint |
|---|---|---|---|
| 1 | Components | Low | Publish type, focus, colour and spacing aliases first. Exercise pending, invalid and disabled controls across both themes. |
| 2 | Access | Medium | Start with People, then Groups and Service accounts. Keep grant calculation, owner-only sections and write permissions in the current services. |
| 3 | Needs you | Low to medium | Use the shared row and action components on the queue. Reconcile counts against readiness and permission filters. |
| 4 | Task board | High | Introduce the fixed key and shrinkable owner first. Follow with content tiers and lane projection. Verify every lane and the narrowest occupied card. |
| 5 | Card detail | High | Move one protocol section at a time. Key review material and integration evidence by run, especially across reissue and acceptance. |
| 6 | Operations | High | Reconcile candidate, tested and deployed heads with observation time before rendering edges. Verify environments with telemetry disabled. |
| 7 | Shell and usage footer | Medium to high | Promote proven controls across every destination. Exercise project changes, quota alarms, narrow headers and keyboard entry with real shell permissions. |

## Component replacement map

The paths identify the production adapters to reskin or compose. The function and class names identify the single implementation in the prototype.

| Component | Prototype owner | Existing application files | Adoption work |
|---|---|---|---|
| Shell and project switch | `layout, navItem` | `frontend/src/app/features/studio-shell/studio-shell.component.html`<br>`frontend/src/app/features/studio-shell/components/explorer-workspace-tree/explorer-workspace-tree.component.html` | Keep registry selection and permission-aware destinations. The static project switch carries the chosen scope through each link. |
| Usage footer | `layout, cli` | `frontend/src/app/features/usage-cockpit/components/usage-cockpit-header/usage-cockpit-header.html`<br>`frontend/src/app/features/usage-cockpit/components/usage-cli-chip/usage-cli-chip.html` | Reuse quota-window and slot projections. Preserve stale, unavailable and alarm states during migration. |
| Page head and outline | `heading, outline` | `frontend/src/app/components/page-outline/page-outline.component.html`<br>`frontend/src/app/components/tree-row/tree-row.component.ts`<br>`frontend/src/app/components/section-header/section-header.component.html` | Share selection, counts and focus. Reuse the mobile navigation trigger. |
| Lane and task card | `card, laneEntries` | `frontend/src/app/features/board/components/task-column/task-column.html`<br>`frontend/src/app/features/board/components/task-card/task-card.component.html`<br>`frontend/src/app/components/copyable-task-key/copyable-task-key.component.html` | Keep the copyable key and existing lane ordering. Feed capacity and verdict data from the current card projection. |
| Run detail and timeline | `detail, facts` | `frontend/src/app/features/task-detail/components/detail-header/detail-header.component.html`<br>`frontend/src/app/features/task-timeline/components/task-timeline-pane/task-timeline-pane.component.html`<br>`frontend/src/app/features/task-detail/components/human-review-decision-panel/human-review-decision-panel.component.html`<br>`frontend/src/app/features/task-detail/components/git-pane/git-pane/git-pane.component.html` | Use the selected archived run for evidence, verdict and reviewed head. Keep live integration eligibility separately authoritative. |
| Operations diagram | `mapView, facts` | `frontend/src/app/features/project-detail/components/project-operations/project-operations.html`<br>`frontend/src/app/features/project-detail/components/operations-trend/operations-trend.html` | Compose existing deployment and telemetry facts into selectable release nodes. Keep source timestamps and missing observations explicit. |
| Needs you queue | `attention, status` | `frontend/src/app/features/studio-shell/components/attention-control/attention-control.html` | Share the current attention projection with the shell count. Preserve readiness and escalation reasons. |
| Buttons | `btn, iconbtn` | `frontend/src/app/components/async-feedback/pending-button.directive.ts`<br>`frontend/src/app/features/access/components/access-area/access-area.component.html` | Retain the pending directive and its busy announcement. Replace local button geometry. |
| Chips and identity | `status, cli, card owner` | `frontend/src/app/components/chip/chip.component.html`<br>`frontend/src/app/components/status-indicator/status-indicator.component.ts`<br>`frontend/src/app/components/identity-chip/identity-chip.component.html` | Map each tone to a word. Give the identifier, owner prefix and meaningful suffix separate sizing contracts. |
| Sortable grid and row actions | `grid` | `frontend/src/app/components/data-grid/data-grid.component.html`<br>`frontend/src/app/components/overflow-menu/overflow-menu.component.html`<br>`frontend/src/app/features/access/components/access-people/access-people.component.html` | Use one column model for sorting, optional fields and a stable action column. Row inspection carries fields hidden on phones. |
| Context menu | `menu` | `frontend/src/app/components/menu/menu.component.html`<br>`frontend/src/app/features/board/components/task-card/task-card.component.ts` | One text-only menu for right-click, Shift+F10, project choices and table actions. |
| Dialog | `dialog` | `frontend/src/app/components/dialog/dialog.component.html`<br>`frontend/src/app/components/app-dialog/confirm-dialog/confirm-dialog.component.html` | Keep native focus containment, Escape and trigger restoration. |
| Form fields | `field, invite` | `frontend/src/app/features/access/components/access-invite-form/access-invite-form.component.html`<br>`frontend/src/app/features/access/components/access-grant-form/access-grant-form.component.html` | Share labels, invalid state and help text. Keep bindable role and scope policy in the Access service. |
| Tabs | `tabs` | `frontend/src/app/components/pane-tabs/pane-tabs.component.html` | Add shared selected and roving keyboard states to the existing pane primitive. |
| Empty state | `empty` | `frontend/src/app/components/empty-state/empty-state.component.html`<br>`frontend/src/app/features/studio-shell/components/studio-empty-state/studio-empty-state.component.html` | Distinguish a search miss, a clear lane and an unconfigured environment. |
| Toast | `toastMarkup, notify` | `frontend/src/app/components/app-dialog/notification-stack/notification-stack.component.html` | Keep application timing and rollback semantics. The prototype confirms local invitations. |
| Tooltip | `withtip, tip` | `frontend/src/app/components/tooltip/app-tooltip.directive.ts` | Use hover and keyboard focus to expose the same description. |
| Access directory | `access, accessTable` | `frontend/src/app/features/access/components/access-area/access-area.component.html`<br>`frontend/src/app/features/access/components/access-service-accounts/access-service-accounts.component.html`<br>`frontend/src/app/features/access/components/access-bindings/access-bindings.component.html` | Keep one comparable directory on screen. The authority tab groups bindings, elevated sessions and approval requests. |

## Token ledger

The baseline is the global semantic sheet and its primitive values at revision `5c0f2b6b8a`. Values are ordered light / dark. A single value applies to both themes. **Kept** means the declared name and resolved value match both themes. **Changed** retains a declared name with a different value in at least one theme. **New** introduces an exported definition, including names previously consumed through fallbacks. Component-specific helpers below the semantic roles describe the dimensions of this prototype. Responsive substitutions are in [tokens.css](prototype/tokens.css).

| Token | Mapping | Current application | Prototype |
|---|---|---|---|
| `--studio-bg-surface` | Changed | `#ffffff` / `#0f0f1a` | `#ffffff` / `#1e1e2e` |
| `--studio-bg-sidebar` | Kept | `#f8f8f8` / `#181825` | `#f8f8f8` / `#181825` |
| `--studio-bg-editor` | Changed | `#ffffff` / `#0f0f1a` | `#ffffff` / `#181825` |
| `--studio-bg-elevated` | Changed | `#ececec` / `#1e1e2e` | `#ffffff` / `#252537` |
| `--studio-bg-hover` | Changed | `rgba(0, 0, 0, 0.05)` / `rgba(255, 255, 255, 0.04)` | `#f3f3f3` / `#313244` |
| `--studio-bg-selected` | Changed | `rgba(217, 119, 87, 0.15)` / `#252537` | `#ececec` / `#45475a` |
| `--studio-fg-strong` | Kept | `#1a1a1a` / `#f8fafc` | `#1a1a1a` / `#f8fafc` |
| `--studio-fg` | Changed | `#333333` / `#e2e8f0` | `#333333` / `#cdd6f4` |
| `--studio-fg-dim` | Changed | `#555555` / `#94a3b8` | `#555555` / `#bac2de` |
| `--studio-fg-muted` | Changed | `#626262` / `#8b9bb0` | `#626262` / `#a6adc8` |
| `--studio-border-muted` | Changed | `color-mix(in srgb, var(--studio-fg-muted) 22%, transparent)` / `color-mix(in srgb, var(--studio-fg-dim) 18%, transparent)` | `#e1e1e1` / `#45475a` |
| `--studio-border-strong` | Changed | `#b4b4b4` / `rgba(255, 255, 255, 0.10)` | `#888888` / `#7f849c` |
| `--studio-accent` | Changed | `#d97757` | `#2c50d0` |
| `--studio-on-accent` | Changed | `#1a1a1a` | `#ffffff` |
| `--studio-link` | New | Undeclared | `var(--studio-accent)` / `#a9bcff` |
| `--studio-focus-ring` | New | Undeclared | `var(--studio-link)` |
| `--studio-nav-active-bg` | Changed | `color-mix(in srgb, var(--studio-accent) 26%, var(--studio-bg-elevated))` / `color-mix(in srgb, var(--studio-accent) 30%, var(--studio-bg-selected))` | `#e9eefc` / `#282e49` |
| `--studio-nav-active-fg` | Changed | `#1a1a1a` / `#f8fafc` | `var(--studio-link)` |
| `--studio-status-running` | Changed | `#1d4ed8` / `#93c5fd` | `var(--studio-link)` |
| `--studio-status-success` | Changed | `#15803d` / `#86efac` | `#166534` / `#a6e3a1` |
| `--studio-status-warning` | Changed | `#7b3d08` / `#fcd34d` | `#965009` / `#f9e2af` |
| `--studio-status-danger` | Changed | `#b91c1c` / `#fda4af` | `#b91c1c` / `#f38ba8` |
| `--studio-status-neutral` | Changed | `#555555` / `#94a3b8` | `var(--studio-fg-muted)` |
| `--studio-status-info` | Kept | `#0f766e` / `#94e2d5` | `#0f766e` / `#94e2d5` |
| `--lane-human-review` | Changed | `#6d28d9` / `#c586c0` | `#6d28d9` / `#cba6f7` |
| `--model-family-codex` | Changed | `#0369a1` / Undeclared | `#0369a1` / `#89b4fa` |
| `--model-family-claude` | Changed | `#c2410c` / Undeclared | `#c2410c` / `#fab387` |
| `--model-family-gemini` | Changed | `#6d28d9` / Undeclared | `#6d28d9` / `#cba6f7` |
| `--studio-model-copilot` | New | Undeclared | `#0f766e` / `#94e2d5` |
| `--studio-scrim` | Changed | `rgba(0, 0, 0, 0.40)` / `rgba(2, 6, 23, 0.65)` | `rgba(15, 15, 26, 0.38)` / `rgba(0, 0, 0, 0.65)` |
| `--elevation-popover` | Changed | `0 4px 14px rgba(0, 0, 0, 0.10)` / `0 2px 6px rgba(0, 0, 0, 0.30)` | `0 8px 28px rgba(15, 15, 26, 0.13)` / `0 8px 28px rgba(0, 0, 0, 0.4)` |
| `--font-ui` | Kept | `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif` | `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif` |
| `--font-mono` | Kept | `'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace` | `"JetBrains Mono", "SF Mono", Menlo, Consolas, monospace` |
| `--studio-font-size-xs` | New | Undeclared | `11px` |
| `--studio-font-size-sm` | Kept | `12px` | `12px` |
| `--studio-font-size-md` | Kept | `13px` | `13px` |
| `--studio-font-size-lg` | Kept | `14px` | `14px` |
| `--studio-font-size-lead` | New | Undeclared | `16px` |
| `--studio-font-size-xl` | Kept | `18px` | `18px` |
| `--studio-font-size-2xl` | Kept | `20px` | `20px` |
| `--studio-font-size-title` | New | Undeclared | `44px` |
| `--studio-weight-body` | New | Undeclared | `400` |
| `--studio-weight-medium` | New | Undeclared | `550` |
| `--studio-weight-heading` | New | Undeclared | `650` |
| `--studio-leading` | New | Undeclared | `1.48` |
| `--studio-leading-tight` | New | Undeclared | `1.25` |
| `--studio-leading-title` | New | Undeclared | `1.08` |
| `--studio-track-title` | New | Undeclared | `-0.055em` |
| `--studio-track-heading` | New | Undeclared | `-0.027em` |
| `--studio-track-meta` | New | Undeclared | `0.055em` |
| `--studio-spacing-1` | Kept | `4px` | `4px` |
| `--studio-spacing-2` | Kept | `8px` | `8px` |
| `--studio-spacing-3` | Kept | `12px` | `12px` |
| `--studio-spacing-4` | Kept | `16px` | `16px` |
| `--studio-spacing-5` | Kept | `24px` | `24px` |
| `--studio-spacing-6` | Kept | `32px` | `32px` |
| `--studio-spacing-7` | Kept | `48px` | `48px` |
| `--studio-inset-page` | New | Undeclared | `var(--studio-spacing-6)` |
| `--studio-inset-head` | New | Undeclared | `var(--studio-spacing-6)` |
| `--studio-row-pad-block-default` | Kept | `6px` | `6px` |
| `--studio-row-min-h-interactive-default` | Kept | `36px` | `36px` |
| `--studio-row-min-h-interactive-compact` | Kept | `32px` | `32px` |
| `--studio-stroke` | New | Undeclared | `1px` |
| `--studio-ring` | New | Undeclared | `2px` |
| `--studio-radius-sm` | New | Undeclared | `4px` |
| `--studio-radius-md` | New | Undeclared | `8px` |
| `--studio-radius-pill` | New | Undeclared | `999px` |
| `--studio-motion-fast` | New | Undeclared | `120ms` |
| `--studio-motion-ease` | New | Undeclared | `ease-out` |
| `--studio-icon` | New | Undeclared | `16px` |
| `--studio-icon-lg` | New | Undeclared | `20px` |
| `--studio-mark` | New | Undeclared | `27px` |
| `--studio-dot` | New | Undeclared | `7px` |
| `--studio-side` | New | Undeclared | `192px` |
| `--studio-header` | New | Undeclared | `54px` |
| `--studio-footer` | New | Undeclared | `33px` |
| `--studio-lanes` | New | Undeclared | `4` |
| `--studio-catalog-cols` | New | Undeclared | `2` |
| `--studio-mobile-display` | New | Undeclared | `none` |
| `--studio-wide-display` | New | Undeclared | `flex` |
| `--studio-side-display` | New | Undeclared | `flex` |
| `--studio-grid-template` | New | Undeclared | `var(--studio-side) minmax(0, 1fr)` |
| `--studio-table-display` | New | Undeclared | `table-cell` |
| `--studio-detail-grid` | New | Undeclared | `minmax(0, 1.7fr) minmax(0, 1fr)` |
| `--studio-activity-label` | New | Undeclared | `124px` |
| `--studio-plot-h` | New | Undeclared | `13px` |
| `--studio-menu-width` | New | Undeclared | `210px` |
| `--studio-dialog-width` | New | Undeclared | `460px` |
| `--studio-page-min` | New | Undeclared | `100dvh` |
| `--studio-above` | New | Undeclared | `5` |
| `--studio-front` | New | Undeclared | `10` |
| `--studio-col` | New | Undeclared | `minmax(0, 1fr)` |
| `--studio-measure` | New | Undeclared | `68ch` |
| `--studio-plot-line` | New | Undeclared | `1.8` |
| `--studio-control-line` | New | Undeclared | `1.65` |
| `--studio-state-wash` | New | Undeclared | `8%` |
| `--studio-toolbar-gap` | New | Undeclared | `var(--studio-spacing-3)` |
| `--studio-action-height-sm` | Kept | `28px` | `28px` |
| `--studio-bright-hover` | New | Undeclared | `0.92` |
| `--studio-activity-bar` | New | Undeclared | `7px` |
| `--studio-activity-radius` | New | Undeclared | `2px` |
| `--studio-protocol-line` | New | Undeclared | `58px` |
| `--studio-clock-w` | New | Undeclared | `43px` |
| `--studio-action-col` | New | Undeclared | `44px` |
| `--studio-search-w` | New | Undeclared | `132px` |
| `--studio-menu-max` | New | Undeclared | `75dvh` |
| `--studio-stage-min` | New | Undeclared | `66px` |
| `--studio-minimap-width` | New | Undeclared | `54px` |
| `--studio-tooltip-bg` | Changed | `rgba(255, 255, 255, 0.97)` / `rgba(15, 17, 28, 0.96)` | `var(--studio-fg-strong)` |
| `--studio-tooltip-fg` | Changed | `#333333` / `#e2e8f0` | `var(--studio-bg-surface)` |
| `--studio-leading-card` | New | Undeclared | `1.38` |
| `--studio-diagram-h` | New | Undeclared | `224px` |
| `--studio-diagram-node-w` | New | Undeclared | `24%` |
| `--studio-diagram-node-h` | New | Undeclared | `66px` |
| `--studio-diagram-pad` | New | Undeclared | `12px` |
| `--studio-port-a` | New | Undeclared | `16.5%` |
| `--studio-port-b` | New | Undeclared | `50%` |
| `--studio-port-c` | New | Undeclared | `83.5%` |
| `--studio-port-top` | New | Undeclared | `24%` |
| `--studio-port-bottom` | New | Undeclared | `76%` |
| `--studio-dash` | New | Undeclared | `5 4` |
| `--studio-half` | New | Undeclared | `50%` |
| `--studio-sr-clip` | New | Undeclared | `inset(50%)` |
| `--studio-grid-pattern` | New | Undeclared | Embedded neutral dot tile |
| `--studio-activity-grid` | New | Undeclared | `minmax(0, 1fr) 174px` |
| `--studio-read-border` | New | Undeclared | `1px` |
| `--studio-read-top` | New | Undeclared | `0px` |
| `--studio-read-gap` | New | Undeclared | `var(--studio-spacing-5)` |
| `--studio-read-columns` | New | Undeclared | `minmax(0, 1fr)` |
| `--studio-run-clock` | New | Undeclared | `32px` |
| `--studio-minimap-cols` | New | Undeclared | `12` |
| `--studio-detail-lanes` | New | Undeclared | `2` |
| `--studio-node-source-x` | New | Undeclared | `var(--studio-port-a)` |
| `--studio-node-source-y` | New | Undeclared | `var(--studio-half)` |
| `--studio-node-int-x` | New | Undeclared | `var(--studio-port-b)` |
| `--studio-node-int-y` | New | Undeclared | `var(--studio-half)` |
| `--studio-node-dev-x` | New | Undeclared | `var(--studio-port-c)` |
| `--studio-node-dev-y` | New | Undeclared | `var(--studio-port-top)` |
| `--studio-node-stable-x` | New | Undeclared | `var(--studio-port-c)` |
| `--studio-node-stable-y` | New | Undeclared | `var(--studio-port-bottom)` |
| `--studio-legend-pos` | New | Undeclared | `33%` |
| `--studio-read-divider` | New | Undeclared | `var(--studio-border-muted)` |
| `--studio-title-actions` | New | Undeclared | `row` |
| `--studio-head-align` | New | Undeclared | `end` |
| `--studio-action-radius-sm` | Changed | `6px` | `var(--studio-radius-pill)` |
| `--studio-modal-padding` | Kept | `24px` | `var(--studio-spacing-5)` |
| `--studio-activity-meta` | New | Undeclared | `inline` |
| `--studio-activity-state` | New | Undeclared | `inline-flex` |
| `--studio-node-title` | New | Undeclared | `var(--studio-font-size-md)` |
| `--studio-node-glyph` | New | Undeclared | `var(--studio-icon)` |
| `--studio-avatar-display` | New | Undeclared | `inline-grid` |
| `--studio-project-margin` | New | Undeclared | `0` |
| `--studio-top-end-margin` | New | Undeclared | `auto` |
| `--studio-owner-room` | New | Undeclared | `none` |
| `--studio-head-w` | New | Undeclared | `auto` |
| `--studio-axis-label-display` | New | Undeclared | `block` |
| `--studio-nav-active-bar` | Removed from prototype consumption | Accent side bar | Selected band, foreground and current-page semantics |
| `--elevation-card` | Removed from prototype consumption | Resting card elevation | Hairline edge on the task surface |

The 4/8/12/16/24/32/48 px scale, existing UI type ramp and 32/36 px interactive row heights carry forward. The royal-blue action and its white text form a pair. In dark mode links and focus use a lighter blue while the solid primary action retains royal blue. The semantic state and model colours remain separately adjustable. The application’s other feature-specific tokens can coexist with this subset.

At 1440 px the board shows four lanes. At 1024 px it uses two, and at 390 px it uses one. Detail mode uses up to two columns. The 300 px container boundary reveals area and project facts in Working mode. The fixed key column uses its intrinsic width. The service identity gives up space from its middle and retains its suffix. The full identity is available from the card context menu and the task’s integration facts.

## Font provenance

This revision declares Inter and JetBrains Mono. Its own inventory records that it ships no Inter font, and the tracked checkout contains no WOFF2 binaries. The prototype packages the two Latin variable faces from Fontsource 5.2.8 and loads them from its local fonts directory. This differs from the requested repository-copy provenance. Both source archives were checked against their published SHA-512 integrities before extracting the face and licence.

[Inter archive](https://registry.npmjs.org/@fontsource-variable/inter/-/inter-5.2.8.tgz) · [JetBrains Mono archive](https://registry.npmjs.org/@fontsource-variable/jetbrains-mono/-/jetbrains-mono-5.2.8.tgz) · [Inter licence](prototype/fonts/inter-LICENSE.txt) · [JetBrains Mono licence](prototype/fonts/jetbrains-mono-LICENSE.txt)

## Boundaries

Names, task keys, times, permissions and telemetry are illustrative fixtures informed by the application templates. Invitations last for the current page session. The Access prototype covers the identity directory and three authority views. The rollout must carry session limits, enrolled operators, standing grants, break-glass windows, kill switch and audit activity into the permission-gated authority navigation. The diagram uses the configured develop and stable environments in the fixture. No real invitation, run or deployment occurs.

[Browser verification](verification.json) · [Visual review](screens/visual-review.md)

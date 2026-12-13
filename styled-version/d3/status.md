# Research: adopting the Studio workbench

## Direction in five sentences

The operator starts with a map of the project and selects a lane to reach its cards. Three zoom levels expose lane counts, compact records, and full cards with reasons, owners, and CLI identities. A resizable inspector holds the selected record beside the canvas and becomes a sheet on a phone. Royal blue marks navigation and primary actions, while branch paths, state symbols, and CLI identities carry colour inside the page. Space Grotesk sets the headings, Inter carries the controls, and JetBrains Mono aligns keys, time, and usage.

## Reading the prototype

Open [the board](prototype/board.html) directly from disk. Use a map node to select a stage, a lane in the outline to frame its cards, and Fit canvas to recover the whole flow. The outline counts the complete project. The canvas count follows the current filter. The execution map groups Backlog and Ready into Queue, Running into Execution, Auto review, Human review and Escalated into Review, and Completed into Delivery. A dashed line marks the owner acceptance gate.

Select AGT-4072 to inspect its full service-account name. Select AGT-4029 and open its detail for a completed remote verdict, an evidence inventory and a pending integration. Use Needs you to reach the busy integration worktree. In Operations, select a host in the map or grid to see its heartbeat, round trip, capability and current claim. Access opens on People. Operator authority and audit use a separate disclosure below the grid.

The project switch changes the board fixture, decision queue and recent cards. Access and host inventory have installation scope. The command palette finds pages, cards, hosts, identities, lanes, zoom levels, usage windows and component sections. Ctrl K or ⌘ K opens it. Escape closes the current overlay. Arrow keys move through commands and menus or resize a focused divider. Both appearance and inspector width persist when browser storage is available.

## What changes hands in the application

Paths below are relative to `frontend/src/app/` unless they start with `frontend/`. “Adoption” names the existing owner whose presentation would receive the component. The Angular services, inputs, permission checks, lifecycle and event contracts remain the implementation boundary.

| Prototype component | Existing application owner | Adoption work |
|---|---|---|
| Shell, destination rail and keyboard entry | `features/studio-shell/studio-shell.component.html`, `features/studio-shell/components/studio-activity-bar/studio-activity-bar.component.html`, `features/studio-shell/components/studio-keyboard-entry/studio-keyboard-entry.component.html` | Route the rail to the existing outlets and restore the originating focus on close. |
| Project switch and command palette | `features/board/components/project-tabs/project-tabs.component.html`, `features/studio-shell/components/global-search/global-search.component.html` | Bind to the project registry. Compose permitted commands and record search in one result list. |
| Usage footer and quota detail | `features/shell/components/status-bar/status-bar.html`, `features/usage-cockpit/components/usage-detail-surface/usage-detail-surface.html` | Reuse the reported provider window, age and remaining quota. |
| Section head, facts and outline | `components/page-section/page-section.component.html`, `components/page-outline/page-outline.component.html` | Feed counts and headings from the same filtered collection. |
| Flat buttons, including pending and destructive | `frontend/src/styles/_components-semantic.scss`, `components/async-feedback/pending-button.directive.ts` | Change pill geometry centrally and preserve busy labels and disabled semantics. |
| Identity, CLI and state chips | `components/identity-chip/identity-chip.component.html`, `components/status-indicator/status-indicator.component.html`, `features/board/components/task-card/task-card.component.html` | Give the chip the shrinkable slot. Keep the key intrinsic and the full identity in detail. |
| Board lanes, full and compact cards | `features/board/components/task-column/task-column.html`, `features/board/components/task-card/task-card.component.html`, `components/copyable-task-key/copyable-task-key.component.html` | Keep windowing, queue order, clipboard behavior and keyboard selection when changing density. |
| Execution map, zoom and lane outline | `features/board/components/lane-group-head/lane-group-head.component.html`, `features/board/components/lane-card-window/lane-card-window.html`, `components/segmented-control/segmented-control.component.html` | Add a count projection above the lane windows. Reconcile filters, scroll anchors and live lane changes. |
| Shared inspector and mobile sheet | `components/detail-layout/detail-layout.component.html`, `components/sidesheet/sidesheet.component.html` | Generalize the Access pilot's selection model to tasks and hosts. Preserve selection through refresh and deep links. |
| Timeline, verdict, progress and integration | `features/task-detail/components/protocol-pane/run-timeline/run-timeline.component.html`, `features/task-detail/components/protocol-pane/protocol-verdict-banner/protocol-verdict-banner.component.html`, `components/integration-status-badge/integration-status-badge.component.html` | Use review evidence and pushed integration facts independently. |
| Installation diagram and runner selection | `features/remote-hosts/components/environment-map/environment-map.html`, `features/remote-hosts/components/host-telemetry-history/host-telemetry-history.html` | Use the existing topology record and host ID for both diagram and grid. Preserve unknown and stale readings. |
| Sortable grid, row actions and context menu | `components/data-grid/data-grid.component.html`, `components/overflow-menu/overflow-menu.component.html`, `components/menu/menu.component.html` | Add the shared sort affordance and bind menu actions to the row identifier. |
| Dialog and form fields | `components/dialog/dialog.component.html`, `components/app-dialog/confirm-dialog/confirm-dialog.component.html`, `features/access/components/access-invite-form/access-invite-form.component.html` | Keep validation and confirmation with the action. The prototype invite is session-local. |
| Tabs and section selection | `components/pane-tabs/pane-tabs.component.html`, `components/segmented-control/segmented-control.component.html` | Reuse the existing pane-selection contract with the common geometry. |
| Empty, loading and retry states | `components/empty-state/empty-state.component.html`, `components/async-feedback/loading-surface/loading-surface.component.html` | Reuse loading timing and action-specific retry behavior. |
| Toast and tooltip | `components/app-dialog/notification-stack/notification-stack.component.html`, `components/tooltip/app-tooltip.directive.ts` | Keep the notification live region, undo contract and keyboard tooltip behavior. |
| Needs you and decision rows | `features/studio-shell/components/attention-control/attention-control.html` | Reuse grouped attention facts, acceptance readiness and existing action destinations. |
| Access directory and role detail | `features/access/components/access-area/access-area.component.html`, `features/access/components/access-person-detail/access-person-detail.component.html` | Present the active principal family and disclose the authority tools beneath it. |

## Adoption cost and page order

1. **Components and tokens, low cost.** Introduce scoped aliases and standard button, status, menu and field states. Pin the contrast pairs and screenshot the specimens in both themes.
2. **Access, low to moderate cost.** The pilot already has the grid, outline, sidesheet and creation forms. Change section visibility while preserving role checks and deep links. Recheck owner, invitation and service-account paths.
3. **Card detail and Needs you, moderate cost.** Compose existing verdict, timeline and integration records. Verify that a passed review can still have a pending integration. Carry focus from queue to detail and back.
4. **Operations, moderate cost.** Use one host selection for both topology and inventory, then validate stale, offline and zero-capacity hosts. Compare the same host across project switches.
5. **Shell and workspace, higher cost.** Coordinate project scope, active navigation, keyboard shortcuts, stored widths and touch sheets. Preserve unsaved forms when a global command changes context.
6. **Board, highest cost.** Ship the key and chip sizing fix independently. Add semantic zoom after counts, permissions, windowing, active filters and selection reconcile under live updates. Verify the same task before and after zoom at production-scale lane sizes.

## Provenance and limits

The implementation uses local variable Latin WOFF2 files with their SIL Open Font License texts, copied from the already-installed offline `PROJ-025/shared/fonts` bundle on the runner. The files load through relative URLs and `font-display: swap`. [Inter licence](prototype/fonts/LICENSE-inter.txt) · [Space Grotesk licence](prototype/fonts/LICENSE-space-grotesk.txt) · [JetBrains Mono licence](prototype/fonts/LICENSE-jetbrains-mono.txt)

Names, roles and host labels follow `frontend/e2e/settings/access-pilot.fixture.ts`. Card subjects follow the board performance investigations, the status-indicator standard, the Access pilot and the integration gate case history in this checkout. Times, claims, percentages, current states, WEB cards and the long account are demonstration data. The prototype covers representative workflows; production IAM changes, live telemetry, drag-and-drop ordering and large-board performance require application integration. Browser evidence is Chromium only.

## Token migration

The following inventory compares the exported [tokens.css](prototype/tokens.css) with `frontend/src/styles/_tokens-semantic.scss` and its primitive palette. Light and dark share density, type, radius and motion. Reduced motion resolves transitions to zero. Theme-dependent overrides use the existing `data-studio-theme` attribute. Viewport breakpoints and local font declarations live in the token file. SVG path coordinates describe the diagrams.


| Token | Migration | Workbench light | Workbench dark | Current correspondence |
|---|---|---|---|---|
| `--font-ui` | Changed | `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif` | Same | Existing `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif` / `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif`.  |
| `--font-display` | New | `"Space Grotesk", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif` | Same | New role. Use the existing Studio display face for statements. |
| `--font-mono` | Kept | `"JetBrains Mono", "SF Mono", Menlo, Consolas, monospace` | Same | Same name and values. |
| `--studio-bg-surface` | Kept | `#ffffff` | `#0f0f1a` | Same name and values. |
| `--studio-bg-editor` | Kept | `#ffffff` | `#0f0f1a` | Same name and values. |
| `--studio-bg-sidebar` | Kept | `#f8f8f8` | `#181825` | Same name and values. |
| `--studio-card-bg` | Kept | `#ffffff` | `#1e1e2e` | Same name and values. |
| `--studio-fg` | Kept | `#333333` | `#e2e8f0` | Same name and values. |
| `--studio-fg-strong` | Kept | `#1a1a1a` | `#f8fafc` | Same name and values. |
| `--studio-fg-dim` | Kept | `#555555` | `#94a3b8` | Same name and values. |
| `--studio-border` | Changed | `#e1e1e1` | `#313244` | Existing `#d4d4d4` / `rgba(255, 255, 255, 0.06)`. Use solid separators on the dotted canvas. |
| `--studio-border-strong` | Changed | `#d4d4d4` | `#45475a` | Existing `#b4b4b4` / `rgba(255, 255, 255, 0.10)`. Use solid outlines. |
| `--studio-field-border` | New | `#888888` | `#7f849c` | New role. Enclose editable controls with a discernible boundary. |
| `--studio-brand-royal` | New | `#2c50d0` | Same | New role. Global action colour from the owner brief. |
| `--studio-on-brand` | New | `#fff` | Same | New role.  |
| `--studio-focus` | New | `#2c50d0` | `#93c5fd` | New role. Two-theme ring on keyboard focus. |
| `--studio-link` | New | `#2c50d0` | `#93c5fd` | New role.  |
| `--studio-bg-selected` | Changed | `#f1f5f9` | `#252537` | Existing `rgba(217, 119, 87, 0.15)` / `#252537`. Use neutral selection with blue focus. |
| `--studio-bg-hover` | Changed | `#f3f3f3` | `#252537` | Existing `rgba(0, 0, 0, 0.05)` / `rgba(255, 255, 255, 0.04)`. Use opaque hover surfaces. |
| `--studio-status-success` | Changed | `#116432` | `#86efac` | Existing `#15803d` / `#86efac`. Deepen green on light chip surfaces. |
| `--studio-status-warning` | Kept | `#7b3d08` | `#fcd34d` | Same name and values. |
| `--studio-status-danger` | Kept | `#b91c1c` | `#fda4af` | Same name and values. |
| `--studio-status-running` | Kept | `#1d4ed8` | `#93c5fd` | Same name and values. |
| `--studio-status-info` | Kept | `#0f766e` | `#94e2d5` | Same name and values. |
| `--studio-accent-4-strong` | Kept | `#6d28d9` | `#c4b5fd` | Same name and values. |
| `--model-family-claude` | Changed | `#c2410c` | `#fab387` | Keep the light identity. Supply the dark pigment from the Mocha palette. |
| `--model-family-codex` | Changed | `#0369a1` | `#89dceb` | Keep the light identity. Supply the dark pigment from the Mocha palette. |
| `--model-family-gemini` | Changed | `#6d28d9` | `#cba6f7` | Keep the light identity. Supply the dark pigment from the Mocha palette. |
| `--studio-scrim` | Changed | `rgba(2, 6, 23, 0.5)` | `rgba(2, 6, 23, 0.7)` | Existing `rgba(0, 0, 0, 0.40)` / `rgba(2, 6, 23, 0.65)`. Darken modal backdrop. |
| `--studio-floating-shadow` | New | `0 8px 32px rgba(2, 6, 23, 0.15)` | `0 8px 32px rgba(0, 0, 0, 0.45)` | New role.  |
| `--studio-spacing-1` | Kept | `4px` | Same | Same name and values. |
| `--studio-spacing-2` | Kept | `8px` | Same | Same name and values. |
| `--studio-spacing-3` | Kept | `12px` | Same | Same name and values. |
| `--studio-spacing-4` | Kept | `16px` | Same | Same name and values. |
| `--studio-spacing-5` | Kept | `24px` | Same | Same name and values. |
| `--studio-spacing-7` | Kept | `48px` | Same | Same name and values. |
| `--studio-font-size-sm` | Kept | `12px` | Same | Same name and values. |
| `--studio-font-size-md` | Kept | `13px` | Same | Same name and values. |
| `--studio-font-size-lg` | Kept | `14px` | Same | Same name and values. |
| `--studio-font-size-xl` | Kept | `18px` | Same | Same name and values. |
| `--studio-font-size-2xl` | Kept | `20px` | Same | Same name and values. |
| `--studio-card-meta-size` | Kept | `11px` | Same | Same name and values. |
| `--studio-card-title-size` | Kept | `15px` | Same | Same name and values. |
| `--studio-statement-size` | New | `clamp(32px, 3.25vw, 50px)` | Same | New role.  |
| `--studio-inspector-title` | New | `25px` | Same | New role.  |
| `--studio-weight-regular` | New | `400` | Same | New role.  |
| `--studio-weight-medium` | New | `500` | Same | New role.  |
| `--studio-weight-bold` | New | `600` | Same | New role.  |
| `--studio-weight-heavy` | New | `700` | Same | New role.  |
| `--studio-leading-tight` | New | `1.08` | Same | New role.  |
| `--studio-leading-normal` | New | `1.45` | Same | New role.  |
| `--studio-tracking-tight` | New | `-0.045em` | Same | New role.  |
| `--studio-tracking-label` | New | `0.085em` | Same | New role.  |
| `--studio-card-radius` | Changed | `8px` | Same | Existing `12px` / `12px`. Tighter card corners. |
| `--studio-action-radius-sm` | Kept | `6px` | Same | Same name and values. |
| `--studio-pill-radius` | New | `999px` | Same | New role.  |
| `--studio-line` | New | `1px` | Same | New role.  |
| `--studio-focus-width` | New | `2px` | Same | New role.  |
| `--studio-focus-offset` | New | `2px` | Same | New role.  |
| `--studio-motion-fast` | New | `140ms` | Same | New role.  |
| `--studio-motion-curve` | New | `ease-out` | Same | New role.  |
| `--studio-motion-none` | New | `0ms` | Same | New role.  |
| `--studio-rail-width` | Changed | `70px` | Same | Existing `36px` / `36px`. Allow labels under rail icons. |
| `--studio-inspector-width` | New | `302px` | Same | New role.  |
| `--studio-inspector-min` | New | `240px` | Same | New role.  |
| `--studio-inspector-max` | New | `420px` | Same | New role.  |
| `--studio-header-height` | New | `56px` | Same | New role.  |
| `--studio-footer-height` | New | `34px` | Same | New role.  |
| `--studio-toolbar-control` | New | `34px` | Same | New role.  |
| `--studio-touch` | New | `44px` | Same | New role.  |
| `--studio-icon-sm` | New | `16px` | Same | New role.  |
| `--studio-icon-md` | New | `20px` | Same | New role.  |
| `--studio-logo-size` | New | `32px` | Same | New role.  |
| `--studio-dot-size` | New | `7px` | Same | New role.  |
| `--studio-marker-size` | New | `26px` | Same | New role.  |
| `--studio-pane-pad` | New | `clamp(18px, 2.25vw, 36px)` | Same | New role.  |
| `--studio-menu-width` | New | `210px` | Same | New role.  |
| `--studio-dialog-width` | New | `460px` | Same | New role.  |
| `--studio-sample-min` | New | `250px` | Same | New role.  |
| `--studio-lane-gap` | New | `12px` | Same | New role.  |
| `--studio-resizer-width` | New | `8px` | Same | New role.  |
| `--studio-rail-label` | New | `10px` | Same | New role.  |
| `--studio-z-bar` | New | `3` | Same | New role.  |
| `--studio-z-float` | New | `5` | Same | New role.  |
| `--studio-z-sheet` | New | `7` | Same | New role.  |
| `--studio-sheet-width` | New | `min(90vw, 360px)` | Same | New role.  |
| `--studio-filter-max` | New | `240px` | Same | New role.  |
| `--studio-progress-height` | New | `4px` | Same | New role.  |
| `--studio-footer-meter` | New | `42px` | Same | New role.  |
| `--studio-diagram-label` | New | `11px` | Same | New role.  |
| `--studio-diagram-count` | New | `24px` | Same | New role.  |
| `--studio-pop-max` | New | `65vh` | Same | New role.  |
| `--studio-tile-min` | New | `136px` | Same | New role.  |
| `--studio-fill` | New | `100%` | Same | New role.  |
| `--studio-view` | New | `100dvh` | Same | New role.  |
| `--studio-layout` | New | `wide` | Same | New role. Theme-independent responsive switch. |
| `--studio-column-count` | New | `3` | Same | New role.  |
| `--studio-half` | New | `50%` | Same | New role.  |
| `--studio-gutter` | New | `2px` | Same | New role.  |
| `--studio-modal-inset` | New | `min(6vw, 32px)` | Same | New role.  |
| `--studio-inspector-leading` | New | `1.16` | Same | New role.  |
| `--studio-card-title-lh` | Changed | `1.3` | Same | Existing `1.35` / `1.35`. Compact title leading. |
| `--studio-card-tracking` | New | `-0.015em` | Same | New role.  |
| `--studio-hover-brightness` | New | `1.08` | Same | New role.  |
| `--studio-overlay-max` | New | `90vw` | Same | New role.  |
| `--studio-reading-width` | New | `65ch` | Same | New role.  |
| `--studio-skip-offset` | New | `-120%` | Same | New role.  |
| `--studio-grid-identity-width` | New | `39%` | Same | New role.  |
| `--studio-grid-mobile-identity-width` | New | `54%` | Same | New role.  |
| `--studio-fact-label-share` | New | `0.8fr` | Same | New role.  |
| `--studio-fact-value-share` | New | `1.2fr` | Same | New role.  |
| `--elevation-popover` | Changed | `0 8px 32px rgba(2, 6, 23, 0.15)` | `0 8px 32px rgba(0, 0, 0, 0.45)` | Existing `0 4px 14px rgba(0, 0, 0, 0.10)` / `0 2px 6px rgba(0, 0, 0, 0.30)`. Share the floating shadow recipe. |
| `--elevation-modal` | Changed | `0 8px 32px rgba(2, 6, 23, 0.15)` | `0 8px 32px rgba(0, 0, 0, 0.45)` | Existing `0 12px 32px rgba(0, 0, 0, 0.16)` / `0 12px 32px rgba(0, 0, 0, 0.32)`. One floating shadow recipe. |
| `--shadow-running` and `--studio-card-shadow` | Removed from this presentation | Flat | Flat | The card uses a labelled state and selection ring. Existing app consumers keep their tokens during rollout. |

At widths below 1200 px the inspector defaults to 248 px and the rail to 58 px. Below 760 px the inspector becomes a sheet, the outline scrolls within its own row, and the rail moves into the navigation dialog. Pointer drag and the arrow keys set the desktop inspector between 240 and 420 px. The optional prototype effects can be adopted per surface.

## Measured contrast

Ratios below use relative sRGB luminance and the unrounded channel values. For each foreground, the table gives the lowest ratio among the page, card, sidebar, hovered and selected surfaces in each theme. For filled controls it gives the explicit foreground/background pair. Normal text needs 4.5:1 and meaningful non-text boundaries need 3:1. The inspector and table use a text label alongside each coloured state.

| Foreground | Light pair | Ratio | Dark pair | Ratio |
|---|---|---:|---|---:|
| `--studio-fg-strong` | `#1a1a1a / #f3f3f3` | 15.68:1 | `#f8fafc / #252537` | 14.35:1 |
| `--studio-fg` | `#333333 / #f3f3f3` | 11.39:1 | `#e2e8f0 / #252537` | 12.18:1 |
| `--studio-fg-dim` | `#555555 / #f3f3f3` | 6.72:1 | `#94a3b8 / #252537` | 5.86:1 |
| `--studio-link` | `#2c50d0 / #f3f3f3` | 5.98:1 | `#93c5fd / #252537` | 8.33:1 |
| `--studio-status-running` | `#1d4ed8 / #f3f3f3` | 6.04:1 | `#93c5fd / #252537` | 8.33:1 |
| `--studio-status-info` | `#0f766e / #f3f3f3` | 4.93:1 | `#94e2d5 / #252537` | 10.08:1 |
| `--studio-status-warning` | `#7b3d08 / #f3f3f3` | 7.53:1 | `#fcd34d / #252537` | 10.41:1 |
| `--studio-status-danger` | `#b91c1c / #f3f3f3` | 5.83:1 | `#fda4af / #252537` | 7.94:1 |
| `--studio-status-success` | `#116432 / #f3f3f3` | 6.54:1 | `#86efac / #252537` | 10.69:1 |
| `--studio-accent-4-strong` | `#6d28d9 / #f3f3f3` | 6.40:1 | `#c4b5fd / #252537` | 8.13:1 |
| `--model-family-codex` | `#0369a1 / #f3f3f3` | 5.35:1 | `#89dceb / #252537` | 9.65:1 |
| `--model-family-claude` | `#c2410c / #f3f3f3` | 4.67:1 | `#fab387 / #252537` | 8.48:1 |
| `--model-family-gemini` | `#6d28d9 / #f3f3f3` | 6.40:1 | `#cba6f7 / #252537` | 7.39:1 |
| `--studio-on-brand` | `#fff / #2c50d0` | 6.63:1 | `#fff / #2c50d0` | 6.63:1 |
| `--studio-focus` | `#2c50d0 / #f3f3f3` | 5.98:1 | `#93c5fd / #252537` | 8.33:1 |
| `--studio-field-border` | `#888888 / #f8f8f8` | 3.34:1 | `#7f849c / #1e1e2e` | 4.44:1 |

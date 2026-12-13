# Research: visual review of the Studio workbench

## Operator task and references

An operator needs to move from the shape of the project to the one card, identity or host that needs a decision. The existing Studio activity bar supplies the narrow navigation rail. The Access pilot supplies one comparable grid and one selected identity. The installation map supplies the host-to-connection vocabulary. The earlier pilot capture shows the existing side-by-side role detail. [Repository pilot capture](../review-first/access-pilot-source.png)

## Visual direction

The execution map is both a picture of the project and a control for narrowing the board. Its station counts come from the same records as the lanes. Card zoom adds owner, CLI, time and the reason for the current state. The visible lane outline frames individual lanes. A dark statement heading, a royal-blue control and an independent inspector carry across the Studio. The phone diagram folds the route into two rows and the inspector opens over the canvas.

## Review passes

| Criterion, out of 5 | First board pass | Final package | Evidence and judgment |
|---|---:|---:|---|
| Technical content | 3 | 5 | The first map counted four stages, but finding an individual lane took a filter. The visible seven-lane outline now frames the cards directly. [Board at 1440](board-desktop-light.png) |
| Originality | 4 | 4 | The node map controls the working set. The mobile route retains the handoff and owner gate in a small footprint. [Phone board](board-phone-light.png) |
| Design | 4 | 4 | The first board repeated the Needs you action and lost its connecting paths on phones. The final head offers Fit canvas, and solid and dashed paths persist at phone width. [First phone](../review-first/board-phone-light.png) · [Final phone](board-phone-light.png) |
| Feel | 3 | 4 | Lane framing, fit, anchored row actions and sheet focus reduce the distance between selecting a record and reading its facts. The phone lane outline scrolls sideways. [Inspector after selection](state-phone-inspector.png) |
| Technical execution | 4 | 5 | The first screen had no viewport overflow. The final matrix adds every page, file-mode interactions, six identity geometry checks and fourteen automated accessibility audits. [Browser results](../verification.json) |

### Changes made after inspection

1. The first phone map displayed counts as four isolated tiles. Replace it with connected, keyboard-operable stations and correct the singular card count.
2. The stage overview hid individual lane names until filtering. Add a counted lane outline with direct framing and a fit action that restores the complete project.
3. Needs you initially inspected a running card outside its decision queue. Initialize the shared inspector from the first decision and show which row is selected. [Final queue](attention-desktop-dark.png)
4. The first Components layout made short specimens as tall as the field stack. Align specimens at their natural height and add data recovery, navigation, feedback and workbench examples. [Final catalog](components-desktop-light.png)

### Evidence

The [gallery](../index.html) contains every page at 1440, 1024 and 390 CSS px in both themes. Phone captures use device scale factor 2. The action screenshots use a separate file-mode context and retain their CSS-pixel dimensions. Each per-page capture JSON records console errors, failed requests, viewport overflow, loaded fonts and sampled frame timing.

[First board comparison](../review-first/contact-first.jpg) · [First capture log](../review-first/board-capture.json) · [Board](review/contact-board.jpg) · [Workspace](review/contact-workspace.jpg) · [Detail](review/contact-detail.jpg) · [Operations](review/contact-operations.jpg) · [Access](review/contact-access.jpg) · [Needs you](review/contact-attention.jpg) · [Components](review/contact-components.jpg) · [Interaction samples](review/contact-states.jpg)

The prototype uses deterministic fixture records. The evidence covers Chromium, including touch emulation. Assistive-technology user testing, production authorization and high-cardinality live rendering are outside this study.


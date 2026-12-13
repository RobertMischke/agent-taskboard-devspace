# Research: Visual review of fleet operations

[Open the report](report.html)

The host map uses physical machines as columns and execution seats as individual marks. The arrangement of three groups of three seats distinguishes the review containers from the five-seat gate sharing their CPU. On a phone the same inventory is accessible through three named host selectors. Each inspector adds resources, card assignments and admission reasons. A single directed path carries all six delivery stages. The timeline exposes the evidence, authority and follow-up of an open event on demand.

## Design references

The Persona Team Dossier supplied the pattern of a short finding followed by its evidence and the limits of the actor's authority. The Admin Surface Design Guideline supplied flat sections, aligned stream rows, disclosure and quiet settled states. The existing Flow Health view supplied the adjacent presentation of a queue, its execution pool and the reason work waits. The operations prototype uses a solid royal-blue head, Studio surface and text tokens, role inks from the teal, violet and blue accent families, and amber for the narrow stage. An undelivered audit alert uses the danger ink. Tinted backgrounds derive from the corresponding ink and surface. The faint hairline derives from the surface and border tokens. Body, display and numeric type use local Inter, Space Grotesk and JetBrains Mono stacks respectively. Controls respond immediately. There is no decorative motion.

## Screenshot rounds

| Review | Content | Originality | Design | Feel | Technical execution |
|---|---:|---:|---:|---:|---:|
| First pass | 4 | 4 | 3 | 3 | 4 |
| Delivered | 4 | 4 | 4 | 4 | 5 |

On the first pass, the ten claimed slots and the later twelve-slot limit shared an ambiguous label. A phone reader had to scroll past each machine to reach the server. Finding a response to the missed audit alert required going to the timeline. All four first-pass images were inspected. [Desktop light](visual-review/initial-desktop-light.png) · [Desktop dark](visual-review/initial-desktop-dark.png) · [Phone light](visual-review/initial-phone-light.png) · [Phone dark](visual-review/initial-phone-dark.png) · [Capture measurements](visual-review/initial-capture.json)

The delivered view marks ten of ten seats as occupied at the incident time and identifies the two later seats with dotted outlines and text. At 390 px the host selectors reach every machine in one tap. The server exposes the open audit event directly. The 1440 px flow identifies the merge check through the queue, direction of travel and warm outline. The phone path turns vertically with labels alongside each arrow. A final navigation check also corrected the selected section after filtering to open events near the end of the page. [Desktop light](visual-review/night-desktop-light.png) · [Desktop dark](visual-review/night-desktop-dark.png) · [Phone light](visual-review/night-phone-light.png) · [Phone dark](visual-review/night-phone-dark.png)

The example roster and the open-event inspector use the same hierarchy on both displays. An event's proposed responses appear with risk, required person and the evidence that would verify an effect. A long roster scrolls inside its dialog with the close control in reach. [Slot roster](visual-review/host-example.png) · [Example flow on phone](visual-review/flow-example-phone.png) · [Open timeline](visual-review/timeline-open.png) · [Audit response on phone](visual-review/audit-response.png)

## Verification and limits

Playwright opened the result directly by file URL with network offline, once per width and theme. Checks exercised both data modes, all three hosts, both theme directions, all six nodes and five edges, the event filter, all five open-event inspectors, close and Escape, section navigation and evidence disclosure. They also checked dialog overflow, page width, console errors, uncaught errors and HTTP requests. The screenshot sampler separately used loopback for capture. Its four final viewports had zero horizontal overflow, page errors, console errors and failed requests. [Capture measurements](visual-review/night-capture.json)

The historical record leaves most point-in-time assignments and several rates unknown. The example supplies a full roster and hourly counts for reviewing the proposed interactions. The design scores reflect this limit on historical detail. Typography depends on the operating system's installed fonts. The historical report and example are static, and the controls inspect local data only.

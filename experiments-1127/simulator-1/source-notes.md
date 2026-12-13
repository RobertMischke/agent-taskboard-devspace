# Research: Sources and provenance

All investigation was local and read-only. No external web sources were needed. Original paths below are repository paths in the assigned checkout. The prototype is an assumption-driven experiment, not a product policy implementation.

## Navigation and concept

- `AGENTS.md`, `docs/start/README.md`, and `docs/start/contribution-and-style-guide.html`: English artifacts, report-only scope, no em dashes, offline themed HTML, screenshot provenance, platform-owned Git.
- `docs/pipeline-simulator/README.md` was also read directly from local `develop` with `git show develop:docs/pipeline-simulator/README.md`. The Dossier exists in this checkout as well; no branch was changed or fetched.
- `docs/pipeline-simulator/index.html`: concept dated 24 November 2026, source card AGT-4028, described at develop 6ad4f5f0e. Per-card event simulation, what-if comparison, queues, quota, per-card journeys. PS-D1 recommends the eventual backend engine call the production decision library. PS-D12 recommends taking findings from prototypes without porting their engine code.
- `docs/pipeline-simulator/model.html`: entity and phase vocabulary, conflict/fix/repair loops; measured anchors from 17–23 November; first-run duration 25–140 minutes typically 60, review 5–14 minutes, assumed follow-up 10–30 minutes. Its parameters and historical wave results are not evidence for a real 26 November trace. Its replay-fit proposal is 15% throughput, 25% median gate wait, 20% USD.
- `docs/pipeline-simulator/world.html`: following a card through rounds and waiting reasons, no model calls, Studio token mapping and reduced motion.
- `docs/pipeline-simulator/surfaces.html`: comparison table is primary, shared scales and units, paired runs; raw tokens must not be fabricated from USD. This prototype therefore uses explicitly synthetic agent-minute quota units.

## Visual contract, read before building

- `frontend/src/styles/_tokens-primitives.scss` and `_tokens-semantic.scss`: the inline token block in report.html copies their CSS declarations, removing Sass-only imports/includes and comments. Both Studio theme blocks are retained. The prototype uses editor/surface/sidebar, foreground, borders, blue informational, orange rework and warning pigments, spacing scale, card geometry and font aliases from those declarations.
- `frontend/AGENTS.md`, `docs/quality/design/style-guide-hard-rules.md`, `docs/operations/admin-design-guideline/index.html`: flat full-width operational surfaces, no status stripes, both themes, quiet settled history, counts reconcile, scroll-panel keys remain contained.
- `.agents/skills/visual-design/SKILL.md`, its `references/rubric.md` and `references/charts.md`: direction, two visual rounds, screenshots in both themes at desktop and phone sizes. The exact skill capture script is used against this standalone HTML; no dev backend starts.
- The Dossier PS-D6 uses Studio `--font-ui` (Inter with platform fallbacks). Inter is declared but no bundled woff2 was found. The report preserves that existing fallback contract and makes no font request. It embeds no substitute font.

## Assumptions versus supplied facts

The task supplied the date label, 12 slots, 19 cards, three chains, serialisation and a chain head with three conflicts/human waits. It did not supply arrival timestamps, chain membership, files, measured test durations, human response times, quota units, reset time or a recorded log. Chain lengths 7/6/6, areas Runner/Runner/Pipeline, initial 08:00 wave, 18:00 reset, 75-minute answer, workload/failure distributions and conflict hazard are explicitly assumed. The deterministic report records those inputs in measurements.json.

The 200-seed results were measured from the delivered core, not copied from the Dossier's 57-card wave. The browser prototype intentionally explores simplified local rules; it changes no production orchestration rule.

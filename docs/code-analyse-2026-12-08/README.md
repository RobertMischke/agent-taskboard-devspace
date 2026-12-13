# Code analysis AGT dev, 2026-12-08

Raw data and scripts behind `docs/erklaert/code-analyse-agt-dev-2026-12-08.html`.

- Snapshot: `origin/develop` at `cb5f239d3a`, exported with `git archive` (not stored here).
- `tools/`: measurement scripts (inventory, C# types and methods, clones, frontend import graph) and `build.py`, which assembles the page from `page/` and `out/`.
- `out/`: the measured tables (CSV/JSON).
- `page/`: page fragments and CSS.

Rebuild: export the snapshot to `src/` next to `tools/` (`git -C agent-taskboard-dev archive cb5f239d3a | tar -x -C src`), then `python tools/build.py <target.html>`.
Method names and exports flagged as unused were found by name; check before deleting.

# Stage 13 — Dependency Observatory and module risks

Read AGENTS.md and the previous stage status first. Work only on this stage; preserve all previous working features. Reuse components; do not rewrite the project. Reference images are visual guidance, not production assets; original hall photo is the visual anchor. Never fabricate live data or claim unavailable functionality works. Run focused tests and typecheck, update STATUS.md with actual changes and limitations, then stop. Do not create fake Kiro evidence. Commit only if the user requests it.

## Implement
Support relative JS/TS imports only; use bounded tree and file fetches, resolve simple extensions/index paths and build reverse dependency graph. Render interactive SVG graph with node selection, zoom optional, highlighted downstream reachability. Link potential effects to simulated changed files; show unsupported imports and incomplete coverage. Mark module risk as heuristic; optionally apply scene cracks.

## Acceptance check
Known fixture graph returns correct reachable dependents; cycles terminate.

## References
Attach the three images in this folder: original architectural reference, feature trailer frame, related workflow trailer frame. Frames are stylized concept illustrations, not final screenshots.

Timebox: 45 minutes (planning cap, not guarantee). If blocked, record limitation and keep the working application.

# Stage 03 — Shared mansion shell

Read AGENTS.md and the previous stage status first. Work only on this stage; preserve all previous working features. Reuse components; do not rewrite the project. Reference images are visual guidance, not production assets; original hall photo is the visual anchor. Never fabricate live data or claim unavailable functionality works. Run focused tests and typecheck, update STATUS.md with actual changes and limitations, then stop. Do not create fake Kiro evidence. Commit only if the user requests it.

## Implement
Extract reusable scene, camera, raycast, projected hotspot, focus, evidence and object-index patterns from the playable Graveyard. Give each room a registered route, walkable geometry, real scale, materials, lighting, occlusion and traversable 3D doors. Use lane or waypoint bounds and only add collision where navigation needs it. Standardize labeled look, move, interact, map, return and settings controls. Keep maps and semantic fallback available with WebGL unavailable.

## Acceptance check
Traverse the room graph using doors, map and browser Back. Verify pointer, touch and keyboard parity, reliable hover and focus, reachable hotspots, projected-label clearance and restoration of camera and focus after closing evidence.
Apply the shared room and accessibility acceptance checks in [UI_UX.md](../../UI_UX.md).

## References
Attach the three images in this folder: original architectural reference, feature trailer frame, related workflow trailer frame. Frames are stylized concept illustrations, not final screenshots.

Estimate the active stage after reviewing geometry, assets, and verification needs.

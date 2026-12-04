# Stage 09 — Cursed dependencies

Read AGENTS.md and the previous stage status first. Work only on this stage; preserve all previous working features. Reuse components; do not rewrite the project. Reference images are visual guidance, not production assets; original hall photo is the visual anchor. Never fabricate live data or claim unavailable functionality works. Run focused tests and typecheck, update STATUS.md with actual changes and limitations, then stop. Do not create fake Kiro evidence. Commit only if the user requests it.

## Implement
Create 3D shelves, lockboxes and artifacts for exact package versions. Use npm package-lock.json first, parse it without executing repository code, cap requests and query OSV by resolved package and version. Apply restrained green corruption only to evidence-backed artifacts. Inspect an artifact for advisory IDs, affected version, available fix and source; use unknown for unsupported manifests or unavailable responses.

## Acceptance check
Inspect a known vulnerable fixture in the scene and confirm its exact package/version and advisory. Verify empty, unavailable and unsupported cases, color-independent markers and index access.
Apply the shared room and accessibility acceptance checks in [UI_UX.md](../../UI_UX.md).

## References
Attach the three images in this folder: original architectural reference, feature trailer frame, related workflow trailer frame. Frames are stylized concept illustrations, not final screenshots.

Estimate the active stage after reviewing geometry, assets, and verification needs.

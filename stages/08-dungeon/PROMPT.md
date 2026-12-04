# Stage 08 — Stale PR Dungeon

Read AGENTS.md and the previous stage status first. Work only on this stage; preserve all previous working features. Reuse components; do not rewrite the project. Reference images are visual guidance, not production assets; original hall photo is the visual anchor. Never fabricate live data or claim unavailable functionality works. Run focused tests and typecheck, update STATUS.md with actual changes and limitations, then stop. Do not create fake Kiro evidence. Commit only if the user requests it.

## Implement
Build a 3D dungeon corridor with cell doors, human-scale prisoner figures and chains. Represent stale open PRs using the existing updated_at rule with a 30-day default. Inspect a prisoner or cell plaque to see number, author, refs and GitHub link. Lazy-load review and check evidence where supported. Attach chains only for verified blockers and update cells after verified refresh. Provide grouped cell navigation and an accessible index for large sets.

## Acceptance check
Walk to and open a cell by pointer, touch and keyboard. Match PR identity to GitHub, distinguish missing checks from verified blockers, and verify the scene responds only to confirmed changed PR state.
Apply the shared room and accessibility acceptance checks in [UI_UX.md](../../UI_UX.md).

## References
Attach the three images in this folder: original architectural reference, feature trailer frame, related workflow trailer frame. Frames are stylized concept illustrations, not final screenshots.

Estimate the active stage after reviewing geometry, assets, and verification needs.

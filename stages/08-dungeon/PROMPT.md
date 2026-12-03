# Stage 08 — Stale PR Dungeon

Read AGENTS.md and the previous stage status first. Work only on this stage; preserve all previous working features. Reuse components; do not rewrite the project. Reference images are visual guidance, not production assets; original hall photo is the visual anchor. Never fabricate live data or claim unavailable functionality works. Run focused tests and typecheck, update STATUS.md with actual changes and limitations, then stop. Do not create fake Kiro evidence. Commit only if the user requests it.

## Implement
Render stale open PRs as zombie silhouettes behind CSS iron bars; use updated_at threshold (default 30 days). On click show number, title, author, branches and GitHub link; lazy-fetch reviews/checks if supported. Chains represent only verified blockers. Link to GitHub for actions; release on verified refresh.

## Acceptance check
PR identity matches API; missing checks remain unknown.

## References
Attach the three images in this folder: original architectural reference, feature trailer frame, related workflow trailer frame. Frames are stylized concept illustrations, not final screenshots.

Timebox: 35 minutes (planning cap, not guarantee). If blocked, record limitation and keep the working application.

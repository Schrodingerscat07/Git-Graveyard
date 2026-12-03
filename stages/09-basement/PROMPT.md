# Stage 09 — Cursed dependencies

Read AGENTS.md and the previous stage status first. Work only on this stage; preserve all previous working features. Reuse components; do not rewrite the project. Reference images are visual guidance, not production assets; original hall photo is the visual anchor. Never fabricate live data or claim unavailable functionality works. Run focused tests and typecheck, update STATUS.md with actual changes and limitations, then stop. Do not create fake Kiro evidence. Commit only if the user requests it.

## Implement
Support npm package-lock.json only initially. Parse resolved package versions safely, cap batch size; query OSV via server endpoint for exact versions, handle unavailable network and unsupported manifests. Render cursed artifacts with green smoke, advisory IDs, affected version, available fix if returned and source link. Do not run npm install or repository code.

## Acceptance check
Controlled vulnerable fixture returns advisory; unsupported repo shows unknown.

## References
Attach the three images in this folder: original architectural reference, feature trailer frame, related workflow trailer frame. Frames are stylized concept illustrations, not final screenshots.

Timebox: 45 minutes (planning cap, not guarantee). If blocked, record limitation and keep the working application.

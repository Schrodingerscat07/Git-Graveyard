# Stage 01 — Landing and GitHub connection

Read AGENTS.md and the previous stage status first. Work only on this stage; preserve all previous working features. Reuse components; do not rewrite the project. Reference images are visual guidance, not production assets; original hall photo is the visual anchor. Never fabricate live data or claim unavailable functionality works. Run focused tests and typecheck, update STATUS.md with actual changes and limitations, then stop. Do not create fake Kiro evidence. Commit only if the user requests it.

## Implement
Build Next.js TypeScript app with a cinematic landing using the supplied mansion image; public GitHub URL input, demo option, server-only optional GITHUB_TOKEN. Validate owner/repo and use fixed api.github.com endpoints, pagination caps, caching, timeouts and readable errors. Fetch metadata, branches, open PRs, recent commits and contributors; lazy-fetch trees and details. Create typed RepoSession and entity contracts; isolate demo fixtures from live data.

## Acceptance check
Connect two public repos and verify their actual metadata; invalid URL and API failure show helpful errors.

## References
Attach the three images in this folder: original architectural reference, feature trailer frame, related workflow trailer frame. Frames are stylized concept illustrations, not final screenshots.

Timebox: 60 minutes (planning cap, not guarantee). If blocked, record limitation and keep the working application.

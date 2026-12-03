# Stage status

## Stage 01 · Landing and GitHub connectivity

**Complete — 2026-12-04 (Asia/Calcutta)**

- Integrated the builder kit at the application root. Read the master brief and the 16-stage sequence. Added the permanent design specification in UI_UX.md and linked it from AGENTS.md.
- Reused the Next.js landing and repository reader. Shipped an original photographic-style mansion gate, shared 2.5D visual treatments, Manor Gate HUD, contextual investigation panel and persistent motion, audio and scare preferences. Wind audio is opt-in and atmospheric effects pause while reading.
- Kept public and demo entry independent of OAuth. Retained the optional GitHub App flow. Added a server-only optional GITHUB_TOKEN for public reads, a 60-second anonymous response cache, a 20-page repository collection cap, lazy trees, and lazy commit details. Live and demo data use explicit labels and a shared typed RepoSession.
- Verified two public repositories through the actual form. GitHub returned nodejs/node on main and octocat/Hello-World on master. Opened the live file tree and a live commit, and verified invalid URL and GitHub 404 messages. Verified demo files, keyboard opening and dismissal of settings, and preference persistence after reload.
- Inspected the desktop landing at 1440 × 900 and the mobile landing and demo ledger at 390 × 844. Checked horizontal overflow, visual hierarchy, spacing and readability. Production build and TypeScript checks passed.
- The 1672 × 941 gate background is an original built-in ImageGen asset. The supplied hall and trailer frames remain in the reference folders. The WebP served to browsers is about 189 KB.

### Limits
- The scope ends at Manor Gate. The introduction, mansion map, quick travel, interior rooms, historical mode, and simulation are later stages.
- Anonymous requests use GitHub's quota. The optional server token and GitHub App authorization were not tested with real credentials. File trees and changed-file lists can be partial. The repository selection resets on reload, while preferences persist locally.
- No Kiro execution was performed. The existing Kiro-compatible specs remain in the project.

## Stage 02 · Cinematic entrance

**Complete**

- Public repositories, authorized repository selections, and the demo enter a 10-second CSS sequence. The gate camera approaches through mist, then the doors reveal the preloaded Entrance Hall. The silhouette follows the scare setting, and audio remains muted by default.
- Keyboard and on-screen skip, timed completion, and reduced-motion bypass all lead to the same hall with the active repository session. The hall reuses the repository ledger and settings and provides a working return to the gate.
- Verified with the live octocat/Hello-World repository. Keyboard skip preserved the repository and its master default branch. Timed completion on mobile preserved the same repository. Reduced-motion bypass, demo investigation and switching back to the gate also passed.
- Inspected the entrance and hall at 1440 × 900 and the hall at 390 × 844. The mobile viewport had no horizontal overflow. Production build and TypeScript checks passed.
- The original hall backdrop is a 1672 × 941 WebP at about 229 KB. Builder-kit reference images remain local. Credentialed GitHub authorization was not exercised in this stage.

## Stages 03–16

Not started. See START_HERE.md for sequence and the individual stage prompts.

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

## Stage 03 · Shared mansion shell

**Complete**

- Added a shared 2.5D scene and room registry for the Entrance Hall, Branch Graveyard, Dungeon, Basement, Library, Chapel, Observatory, and Clock Tower. Rooms have direct URLs, keyboard-operable doors, a return path to the hall, and a map with quick travel and a current-location marker.
- The shared backdrop layers photo crops, foreground scenery, low fog, warm light, and subtle pointer parallax. Existing motion settings and investigation panels stop parallax. The Stage 02 entrance uses the same scene and leads to the hall route.
- Verified all seven outbound doors and their return links by keyboard, map quick travel, browser Back, a direct Chapel link, and the 404 for an unknown room. Verified Demo continuity in the Observatory and live octocat/Hello-World metadata in the Library. Inspected the hall at 1440 × 900 and the map and Observatory at 390 × 844. The mobile scene had no horizontal overflow. Build and typecheck passed.
- Stage 03 rooms use themed crops of the original project gate and hall art with CSS foregrounds. The supplied reference frames remain local. Rooms are navigable now. Their individual repository analysis and interactions are later stages.
- A direct or refreshed room URL opens the room without a repository if there is no active session. Select a repository at the gate to investigate. Session state stays in memory during navigation.

## Stage 04 · Main Hall health

**Complete**

- Added the clickable heart, repository clock, and contributor portraits to the existing Entrance Hall. The heart opens the provisional workload index and coverage, the clock shows the repository snapshot time and default branch, and portraits open individual contributor details or the existing contributor list.
- The index uses one point per distinct observed non-default branch and two per distinct observed open pull request, capped at 100. Partial coverage produces a lower bound when observations support one. Unavailable values and metrics reserved for later stages are marked Unknown. The Demo uses its fictional snapshot. The shared scene varies fog density and candle glow with the observed index.
- Verified live snapshots in the browser. During testing, octocat/Hello-World showed at least 32/100 and nodejs/node showed at least 44/100. Both displayed the incomplete GitHub count coverage. Verified the live clock and contributor profile, demo portrait and clock, and map travel. Inspected 1440 × 900 desktop and 390 × 844 mobile with no horizontal overflow in the mobile hall.
- Four focused health tests passed, covering distinct counts, weighting, unavailable and empty data, partial counts, and the cap. Production build and typecheck passed.
- Counts are limited to loaded GitHub pages. Branch inactivity, PR staleness, dependency alerts and merge conflicts require their respective later stages. The health view adds no GitHub API calls.

## Stage 05 · Reusable ghost system

**Complete**

- Added original SVG and CSS spectral silhouettes with subdued mist, drifting and fading ambient spirits, and inspectable variants that approach on hover or keyboard focus. The gate and cinematic entrance reuse the silhouette. The hall shows up to four spirits, including two inspectable echoes bound to distinct loaded commits.
- Stable IDs bind each echo to its source, repository and commit. Selection opens the shared evidence panel, with the original GitHub link and on-demand commit details for live data. The demo retains its fictional label. No branch inactivity is inferred in this stage.
- Verified four running animations with ambient spirits enabled, paused animation during investigation, reduced motion without losing access to evidence, and suppression of ambient spirits with No jump scares. Verified keyboard and pointer activation of two different demo echoes and matched a live octocat/Hello-World echo SHA to its GitHub commit detail. Inspected desktop at 1440 × 900 and mobile at 390 × 844, with no mobile horizontal overflow.
- Six focused tests, TypeScript and the production build passed. Visuals are stylized 2.5D silhouettes. Branch classification and room-specific hauntings remain later-stage work.

## Stage 06 · Branch Graveyard

**Complete**

- Added the branch survey to the existing Graveyard scene, with a 60-day default threshold, separate default and unknown groups, paginated coverage, and up to two reusable ghosts for possibly stale branches. Latest tip commit dates drive classification.
- The evidence panel displays branch identity, tip date and SHA where available, and on-demand ahead/behind counts and the first ten comparison commits. GitHub comparisons resolve both named branches to immutable commit SHAs. The selected ritual source is stored in the repository session. Stage 06 does not run a merge simulation.
- Verified live octocat/Hello-World branch identities and independently matched octocat-patch-1 against master with GitHub's REST API (one commit ahead, zero behind, same commit SHA). Verified invalid/default comparison rejection, keyboard inspection, source selection and clearing on repository switch, fictional demo comparison, and the threshold empty state. Inspected 1440 × 900 desktop and 390 × 844 mobile with no horizontal overflow.
- Live nodejs/node returned the first 15 branches. Anonymous rate limiting blocked the second page. The UI retained the first page, surfaced unknown dates and offered a retry. Successful page merging and deduplication were verified using a controlled fixture. Further timestamp batches stop when GitHub reports a rate limit.
- Ten focused tests, TypeScript and the production build passed. Large repositories are bounded by the existing branch page cap and the API quota.

## Stages 07–16

Not started. See START_HERE.md for sequence and the individual stage prompts.

# Stage status

## 2026-12-05 · Submission fixes

- Added the ISC license declared in the package manifest and updated the README to describe the current entrance flow. Labeled the earlier Kiro onboarding note as historical.
- Hid the GitHub connection control on deployments without a configured GitHub App. Verified the gate and demo entry in a local browser with both configured and unconfigured session responses.
- Added bounded OSV pagination and a visible incomplete-result state. Regression tests cover continuation pages, duplicate advisory IDs, and a failed continuation.
- Production build, type-check, and all 28 tests passed. The hosted demo loaded during review. Live repository lookups on Render require a server-side read-only GitHub token for a higher quota.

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

## Stage 07 · Haunted tombstones

**Complete**

- Added Buried memories to the Branch Graveyard. Every tombstone opens a spectral memory with the removed path, commit SHA, author, date, and subject. Live evidence links to the GitHub diff and, when available, the file in the parent commit. Feature purpose and removal reason require documentation from the source history.
- The on-demand scan uses only GitHub file records explicitly marked removed. It examines up to eight default-branch commits and the first 30 changed-file records per commit, with at most three commit detail requests at once. It shows coverage, stops further requests on a rate limit, and caps the visible index at 24 distinct file-and-commit records.
- Verified both fictional tombstones in the browser, with keyboard activation and focus restoration. Inspected the desktop tombstone list at 1440 × 900 and the mobile evidence panel at 390 × 844. Existing Branch Graveyard navigation and survey remained accessible.
- Confirmed the public README.md deletion at 48ef8aecbfb111aa0125aa5c01c4fd8f6dcc546e against GitHub’s patch and verified the resulting path and SHA in a focused test. The local route rejected invalid URLs with 400. The live scan returned 429 under the current anonymous quota, so successful live rendering was not verified in the browser.
- Fourteen focused tests, TypeScript and the production build passed. No commit or push was requested for this stage.

## Post–Stage 07 · Graveyard and ghost refinement

- Replaced the Graveyard’s cropped gate background with original photorealistic cemetery artwork. The survey stays compact by default, with threshold and grouped records in a disclosure. Missing dates remain unknown, and retry respects GitHub’s cooldown while retaining dates for unchanged branch tips.
- Replaced the shared ghost silhouette with an original reference-led character cutout. The evidence panels offer a lazy WebGL inspection of the textured GLB relief, with drag, keyboard-accessible rotation buttons, and a still-image fallback. The front follows the supplied visible features. The relief approximates depth from a single view.
- Added the separate doorway encounter to the Graveyard. It is silent, explicitly triggered, disabled by the scare and motion preferences, and suppressed during investigation panels. The planned guide and wider encounter system remain in Stage 15.
- Inspected the revised desktop and mobile scenes in the browser, rotated the GLB with the keyboard, verified the encounter and settings guards, and ran 15 tests, typecheck, and the production build. Artwork prompts and provenance are in TOOL_USAGE.md.

## Post–Stage 07 · Playable Graveyard and variable encounters

- Built a playable WebGL Graveyard over the cinematic backdrop. Ground, path, fences, trees, lanterns, graves, coffins and opening lids use scene geometry. Pointer raycasting and projected buttons interact with the objects in place. Walk and look controls, keyboard-accessible object buttons, and a non-WebGL object index are available.
- Each demo coffin opens its own existing spectral memory. A live repository opens the archive coffin to scan before the room displays its evidence-backed coffins. Branch echoes traverse randomly chosen 3D positions without changing their evidence identity. Hall echoes vary their placement in the existing scene.
- Used the supplied doorway image in the opening sequence. Opt-in encounters occur at variable intervals and change framing between appearances. Motion preferences, open panels, hidden pages and Escape suppress or dismiss the surprise.
- Verified desktop and mobile scenes, camera projection and walk/look controls, pointer and keyboard coffin activation, distinct evidence, and a live timed encounter and ghost relocation. Added tests for interval bounds and avoiding consecutive repeats. The other rooms retain their existing layered scenes; the playable geometry in this pass is the Graveyard.
- Work remains local, with the user’s explicit-commit rule preserved.

## Planning revision · 3D mansion across all phases

The 16-stage roadmap and shared UI requirements were revised for world-space rooms, interactive props, consistent controls and accessible evidence. Stages 01–05 have planned 3D retrofits. Stages 06–07 retain the playable Graveyard and have remaining polish checks. Stages 08–16 follow the updated briefs. This entry records a documentation update and does not change any implementation or verification status.

## Stages 08–16 · Implementation and release checks

- **08 Dungeon** — Paginated live PR cells and lazy review, check, and merge evidence. Verified open PR #37 in octocat/Hello-World and the demo cell with keyboard activation. Confirmed conflicts add chains. The corridor still uses grouped horizontal navigation.
- **09 Basement** — Exact npm versions, bounded OSV lookups, 3D lockboxes, and advisory links. Verified real version results in microsoft/TypeScript and the missing-lockfile state in Hello-World. A known-positive browser fixture and in-room fix details remain open.
- **10 Library** — Paged shelves, selectable 3D books, keyboard controls, and bounded GitHub patches. Verified the live commit dialog and fixed mobile shelf overflow. Search covers loaded SHA, author, and message title. File search and walkable shelves remain open.
- **11 Chapel** — The 3D guardian can reposition outside the camera frustum. Verified native look controls and the fixture plaque. Occlusion checks and expanded motion QA remain open.
- **12 Merge ritual** — Isolated Git compares immutable source and target SHAs and binds conflict paths to Chapel evidence. Verified a clean live simulation, rejected malformed inputs, and reproduced a local Git conflict without changing fixture refs or worktree. Conflict diff UI and private-repository runtime QA remain open.
- **13 Observatory** — Bounded static relative module scan, selectable 3D graph, and accessible reverse-dependency evidence. Verified populated TypeScript results and an empty supported-source result. The parser covers a subset of literal import statements.
- **14 Clock Tower** — 3D dial, SHA selection, historical file-path comparisons, and return to present. Verified a live historical comparison and exit. Other historical repo metrics remain unknown.
- **15 Estate guide** — Room instructions, modeled guide, and source links, alongside the existing opt-in random doorway encounters. Verified opening and closing the guide. Wider encounter coverage remains open.
- **16 Restoration** — Fresh verification of up to six baseline open PRs, before/after evidence, and a lantern that brightens for confirmed closure or merge. Verified the live still-open path. Verified-closure browser QA, broader entity matching, deployment, and a recorded walkthrough remain open.

The Entrance Hall has selectable 3D props and native controls. The exterior and some interiors retain layered backgrounds. This pass does not make every room freely walkable.

Browser checks covered public and demo entry, an unavailable URL, and a 390 px width sweep of all eight room routes. The Library was the only route that overflowed in the sweep. A recheck confirmed the shelf now scrolls inside the viewport. The full private-repository, reduced-motion, and WebGL-fallback release matrix remains open. Changes are local.

## First-person mansion and Stage 16 release audit

- Added a shared walkable 3D map spanning eight areas around the Entrance Hall. WASD, arrow-look, drag and touch controls share the same camera. Physical investigation plinths and the room map link back to the existing repository evidence. Walking respects the wall grid and exhibit plinths. The route index remains available if WebGL fails.
- Authored meshes and textures for walnut paneling, masonry, brass fittings, arches, chandeliers, shelves, crypt props, copper instruments and geometric webs. The attached stock reference inspired the overhead pose. No stock image was embedded. Hall and Basement apparitions cling overhead. Other rooms have distinct figures, orientations and positions. No-jump-scare and reduced-motion preferences suppress encounters.
- The restoration demo exercises a labeled fictional closed/open/unknown sequence. The live result remains tied to the selected repository and lights the first-person hall only on verified GitHub closure or merge. The verified live still-open path remains covered by prior checks.
- Desktop browser verification rendered the world, used WASD to reach Clock Tower from the Hall, and used E to open its room. Mobile checks showed eight map links and no viewport overflow at 390 px. The working preview is local.
- Outstanding release checks include authenticated private-repository acceptance, a live PR transition from open to closed while a session is active, a full device and haunt-visibility sweep, a recorded walkthrough and public hosting.

The final local production build, typecheck, and 24 tests passed. Browser verification rendered the final geometry and exercised the labeled restoration fixture. The follow-up live request reached GitHub's anonymous rate limit, so the prior successful live checks were not repeated in this build. Local preview: http://127.0.0.1:3003/.

## First-person-only estate

- All interior routes open the shared first-person mansion. The gate and cinematic introduction still provide repository selection. Evidence opens in contextual dialogs and closing the dialog restores camera control in the same location.
- The floor map uses the actual collision layout and passage positions. Its arrow tracks camera position and heading, and its legend labels the repository evidence in every room. The map can mark a destination, and doubles as the room index when WebGL is unavailable.
- Seven hinged doors animate on approach. Reduced-motion mode opens them without a swing. Room-specific apparitions move between encounter positions with randomized timing, including ceiling crawling and a textured specter. Hauntings pause during map use and investigation, and remain opt-in.
- The production preview was checked with keyboard movement, a tracked map marker, all eight map entries, a 390 px layout, the labeled restoration sequence, and walking through the Clock Tower doorway to open its evidence in place.

## Mouse-look, stairs, and in-world interaction

- A new visit opens the fictional repository directly in the mansion. Repository switching remains available through Return to gate.
- Click the scene for mouse-look. Browsers that decline pointer lock use unlocked mouse movement after the click. Touch drag and keyboard controls remain available.
- Two carpeted staircases lead to the raised Observatory and Clock Tower. The floor plan follows elevation by default, shows a blue location dot and heading, and has manual floor selectors.
- Click marked exhibits to open investigations. The two physical graveyard coffins open their lids and bring up deleted-file memories.
- Added synthesized wind, footsteps, hinges and scare stings. Audio starts after a browser gesture. Encounters use randomized timing and pause while reading, viewing the map, or using reduced motion. Existing mute and no-scare preferences remain respected.
- Browser verification covered direct demo entry, the movable map dot, climbing to the Clock Tower and switching floors, and opening Buried Memories by clicking a coffin.

## Blue torch and room animation audit

- A hand-held blue spotlight follows the first-person camera. Animated skeletal zombies spawn at variable times on walkable floor, approach or grab the player, and can be destroyed by three continuous seconds of centered light. Looking away resets the exposure gauge. A grab stops walking while leaving look controls available.
- Zombie audio and room threats respect mute, no-scare and reduced-motion settings. Maps and evidence pause encounters. Existing wandering apparitions and jumpscares stay on when the player is outside an active zombie encounter.
- The Observatory now places module bodies and their links on a rotating brass orrery with a graduated base. Rotation respects reduced motion and the direct module controls remain usable. Every room displays its evidence purpose in the first-person HUD.
- Production browser audit opened all eight expected demo investigations with no console errors. A randomly spawned zombie was observed in the approach and leg-grab states. A separate spawn was observed reaching Zombie destroyed after sustained aim. Unit coverage checks that interrupted exposure resets and that three continuous seconds cross the defeat threshold.
- The latest browser sweep covered all room panels and shared combat. It did not independently observe a complete randomized ghost and audio cycle in every room.

## Mansion encounter movement
- The white-dress specter selects a side approach, checks the walkable lane, holds briefly and lunges along a world-space path. Zombie spawns vary in bearing, distance and pace. Pursuit accelerates and turns gradually, and gait follows distance actually traveled.
- Typecheck and 11 focused estate and haunting tests passed. Visual timing and perceived intensity still need a local playthrough.

## White Lady and Entrance Hall gallery
Replaced the camera-facing scare portrait with a lit dress, hair and face mesh. Close encounters now hesitate, rush and turn away. Three original landscapes on the east hall wall include an oblique skull and a hollow-face relief. Typecheck and 11 focused tests passed. In-game visual and timing review is pending.

## Flock and stalking angels
Close White Lady encounters disperse into a wing-animated flock. New surface relief and facial geometry detail the Lady and zombie. Two weathered winged statues guard the hall and graveyard, following outside the camera frustum within their room and stopping during calm settings. Typecheck and 11 targeted tests passed. Visual realism, flock timing and statue behavior still need an in-browser check.

## Reference-guided creature revision
Angel eyes now track the camera independently of the frozen statue, with bounded yaw and pitch. Reworked the reaching stone hands, brows and curls, zombie jaw and grasping fingers, and the White Lady's long hair and pleated silhouette. Reference photos served as visual guidance. Typecheck and 11 focused tests passed. Visual resemblance and gaze readability at gameplay distance await browser review.

## Character art, December 4, 2026
Generated three original full-body PNG character studies with ImageGen and saved them in assets/characters for art review before animation.

## Animated character models
Integrated three locally served skinned GLBs reconstructed from the approved single-view artwork. Fronts retain 1024 × 1536 source textures. Side and rear detail is inferred. The angel steps offscreen, the zombie staggers and seizes, and the White Lady drifts through her lunge and bat transition. Verified Three.js decoding and vertex deformation for all four clips, typecheck and 26 tests. Visual acceptance from multiple angles in the running game is pending.

## Entrance Hall angel gallery and audio, December 4
Added five inward-facing wall sentinels per side, independent neck tracking, three original generated oil paintings, a layered ambient score, a zombie spawn sting and a bat-wing burst. Verified independent cloned head bones, typecheck and 26 tests. In-game visual and listening review is pending.

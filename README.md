# GitGraveyard

Every repository has its ghosts.

[Play Git Graveyard](https://git-graveyard.onrender.com/mansion/hall) · [Watch the Kiroween 2026 demo on YouTube](https://youtu.be/L_5JryR5Rtk)

GitGraveyard opens in the Entrance Hall with a labeled fictional repository. Use **Return to gate** to enter a public GitHub URL or choose a repository from a configured GitHub App installation. Selecting a repository takes you to the Entrance Hall. Press **E** near an exhibit to investigate it and use **Room map** to find the other rooms. Room URLs such as `/mansion/library` also open directly in demo mode.

## Roadmap

See [START_HERE.md](START_HERE.md) for the 16-stage 3D roadmap, [UI_UX.md](UI_UX.md) for shared controls and [STATUS.md](STATUS.md) for the verified baseline.

## Local development

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Public GitHub URLs and the demo work without configuration. Anonymous requests share GitHub's per-IP quota and cache successful GitHub responses for 60 seconds. An optional server-only `GITHUB_TOKEN` raises quota for public lookups. Use a read-only token and grant only public access where possible. Token-backed requests are uncached and private repositories are excluded from the public entry point. The browser shows collection errors and can retry individual collections.

On Render, add `GITHUB_TOKEN` in the service’s **Environment** settings to raise the shared quota for public lookups. Use a fine-grained token limited to public repository reads. The fictional demo remains available during rate limits.

## Connect GitHub

1. Register a **GitHub App** and register the exact callback URL, for example http://localhost:3000/api/auth/callback. Leave token expiration enabled. Use a GitHub App for repository-scoped permissions.
2. Give the app **Metadata: Read**, **Contents: Read**, and **Pull requests: Read**. Leave other permissions unset. Install the app on the specific repositories to expose through the picker.
3. Copy `.env.example` to `.env.local`. Set `APP_URL`, `GITHUB_CLIENT_ID`, and `GITHUB_CLIENT_SECRET`. Set `GITHUB_APP_SLUG` to offer the installation link from an empty picker.
4. Generate `SESSION_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Restart the server. For a deployed instance use HTTPS, register the deployed callback, and share the same key across replicas.

GitHub issues an expiring user token after OAuth with state and PKCE. The server encrypts and authenticates that token in an HttpOnly cookie, with Secure enabled for HTTPS. The token stays out of browser JavaScript and API responses. Disconnect clears the local session. Expired sessions require reconnection. Revoke authorization on GitHub to revoke the underlying grant.

## Application layout

- `src/app` contains the landing route and server-only authentication and data endpoints.
- `src/components` contains the shared scenes, playable 3D Graveyard, preferences, environmental audio and repository provider.
- `src/lib` contains GitHub requests, repository models, session cryptography and the demo fixture.
- `.kiro` contains the phase specification and project steering.
- `public/mansion-gate.webp` is the original gate scene. The original `public/mansion-hall.webp` supplies the hall backdrop. The supplied reference images are kept in the local builder kit under `references/` and `stages/`. See [UI_UX.md](UI_UX.md) for design standards.

GitHub paginates branches, commits, contributors, pull requests and authorized repository lists. The Files collection and commit details load when opened. Repository collections are capped at 20 pages. File pagination slices the default branch tree returned by GitHub. Large trees may be marked partial by GitHub and the ledger reports that condition. The selected repository is held in the root React provider and resets on full refresh. The current build includes the exterior, mansion map, eight navigable room scenes, and repository ledger. The Entrance Hall heart reports a provisional index based on loaded branches and open pull requests, with coverage and unknowns visible. The clock records snapshot receipt time and the portraits use the loaded contributors. Two inspectable commit echoes can appear in the hall. Their evidence opens in the shared panel, and the ambient and motion settings apply to the scene. The Branch Graveyard uses branch-tip commit dates to surface possibly stale candidates and can compare a branch with the default branch on demand. It shows partial and unknown coverage when GitHub data is incomplete. Selecting a ritual source saves it in the current repository session for the Chapel’s merge simulation. The Graveyard’s Buried memories action scans up to eight recent default-branch commits for explicit file removals and links evidence to GitHub. Inspect a ghost to open its rotatable WebGL relief. In the 3D Graveyard, drag to look around, use the camera controls to walk or turn, and open coffins to inspect their evidence. The shared floor map and evidence controls provide access when WebGL is unavailable. With scares enabled and reduced motion off, mansion rooms can show randomized apparitions and zombie encounters.

```sh
node --experimental-strip-types --test tests/*.test.mjs
npm run typecheck
npm run build
```

## Advanced investigations and hosting

Use a Node.js host for GitHub data routes. Apply the GitHub App configuration above for authorized private repositories. The Dungeon needs Checks read permission to see private-repository check runs.

The merge ritual requires Git with merge-tree support on the server PATH, a writable temporary directory, and outbound HTTPS to GitHub. It fetches two exact branch tips into a temporary bare repository with history limited to 300 commits per tip. Repositories over 25,000 KiB according to GitHub are outside the simulation limit.

The Basement sends exact npm package names and versions to OSV when you choose Scan lockboxes. Dependency and module scans are bounded and may report partial coverage. Historical mode compares file paths. Restoration checks individual PRs from the original session snapshot.

See TOOL_USAGE.md for visual asset provenance and STATUS.md for verification and remaining work.

## Play the mansion

The manor opens directly in the first-person demo. Click the scene to enable mouse-look and sound, then hold WASD to move. Click a nearby coffin or exhibit to inspect its evidence in place. Arrow-look, drag, and E are also available. The rear stairs lead to the upper-floor Observatory and Clock Tower. Touch users can hold the on-screen movement and look controls. Press M for the floor map, which shows your position and heading and labels the evidence in each room. The map provides direct evidence access when WebGL is unavailable. Doors swing open as you approach. Uncheck No jump scares in Settings to enable the room-specific apparitions, including two encounters above eye level. Reduced motion suppresses those encounters.

The room geometry, procedural surface textures, webs and apparition meshes are original project code. The user-supplied overhead reference was used for pose direction only. The restoration demo is fictional. Live restoration checks PR records from the selected repository and treats inaccessible records as unknown.

A blue torch is always equipped. If a zombie grabs your legs, look down. Keep the beam on it for three uninterrupted seconds. The gauge falls back to zero when the beam leaves the target. No jump scares and Reduce motion disable combat and ghost encounters.

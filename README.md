# GitGraveyard

Every repository has its ghosts.

GitGraveyard opens at the gates of a Victorian mansion. Enter a public GitHub repository, connect a GitHub App installation, or browse the labeled fictional demo. Selecting a repository starts a skippable cinematic entrance. In the Entrance Hall, choose Investigate repository to reopen the repository ledger. Use room doors or the map to travel. Room URLs such as `/mansion/library` also open directly without an active repository. The repository ledger exposes live metadata and five collections for later mansion features.

## Local development

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Public GitHub URLs and the demo work without configuration. Anonymous requests share GitHub's per-IP quota and cache successful GitHub responses for 60 seconds. An optional server-only `GITHUB_TOKEN` raises quota for public lookups. Use a read-only token and grant only public access where possible. Token-backed requests are uncached and private repositories are excluded from the public entry point. The browser shows collection errors and can retry individual collections.

## Connect GitHub

1. Register a **GitHub App** and register the exact callback URL, for example http://localhost:3000/api/auth/callback. Leave token expiration enabled. Use a GitHub App for repository-scoped permissions.
2. Give the app **Metadata: Read**, **Contents: Read**, and **Pull requests: Read**. Leave other permissions unset. Install the app on the specific repositories to expose through the picker.
3. Copy `.env.example` to `.env.local`. Set `APP_URL`, `GITHUB_CLIENT_ID`, and `GITHUB_CLIENT_SECRET`. Set `GITHUB_APP_SLUG` to offer the installation link from an empty picker.
4. Generate `SESSION_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Restart the server. For a deployed instance use HTTPS, register the deployed callback, and share the same key across replicas.

GitHub issues an expiring user token after OAuth with state and PKCE. The server encrypts and authenticates that token in an HttpOnly cookie, with Secure enabled for HTTPS. The token stays out of browser JavaScript and API responses. Disconnect clears the local session. Expired sessions require reconnection. Revoke authorization on GitHub to revoke the underlying grant.

## Application layout

- `src/app` contains the landing route and server-only authentication and data endpoints.
- `src/components` contains the layered 2.5D landing interface, preferences, environmental audio and repository provider.
- `src/lib` contains GitHub requests, repository models, session cryptography and the demo fixture.
- `.kiro` contains the phase specification and project steering.
- `public/mansion-gate.webp` is the original gate scene. The original `public/mansion-hall.webp` supplies the hall backdrop. The supplied reference images are kept in the local builder kit under `references/` and `stages/`. See [UI_UX.md](UI_UX.md) for design standards.

GitHub paginates branches, commits, contributors, pull requests and authorized repository lists. The Files collection and commit details load when opened. Repository collections are capped at 20 pages. File pagination slices the default branch tree returned by GitHub. Large trees may be marked partial by GitHub and the ledger reports that condition. The selected repository is held in the root React provider and resets on full refresh. The current build includes the exterior, cinematic entrance, mansion map, eight navigable room scenes, and repository ledger. The Entrance Hall heart reports a provisional index based on loaded branches and open pull requests, with coverage and unknowns visible. The clock records snapshot receipt time and the portraits use the loaded contributors. Two inspectable commit echoes can appear in the hall. Their evidence opens in the shared panel, and the ambient and motion settings apply to the scene. The Branch Graveyard uses branch-tip commit dates to surface possibly stale candidates and can compare a branch with the default branch on demand. It shows partial and unknown coverage when GitHub data is incomplete. Selecting a ritual source saves it in the current repository session for a later stage.

```sh
node --experimental-strip-types --test tests/*.test.mjs
npm run typecheck
npm run build
```

# GitGraveyard architecture

Keep the Next.js App Router and TypeScript. Use the root repository provider for cross-feature selection. Pass typed repository data through the provider and model modules. Keep future room rendering independent from GitHub requests and analysis. Build playable rooms from shared Three.js scene, camera, and interaction components. Bind world objects, projected controls and the accessible index to stable entity IDs and a common evidence panel. See [START_HERE.md](../../START_HERE.md) and [UI_UX.md](../../UI_UX.md) for planned retrofits and interaction rules.

Keep GitHub access within server-only routes and services. Use a GitHub App configured with read-only Metadata, Contents, and Pull requests. Preserve pagination, classify upstream errors, and keep private responses uncached. Use the explicitly labeled fixture through the demo path. Keep real data sourced from GitHub.

A production environment must supply an HTTPS origin and a stable session encryption key. Full page reload resets repository selection. Model refresh, caching, analysis, and room-specific state as separate concerns when those features are requested.

# GitGraveyard permanent build rules
- Next.js + TypeScript and Node backend. Use shared scene, evidence panel and repo session. For playable rooms, use 3D meshes with accessible controls and graceful non-WebGL fallback. No paid runtime API required.
- Aesthetic: Victorian walnut, brass, amber candles, marble, pale spectral mist; realistic image backgrounds, minimal readable overlays.
- Read-only public GitHub by default. Actions link to GitHub. Server secrets only; fixed trusted hosts, bounded requests, cache, no execution of repository code.
- Separate live, demo, historical and simulation modes. Unknown is not zero. Confirmed Git conflicts are not semantic predictions.
- Accessibility: keyboard navigation, reduced motion, no rapid flashing, mute, skip.
- Use licensed production assets; supplied image/trailer frames are reference only unless rights verified.
- Track genuine tool usage only. Kiro-compatible documentation is not proof of Kiro use.
- Update STATUS.md after verifying each stage. Commit or push only when the user explicitly requests the action.
- Stop at stage boundaries. Keep tests targeted; reserve quota for integration.
- Follow [UI_UX.md](UI_UX.md) and the [phase plan](START_HERE.md). Read the active stage prompt and STATUS.md before editing.
- Use 3D, world-anchored objects as the primary way to access repository features. Reuse camera, hotspot, object index and evidence controls. Use readable HTML for precise evidence and equivalent non-WebGL access.
- Retrofits are planned work. Preserve verified functionality and begin implementation only when the user requests it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

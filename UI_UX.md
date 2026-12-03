# GitGraveyard UI and UX specification

## Art direction
Build a premium Victorian survival horror experience in a full-viewport 2.5D scene. The original mansion hall reference sets the architectural standard through carved dark walnut, aged brass, marble and warm amber practical lighting. Use natural photographic textures, spectral white for apparitions, muted crimson for danger and restrained oxidized green for verified corruption. Keep reference and trailer frames outside the runtime asset pipeline. Track provenance and production rights for each original or licensed asset.

## Shared components and layout
Use a scene backdrop, minimal HUD, contextual investigation panel, and reusable controls. Keep the room visible through a low-opacity scrim while investigating. Anchor the HUD to the safe viewport edges. Show the repository, current location and data mode, plus settings and map access once the map exists. Add room navigation, back and quick travel with the shared mansion shell. Stage 01 is the exterior Gate and exposes repository switching and settings. Future locations appear only when interactive.

Use a single walnut panel treatment with square corners, a thin brass border, consistent inset, and readable body text. Target a 46rem maximum investigation width and 84svh height with internal scrolling. Start with a 0.5rem spacing rhythm, 1.25–1.75rem panel insets, and 44px primary controls. At mobile widths, stack form controls and ensure labels, buttons and long file paths reflow. Do not require horizontal page scrolling. Wide code or diffs can scroll inside their own region.

## Type, color and evidence
Use Cinzel or a compatible period serif for headings, DM Sans or system sans for body text, and system monospace for paths, code, SHAs and diffs. Core colors are walnut #201911, near black #100e0b, brass #d1ad71, parchment #f2e7d3 and muted parchment #c4b7a1. Reserve pale white for spectral effects and subdued crimson and green for evidence-based states. Communicate status with text as well as color. Label records Live, Historical, Simulation or Demo. Treat unknown as a distinct state.

## Interaction and accessibility
Objects respond visibly to hover, keyboard focus and selection. Use standard focus order, clear focus rings, modal focus management and an explicit close control. Pair terse loading, empty and error states with the relevant recovery control. Use confirmation dialogs for consequential actions and tooltips for unfamiliar icon controls. Keep buttons functional and link GitHub mutations to GitHub.

Layer restrained fog, parallax, warm practical light and quiet shadows. Pause scene effects during investigation and never trigger encounters while code or evidence is being read. Honor system reduced motion and provide a persistent motion setting, mute, and a no-jump-scare setting. Later scenes may introduce quiet ambient audio after user interaction. Use native DOM/CSS for the scene and add heavier rendering only when a stage requires it.

## Stage acceptance
Inspect each shipped stage in a browser on desktop and mobile. Check layout overflow, typography, contrast, spacing, keyboard focus, settings, visible control feedback and error recovery. Fix major problems before advancing. Record actual checks and asset limitations in STATUS.md and stop at the requested stage boundary.

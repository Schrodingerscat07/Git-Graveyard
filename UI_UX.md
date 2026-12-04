# GitGraveyard UI and UX specification

## Art direction
Build a premium Victorian survival horror experience in a full-viewport scene. In playable rooms, anchor interactions to real 3D objects and offer an accessible object index alongside pointer and touch controls. The original mansion hall reference sets the architectural standard through carved dark walnut, aged brass, marble and warm amber practical lighting. Use natural photographic textures, spectral white for apparitions, muted crimson for danger and restrained oxidized green for verified corruption. Keep reference and trailer frames outside the runtime asset pipeline. Track provenance and production rights for each original or licensed asset.

## Shared components and layout
Use a scene backdrop, minimal HUD, contextual investigation panel, and reusable controls. Keep the room visible through a low-opacity scrim while investigating. Anchor the HUD to the safe viewport edges. Show the repository, current location and data mode, plus settings and map access once the map exists. Add room navigation, back and quick travel with the shared mansion shell. Stage 01 is the exterior Gate and exposes repository switching and settings. Future locations appear only when interactive.

Use a single walnut panel treatment with square corners, a thin brass border, consistent inset, and readable body text. Target a 46rem maximum investigation width and 84svh height with internal scrolling. Start with a 0.5rem spacing rhythm, 1.25–1.75rem panel insets, and 44px primary controls. At mobile widths, stack form controls and ensure labels, buttons and long file paths reflow. Do not require horizontal page scrolling. Wide code or diffs can scroll inside their own region.

## World interaction and control placement

- Anchor every playable action to an identifiable 3D prop or location. Use full geometry for walking surfaces, architecture and interactable objects. Reserve photo layers for skies, distant atmosphere and other backgrounds. Make nearby geometry respond to lighting, perspective, occlusion and camera movement.
- Keep the HUD clear of projected targets. Put location, repository and data mode in the upper-left safe area. Put map and settings in the upper-right safe area. Group movement and look controls in a bottom safe-area cluster. Place the contextual action prompt near the focused prop, with a bottom prompt available when the projected label would overlap or clip. Keep the accessible object index next to the movement cluster.
- Desktop input supports drag to look, pointer selection and keyboard controls. Provide WASD or arrow movement, a labeled look control, native Tab navigation, Enter or Space to interact and Escape to close or dismiss. Keep identical actions available as visible native buttons. On touch, provide drag to look, explicit movement and turn controls, and tap-to-interact with no hover requirement. Respect browser defaults while users edit forms, read or copy code, and use camera and scroll gestures in the menu separately from the scene.
- Keep projected targets at least 44px, distinguish hover, focus, selected, unavailable and loading states, and give icon controls an accessible name and a visible meaning. Resolve label collisions by prioritizing the focused or nearby object and keeping the rest in the index. Avoid offscreen controls, repeated labels and focus theft from moving objects.
- Open doors, lift coffin lids, pull books and turn clock hands in place. Keep motion short and reversible. Restore focus to the originating object or its index entry when evidence closes. Restore a sensible camera position on Back or quick travel. Keep a reachable exit and an equivalent object action when an object is offscreen, obscured, moving or unavailable to WebGL.

## Evidence and state

Use the room and its objects as the primary interface. Plain 2D tables, card grids and full-page information dumps are not primary room experiences. Give each object one focused investigation panel with the evidence the current task needs. Use semantic text, short structured summaries, source links and selectable diffs when precise reading matters. The object index gives the same operations and evidence without relying on 3D perception. A documented operational fallback remains usable on low-performance devices.

Bind meshes, projected hotspots and fallback controls to the same stable entity ID. Art and animation respond to evidence and scene state. They never manufacture a diagnosis or represent a verified result without a source. Keep Live, Demo, Historical and Simulation visible as the player moves or opens an investigation. Preserve Retry, load coverage, timestamps and incomplete or unknown states near the affected object.

## Type, color and evidence
Use Cinzel or a compatible period serif for headings, DM Sans or system sans for body text, and system monospace for paths, code, SHAs and diffs. Core colors are walnut #201911, near black #100e0b, brass #d1ad71, parchment #f2e7d3 and muted parchment #c4b7a1. Reserve pale white for spectral effects and subdued crimson and green for evidence-based states. Communicate status with text as well as color. Label records Live, Historical, Simulation or Demo. Treat unknown as a distinct state.

## Interaction and accessibility
Objects respond visibly to hover, keyboard focus and selection. Use standard focus order, clear focus rings, modal focus management and an explicit close control. Pair terse loading, empty and error states with the relevant recovery control. Use confirmation dialogs for consequential actions and tooltips for unfamiliar icon controls. Keep buttons functional and link GitHub mutations to GitHub.

Layer restrained fog, parallax, warm practical light and quiet shadows. Pause scene effects during investigation and never trigger encounters while code or evidence is being read. Honor system reduced motion and provide a persistent motion setting, mute, and a no-jump-scare setting. Later scenes may introduce quiet ambient audio after user interaction. Use WebGL for playable room geometry and native controls for evidence, with a backdrop and object index fallback. Keep the Graveyard scenery visible by default and disclose detailed branch records on demand. Random encounters run only with scares enabled, respect motion and visibility settings, and pause while an evidence panel is open.

## Rendering and encounter constraints

Use one shared scene contract, load the active room and its visible assets on demand, and reuse instanced or pooled props where appropriate. Bound render resolution, actor counts and expensive effects. Profile on desktop and mobile, include reduced-motion and lower-quality paths, and dispose of assets, listeners and timers on room exit.

Randomize only permitted encounter timing, position or direction, with cooldown and non-repeat rules. Maintain focus, critical navigation, visual legibility and evidence identity across movement. Mute by default, avoid flashing and abrupt volume changes, respect hidden tabs and settings, and suppress scares while interacting with evidence. Keep Escape and reduced-motion behavior predictable.

## Stage acceptance

Before each stage is considered verified, inspect desktop and mobile with the stage references in view. Check geometry, depth, scale, material continuity and in-world feedback. Operate each primary action by pointer, touch and keyboard, and confirm identical evidence through the object index and non-WebGL fallback. Check label projection, safe areas, overflow, contrast, focus return, controls under reduced motion, and scene navigation. Exercise loading, unavailable and partial data, and distinguish live from demo. Verify the stage-specific acceptance checks and relevant builds and tests. Fix meaningful issues before advancing, and record what was actually verified in STATUS.md.

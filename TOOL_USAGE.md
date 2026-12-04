# Actual tool usage log
This log documents GitGraveyard’s development tools, workflows, and verification.

## Kiro development workflow

The project’s development notes describe how Kiro supported planning, implementation, and testing.

- **Kiro Specs** organized requirements, design, and implementation tasks for the mansion entrance, GitHub connection, and demo mode. The [landing foundation spec](.kiro/specs/landing-foundation/) consists of three documents.
- **Kiro Steering** supplied guidelines on Next.js architecture, repository state, and the mansion’s visual direction. The repository contains an [architecture guide](.kiro/steering/architecture.md) and a [visual direction guide](.kiro/steering/visual-direction.md).
- **Kiro IDE and CLI** supported tracing branch selection from the Graveyard to the Chapel, modifying routes, and running tests.
- **Custom agents** reviewed how the app displays repository evidence, including whether missing GitHub values appeared as zero and whether the app labeled pending pull requests as mergeable.
- **Hooks** ran focused haunting tests when zombie spawn timing or torch behavior changed.
- **GitHub MCP** helped development agents inspect pull requests and repository data while debugging the Chapel. The running application uses the GitHub REST API.
- **Property-based testing** was explored for torch movement and exposure timing. The repository contains tests for individual scenarios. Generated property-based checks remain unverified.
- **Powers** informed the design of reusable GitHub investigation workflows that combine MCP access with instructions for tracing evidence across rooms.

## 2026-12-04 · Stage 01
- Codex integrated the builder kit, updated AGENTS.md and authored UI_UX.md, updated the Next.js UI and GitHub services, and recorded results in STATUS.md.
- Built-in ImageGen produced public/mansion-gate.webp after WebP encoding. Inputs were the three reference images in stages/01-landing-github.
- Browser checks covered two public repositories, invalid URL and GitHub 404 feedback, lazy trees and commit details, demo, keyboard settings, settings persistence, and desktop/mobile screenshots. Build and TypeScript checks passed. No Kiro runtime was used.

### Original gate artwork prompt

Create a brand new original photorealistic cinematic landscape background plate for GitGraveyard, exterior only. Reference 1 is the original Victorian mansion hall: translate its formal proportions, arched architecture and restrained warm amber lamps into the new exterior. Reference 2 shows the warm brass versus soft black contrast of the overlay that will be added separately. Reference 3 informs only suspense and title placement; do not draw its sprites or text. Wide landscape 16:9, camera centered just outside opened wrought-iron gates at night, view of a richly detailed Victorian Gothic mansion with slate gables, mullioned windows and a warm arched front door. Moonlit storm clouds, bare branches across upper corners, sparse warm glowing windows, cold mist over wet dark paths. Keep roof and center gable visible in the center third for portrait cropping, upper half readable, bottom third shadowed for interface legibility. Authentic material detail and practical light, premium live-action survival horror art direction. Image only, no UI, lettering, people, graphics, logos or watermarks.

## Stage 02 · Cinematic entrance

- Codex reused the Stage 01 gate, repository session and investigation panel to build and verify the entrance and hall arrival.
- Built-in ImageGen produced the hall background from the three Stage 02 references. The encoded runtime asset is public/mansion-hall.webp.
- Browser checks covered keyboard skip, timed completion, reduced motion, live and demo session continuity, and desktop/mobile layout. No Kiro runtime was used.

### Original hall artwork prompt

Create an original photorealistic 16:9 environment plate for GitGraveyard’s Victorian entrance hall, filmed from the newly opened front doors at eye level. Image 1 is architectural direction: dark carved walnut, brass candle fixtures, marble flooring, imposing stairs and tall arch. Design a distinct believable floor plan with a broad staircase straight ahead splitting into a gallery, tall arched passage on the left, carved console on the right and a small antique clock, compatible with the Gothic exterior. Image 2 guides the quiet haunted atmosphere and left-right visual balance; image 3 guides restrained amber highlights against deep shadow and clear foreground for a separately coded control panel. Warm candlelight and cold moonlight from high windows, fine architectural detail, dark readable corners, centered stairs for narrow crops, lower third clear for interface. Cinematic live-action gothic horror, subtle dust, believable practical lighting. Empty environment, no people, spirits, text, UI, or watermark.

## Stage 03 · Shared mansion shell

- Codex reviewed the three Stage 03 references, then reused the existing original gate and hall images for the scene shell and themed room crops. CSS supplies the room foregrounds and depth. No new generated images or Kiro runtime were used.
- Browser checks covered keyboard door and return navigation, map quick travel, browser Back, direct links, unknown room handling, live and demo session continuity, and desktop/mobile screenshots. Build and TypeScript checks passed.

## Stage 04 · Main Hall health

- Codex reviewed the three Stage 04 reference images and reused the original project hall scene and panel treatments. No new generated images or Kiro runtime were used.
- Browser verification covered two live repositories with different health indices, evidence coverage, the snapshot clock, contributor portraits, the demo, map navigation, and desktop/mobile screenshots. Four focused health tests, the build, and typecheck passed.

## Stage 05 · Reusable ghost system

- Codex reviewed the three Stage 05 references and created the original inline SVG silhouette, CSS motion and evidence integration. No image generation or Kiro runtime was used.
- Browser verification covered ambient and actionable animations, both demo echoes, live commit identity, settings, keyboard activation, desktop and mobile. Six focused tests, build and typecheck passed.

## Stage 06 · Branch Graveyard

- Codex reviewed the three Stage 06 references and reused the mansion scene, SVG ghosts and investigation panel. No image generation or Kiro runtime was used.
- Live comparison matched GitHub's REST API. Desktop and mobile checks covered inspection, demo, threshold and source selection. Anonymous quota limited the large live repository to one page, and a focused fixture verified successful page merging. Ten tests, build and typecheck passed.

## Stage 07 · Haunted tombstones

- Codex reviewed the three Stage 07 references and built original CSS tombstones in the existing investigation panel. No generated images or Kiro runtime were used.
- Verified both fictional tombstones, keyboard focus restoration and desktop/mobile layouts. Confirmed the known README.md deletion's full SHA from its public GitHub patch. The local live scan returned 429, and a focused test covered the known deletion record. Fourteen tests, the production build and typecheck passed.

## Post–Stage 07 · Graveyard and ghost refinement

- Used built-in ImageGen with the user’s ghost and doorway references and the project’s mansion-gate artwork. Encoded runtime stills as WebP. Built the rotatable GLB relief in scripts/build-ghost-model.mjs and verified it in the browser.
- Public artwork files are public/branch-graveyard.webp, public/spectres/manor-ghost.webp, public/spectres/manor-ghost.glb, and public/spectres/doorway-encounter.webp. The input references remain local. No Kiro runtime was used.

### Graveyard artwork prompt
Create an original photorealistic wide cinematic Victorian graveyard exterior for the same GitGraveyard estate as the mansion reference. Eye-level looking across crooked moss-covered gravestones, wet uneven cobblestones and wrought iron fencing, mansion gables partly visible in the background behind a low drifting pall of fog. Warm amber lanterns tucked at edges, moonlit blue grey stones, overgrown ivy, black bare trees, carved stone, no people or ghosts. Stage the foreground graves strongly at left and right, leave an understated open center and dark lower region for a compact overlay; immersive premium live-action horror, landscape 16:9, no lettering, UI, watermarks or cartoon style.

### Ghost artwork prompt
Create a high-detail photorealistic game character cutout of the supplied fictional Victorian ghost, same visible signature features: full-length straight-on floating woman, ashen blue-grey skin, tiny luminous amber eyes, long black loose hair spread outward in individual ribbons, long worn ivory lace nightdress with dark red ribbon tie and frayed layered skirt, bare hands relaxed at sides. Pale cool front light and restrained muted crimson edge light. Entire head, hair, arms and hem in frame, central standing pose, tall portrait, clean transparent alpha around character and hair with no corridor, no ground, no surface under or behind her, no typography. Real hair, fabric and anatomy, cinematic survival horror game rendering, keep frayed hem legible.

### Doorway encounter artwork prompt
Create original photorealistic wide cinematic jump scare frame inspired by the reference. A gaunt ghost with a single wet pale eye, long dark hair rim-lit silver by cold light from behind and an elongated weathered hand with dark pointed nails curls around a rough dark Victorian walnut doorway. Use an original slightly oblique camera angle, door dividing frame slightly left of center, ghost face near the vertical center and near lens, unsettling realistic skin, subdued fog and textured dark wall. Strong shadow detail, cold spectral rim, absolutely no gore, text, watermark, or graphic overlays.

## Walkable mansion materials

Architecture, webs, investigator plinths, and the new apparition meshes and procedural textures were built in project code using Three.js. The supplied watermarked overhead image informed the ceiling apparition's posing and was not copied into the runtime assets.

## Blue torch and skeletal zombie

The zombie silhouette, exposed ribs and ragged clothing were interpreted from the supplied reference with original articulated Three.js geometry. The source image is not a runtime asset. The torch, updated orrery and encounter sounds are generated in project code.

# GitGraveyard development plan

GitGraveyard is a playable 3D Victorian horror mansion. Visitors enter through the gates, navigate rooms and interact with objects that represent repository evidence. Doors, locks, clocks, books, coffins, portraits and apparitions belong in world space. Exact values, GitHub links, forms and code remain readable through contextual controls.

Read [AGENTS.md](AGENTS.md), [UI_UX.md](UI_UX.md), [STATUS.md](STATUS.md) and the selected stage prompt before implementing. Use the stage reference images for materials, architecture, framing and mood. Ship original or licensed production assets and record their provenance.

## Baseline and sequencing

The Graveyard is already a playable WebGL scene with coffins, a movable camera and roaming branch echoes. Other room routes still have layered backdrops. Preserve the behavior and evidence from completed stages, and retrofit their presentation only when execution resumes. [STATUS.md](STATUS.md) is the implementation record.

When work resumes, review Stage 03 first as the shared-room foundation. Use the working Graveyard as the reference for object access and extract only the reusable pieces needed to give the next room the same controls. Retrofit the Gate, entrance and Hall in targeted passes against Stages 01–05. Carry the existing Graveyard and memory implementation through its polish checks in Stages 06–07. Start Stage 08 only when the Dungeon can use the shared scene, input, evidence, and fallback patterns. Continue in order when requested, and stop after each authorized stage.

Treat estimates as provisional until geometry, assets, accessibility verification and deployment requirements for the active stage are understood.

## Phase I · Establish the mansion

1. [Stage 01 · Manor Gate and GitHub](stages/01-landing-github/PROMPT.md) — 3D gate and interactive entry objects.
2. [Stage 02 · Cinematic entrance](stages/02-intro/PROMPT.md) — traversable 3D approach and threshold, with the supplied doorway frame and an accessible skip.
3. [Stage 03 · Shared mansion shell](stages/03-mansion/PROMPT.md) — camera, navigation, room registry, interactable geometry, object index and evidence surface.
4. [Stage 04 · Main Hall health](stages/04-health/PROMPT.md) — physical heart, clock and portraits with evidence-led lighting.
5. [Stage 05 · Reusable ghost system](stages/05-ghosts/PROMPT.md) — roaming spectral meshes with stable entity bindings.

## Phase II · Investigate the evidence

6. [Stage 06 · Branch Graveyard](stages/06-graveyard/PROMPT.md) — inspect branch echoes and select a ritual source.
7. [Stage 07 · Haunted tombstones](stages/07-memories/PROMPT.md) — open coffins in place and read their removal history.
8. [Stage 08 · Stale PR Dungeon](stages/08-dungeon/PROMPT.md) — investigate prisoners, cell doors and verified chain restraints.
9. [Stage 09 · Cursed dependencies](stages/09-basement/PROMPT.md) — inspect artifacts with exact-version advisory evidence.
10. [Stage 10 · Living commit books](stages/10-library/PROMPT.md) — explore shelves and open commit volumes.

## Phase III · Simulate and explore history

11. [Stage 11 · Stone Watchers](stages/11-chapel/PROMPT.md) — embodied guardians behave according to observation and verified conflict evidence.
12. [Stage 12 · Forbidden Merge Ritual](stages/12-merge-ritual/PROMPT.md) — set the source and target at a 3D altar and show isolated Git simulation results.
13. [Stage 13 · Dependency Observatory](stages/13-observatory/PROMPT.md) — inspect a 3D constellation of modules and possible downstream effects.
14. [Stage 14 · Repository Time Machine](stages/14-clock-tower/PROMPT.md) — turn the clock and explore evidence at real commit snapshots.

## Phase IV · Guide, resolve and ship

15. [Stage 15 · Guide and contextual scares](stages/15-necromancer/PROMPT.md) — in-world guide, varied encounter locations and timing, persistent accessibility settings.
16. [Stage 16 · Resurrection and release](stages/16-resurrection/PROMPT.md) — verified state changes transform the mansion, followed by performance, accessibility and deployment checks.

Use GitHub read-only by default. Preserve live, demo, historical and simulation labels and show missing or incomplete coverage. See [KIRO_OPTIONAL.md](KIRO_OPTIONAL.md) for honest tool-use reporting.

'use client';

import { useEffect, useRef, useState } from 'react';
import * as T from 'three';
import { canWalk, exhibits, groundElevation, roomAt } from '@/lib/mansion-floor';
import { findRoom, rooms, type RoomId } from '@/lib/rooms';
import { evidence, ExplorerMap, type PlayerPosition } from './explorer-map';
import { buildMansion } from './mansion-architecture';
import { createMansionAudio } from './mansion-audio';
import { buildTorchDefense, type DefenseStatus } from './mansion-torch';
import { mountCreature } from './creature-model';
import { buildAngels, buildFlock } from './mansion-creatures';
import { makeApparition } from './mansion-apparition';
import { disposeScene } from './graveyard-geometry';

type Command = 'w' | 'a' | 's' | 'd' | 'left' | 'right' | 'up' | 'down';
type Controls = { start: (key: Command) => void; stop: (key: Command) => void };

const bindings: Record<string, Command> = {
  KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd',
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right'
};
const touchControls: [Command, string, string][] = [
  ['w', 'Forward', '↑'], ['a', 'Strafe left', '←'], ['s', 'Back', '↓'], ['d', 'Strafe right', '→'],
  ['left', 'Turn left', '↶'], ['right', 'Turn right', '↷'], ['up', 'Look up', '⌃'], ['down', 'Look down', '⌄']
];

export function MansionExplorer({ startRoom, reduced, noScares, restored, paused, muted, repository, onSettings, onLeave, onInspect }: {
  startRoom: RoomId; reduced: boolean; noScares: boolean; restored: boolean; paused: boolean; muted: boolean; repository: string; onSettings: () => void; onLeave: () => void; onInspect: (room: RoomId, memory?: boolean) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const commands = useRef<Controls | null>(null);
  const interaction = useRef<HTMLButtonElement>(null);
  const callbacks = useRef({ noScares, reduced, paused, muted, restored, onSettings, onInspect });
  const [location, setLocation] = useState(startRoom);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [map, showMap] = useState(false);
  const [defense, setDefense] = useState<DefenseStatus>({ stage: 'idle', percent: 0 });

  const [position, setPosition] = useState<PlayerPosition>({ x: exhibits[startRoom][0], z: exhibits[startRoom][1] + 2.8, yaw: 0, elevation: groundElevation(exhibits[startRoom][0], exhibits[startRoom][1]) });
  const [destination, setDestination] = useState<RoomId>();
  const mapVisible = useRef(false);
  useEffect(() => { callbacks.current = { noScares, reduced, paused, muted, restored, onSettings, onInspect }; },
    [noScares, reduced, paused, muted, restored, onSettings, onInspect]);
  useEffect(() => { mapVisible.current = map; }, [map]);

  function toggleMap() {
    showMap(value => !value);
    host.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    container.focus({ preventScroll: true });
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
    catch { setFailed(true); return; }

    const scene = new T.Scene();
    scene.background = new T.Color('#161514');
    scene.fog = new T.FogExp2('#161514', .038);
    const camera = new T.PerspectiveCamera(68, 1, .06, 75);
    camera.rotation.order = 'YXZ';
    const [startX, startZ] = exhibits[startRoom];
    camera.position.set(startRoom === 'hall' ? 0 : startX, 1.65 + groundElevation(startX, startZ), startRoom === 'hall' ? 10 : startZ + 2.8);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.append(renderer.domElement);

    const { doors, targets } = buildMansion(scene);
    scene.add(new T.HemisphereLight('#a9b8c3', '#301e15', 1.55));
    const lamp = new T.PointLight('#ffc083', 11.5, 11, 1.85);
    scene.add(lamp);
    const roomGlow = new T.PointLight('#ffb571', 25, 12, 1.75);
    scene.add(roomGlow);

    const ghosts = new Map(rooms.map(room => [room.id, makeApparition(room.id)]));
    for (const ghost of ghosts.values()) {
      ghost.visible = false;
      scene.add(ghost);
    }
    const modelLife = new AbortController();
    const visitor = makeApparition('graveyard', true);
    visitor.scale.setScalar(1.16);
    scene.add(visitor);
    const drift = mountCreature(visitor, "white-lady", modelLife.signal, -.89);
    const angels = buildAngels(scene, modelLife.signal);
    const flock = buildFlock(scene);
    visitor.visible = false;
    let hasVisitor = false;
    const ray = new T.Raycaster();
    ray.far = 3.6;
    const clickPoint = new T.Vector2();
    const direction = new T.Vector3();
    const closeGhost = new T.Vector3();
    const meshes = [...targets.keys()];
    let audio: ReturnType<typeof createMansionAudio> | undefined;
    const torch = buildTorchDefense(scene, camera, setDefense, sound => audio?.sound(sound), modelLife.signal);
    let nextStep = 0;
    let nextScare = performance.now() + 7000 + Math.random() * 7500;
    const scareStart = new T.Vector3();
    let scareUntil = 0;
    let batsHeard = false;
    let hesitation = 0;
    let rush = 0;
    let scareBegan = 0;

    function enableAudio() {
      if (callbacks.current.muted || !window.AudioContext) return;
      try {
        audio ??= createMansionAudio();
        audio.resume();
      } catch {
        // Exploration runs without audio when the platform denies playback.
      }
    }

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let zone = startRoom;
    let inReach = false;
    const enteredAt = performance.now();
    let hauntAt = enteredAt + 4700 + Math.random() * 4800;
    let hauntUntil = 0;
    let hauntStarted = 0;
    const hauntOrigin = new T.Vector3();
    const hauntTarget = new T.Vector3();
    let lastMapUpdate = 0;
    let wasPaused = false;
    let lastPlacement = -1;
    let yaw = 0;
    let pitch = 0;
    let frame = 0;
    let previous = performance.now();
    let contextLost = false;
    let freeLook = false;
    const held = new Set<Command>();
    const velocity = new T.Vector2();
    let drag: { id: number; x: number; y: number; moved: boolean } | undefined;

    function resize() {
      if (!container || !container.clientWidth || !container.clientHeight) return;
      renderer.setSize(container.clientWidth, container.clientHeight);
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    setReady(true);
    commands.current = { start: key => { enableAudio(); held.add(key); }, stop: key => held.delete(key) };

    function inspect() {
      if (inReach && !mapVisible.current && !callbacks.current.paused) callbacks.current.onInspect(zone);
    }
    function clickObject(event: PointerEvent) {
      if (callbacks.current.paused || mapVisible.current) return false;
      const bounds = renderer.domElement.getBoundingClientRect();
      const locked = document.pointerLockElement === container;
      clickPoint.set(locked ? 0 : (event.clientX - bounds.left) / bounds.width * 2 - 1,
        locked ? 0 : 1 - (event.clientY - bounds.top) / bounds.height * 2);
      ray.setFromCamera(clickPoint, camera);
      for (const hit of ray.intersectObjects(meshes, true)) {
        let object: T.Object3D | null = hit.object;
        while (object && !targets.has(object)) object = object.parent;
        const target = object && targets.get(object);
        if (!target || target.room !== zone) continue;
        if (target.lid) {
          target.lid.userData.open = true;
          audio?.sound('door');
        }
        callbacks.current.onInspect(target.room, target.memory);
        return true;
      }
      return false;
    }

    function keyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target !== container) return;
      const key = bindings[event.code];
      if (key) {
        event.preventDefault();
        if (!held.has(key)) advance(1 / 18, new Set([key]));
        held.add(key);
      }
      if (event.code === 'KeyE' || event.code === 'Enter') { event.preventDefault(); inspect(); }
      if (event.code === 'KeyM') { event.preventDefault(); if (document.pointerLockElement) document.exitPointerLock(); showMap(value => !value); }
      if (event.code === 'Escape') { event.preventDefault(); freeLook = false; if (mapVisible.current) showMap(false); else callbacks.current.onSettings(); }
    }
    function keyUp(event: KeyboardEvent) {
      const key = bindings[event.code];
      if (key) held.delete(key);
    }
    function clear() { held.clear(); if (document.hidden) audio?.mute(true); }
    function dragStart(event: PointerEvent) {
      if (event.button !== 0) return;
      enableAudio();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      container?.focus({ preventScroll: true });
      container?.setPointerCapture(event.pointerId);
    }
    function dragMove(event: PointerEvent) {
      if (drag?.id !== event.pointerId) {
        if (freeLook && event.pointerType === 'mouse' && !mapVisible.current && !callbacks.current.paused &&
            document.pointerLockElement !== container) {
          yaw -= event.movementX * .0025;
          pitch -= event.movementY * .0025;
        }
        return;
      }
      if (document.pointerLockElement === container) return;
      drag.moved ||= Math.abs(event.clientX - drag.x) + Math.abs(event.clientY - drag.y) > 2;
      yaw -= (event.clientX - drag.x) * .004;
      pitch -= (event.clientY - drag.y) * .004;
      drag.x = event.clientX;
      drag.y = event.clientY;
    }
    function dragEnd() { drag = undefined; }
    function release(event: PointerEvent) {
      if (!drag || drag.moved || clickObject(event) || event.pointerType !== 'mouse' || mapVisible.current) return;
      freeLook = true;
      if (document.pointerLockElement !== container) {
        try { void container?.requestPointerLock?.()?.catch(() => {}); } catch {}
      }
    }
    function mouseLook(event: MouseEvent) {
      if (document.pointerLockElement !== container || callbacks.current.paused) return;
      yaw -= event.movementX * .0025;
      pitch -= event.movementY * .0025;
    }
    function lost(event: Event) {
      event.preventDefault();
      contextLost = true;
      clear();
      setFailed(true);
    }

    container.addEventListener('keydown', keyDown);
    container.addEventListener('blur', clear);
    container.addEventListener('pointerdown', dragStart);
    container.addEventListener('pointermove', dragMove);
    container.addEventListener('pointerup', release);
    document.addEventListener('mousemove', mouseLook);
    container.addEventListener('lostpointercapture', dragEnd);
    renderer.domElement.addEventListener('webglcontextlost', lost);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);

    function advance(dt: number, keys: ReadonlySet<Command>) {
      yaw += (Number(keys.has('left')) - Number(keys.has('right'))) * dt * 1.45;
      pitch = T.MathUtils.clamp(pitch + (Number(keys.has('up')) - Number(keys.has('down'))) * dt * 1.2, -1.43, 1.43);
      camera.rotation.set(pitch, yaw, 0);
      const forward = Number(keys.has('w')) - Number(keys.has('s'));
      const strafe = Number(keys.has('d')) - Number(keys.has('a'));
      if (torch.grabbed()) return;
      velocity.set(-Math.sin(yaw) * forward + Math.cos(yaw) * strafe, -Math.cos(yaw) * forward - Math.sin(yaw) * strafe);
      if (velocity.lengthSq() > 0) {
        velocity.normalize().multiplyScalar(dt * 3.65);
        if (canWalk(camera.position.x + velocity.x, camera.position.z)) camera.position.x += velocity.x;
        if (canWalk(camera.position.x, camera.position.z + velocity.y)) camera.position.z += velocity.y;
      }

    }

    function animate(now: number) {
      if (contextLost) return;
      frame = requestAnimationFrame(animate);
      const dt = Math.min((now - previous) / 1000, .05);
      previous = now;
      if (document.hidden) return;

      const state = callbacks.current;
      if (state.paused) {
        freeLook = false;
        held.clear();
        if (document.pointerLockElement === container) document.exitPointerLock();
      }
      audio?.mute(state.muted || state.paused || document.hidden || mapVisible.current);
      const oldX = camera.position.x;
      const oldZ = camera.position.z;
      if (wasPaused && !state.paused) container?.focus({ preventScroll: true });
      wasPaused = state.paused;
      if (!state.paused) advance(dt, held);
      const elevation = groundElevation(camera.position.x, camera.position.z);
      camera.position.y = T.MathUtils.damp(camera.position.y, elevation + 1.65, 13, dt);
      if (now >= nextStep && Math.hypot(camera.position.x - oldX, camera.position.z - oldZ) > .006) {
        audio?.sound('step');
        nextStep = now + 330;
      }

      for (const target of targets.values()) {
        const lid = target.lid;
        if (lid?.userData.open) lid.rotation.z = state.reduced || motion.matches ? 1 : T.MathUtils.damp(lid.rotation.z, 1, 8, dt);
      }
      for (const door of doors) {
        const distance = Math.hypot(camera.position.x - door.x, camera.position.z - door.z);
        const goal = distance < 3.7 ? -Math.PI * .51 : 0;
        if (goal !== 0 && Math.abs(door.leaf.rotation.y) < .001 && !state.paused) audio?.sound('door');
        door.leaf.rotation.y = state.reduced || motion.matches ? goal : T.MathUtils.damp(door.leaf.rotation.y, goal, 7, dt);
      }
      if (now - lastMapUpdate > 75 && mapVisible.current) {
        setPosition({ x: camera.position.x, z: camera.position.z, yaw, elevation });
        lastMapUpdate = now;
      }

      const nextZone = roomAt(camera.position.x, camera.position.z) ?? zone;
      if (nextZone !== zone) {
        ghosts.get(zone)!.visible = false;
        zone = nextZone;
        setLocation(zone);
        hauntAt = now + 3400 + Math.random() * 9500;
        hauntUntil = 0;
      }
      const [x, z] = exhibits[zone];
      const reach = Math.hypot(camera.position.x - x, camera.position.z - z) < 3;
      if (reach !== inReach) { inReach = reach; setNear(reach); }
      lamp.position.copy(camera.position);
      lamp.position.y += .28;
      roomGlow.position.set(x, groundElevation(x, z) + 2.45, z);
      roomGlow.intensity = zone === 'hall' && state.restored ? 44 : 25;
      roomGlow.color.set(zone === 'graveyard' || zone === 'observatory' ? '#9eb9ce' : '#ffb571');

      const ghost = ghosts.get(zone)!;
      torch.frame(now, dt, zone, state.noScares || state.reduced || motion.matches, state.paused || mapVisible.current);
      const calm = state.noScares || state.reduced || state.paused || motion.matches || mapVisible.current || torch.active();
      if (calm) {
        hauntUntil = 0;
        hauntAt = now + 3200 + Math.random() * 4900;
      }
      if (!calm && now >= hauntAt) {
        const placement = (lastPlacement + 1 + Math.floor(Math.random() * 2) + 3) % 3;
        lastPlacement = placement;
        const side = placement === 0 ? -1 : 1;
        const offset = placement === 2 ? 1.7 : -2.3;
        ghost.rotation.set(0, .1, 0);
        ghost.position.set(x + side * 2.15, 1.2, z + offset);
        if (zone === 'hall' || zone === 'basement') {
          ghost.position.set(x + side * 1.15, 3.72, z + offset);
          ghost.rotation.set(Math.PI / 2, 0, side * .35);
        } else if (zone === 'clock-tower' || zone === 'dungeon') {
          ghost.position.y = 2.85;
          ghost.rotation.z = zone === 'clock-tower' ? Math.PI : side * .33;
        } else if (zone === 'observatory') ghost.position.y = 2.55;
        else if (zone === 'chapel') { ghost.position.y = .92; ghost.rotation.y = -Math.PI / 2; }
        ghost.position.y += groundElevation(ghost.position.x, ghost.position.z);
        hauntOrigin.copy(ghost.position);
        hauntTarget.copy(ghost.position);
        hauntTarget.x = x - side * 1.7;
        hauntTarget.z = z - offset * .71;
        if (zone !== 'hall' && zone !== 'basement') {
          const approach = Math.random() < .34 && roomAt(camera.position.x, camera.position.z) === zone &&
            Math.hypot(camera.position.x - x, camera.position.z - z) < 3.9;
          if (approach) {
            hauntTarget.x = T.MathUtils.lerp(x, camera.position.x, .62);
            hauntTarget.z = T.MathUtils.lerp(z, camera.position.z, .62);
          }
          ghost.rotation.y = Math.atan2(camera.position.x - ghost.position.x, camera.position.z - ghost.position.z);
        }
        hasVisitor = zone !== 'hall' && zone !== 'basement' && Math.random() < .46;
        hauntStarted = now;
        hauntUntil = now + 3900 + Math.random() * 2800;
        hauntAt = hauntUntil + 4500 + Math.random() * 8500;
      }
      const active = !calm && now < hauntUntil;
      ghost.visible = active && !hasVisitor;
      visitor.visible = active && hasVisitor;
      if (visitor.visible) {
        visitor.traverse(part => { if (part instanceof T.Mesh) part.material.opacity = .97; });
        const progress = T.MathUtils.smoothstep(now, hauntStarted, hauntUntil);
        visitor.position.lerpVectors(hauntOrigin, hauntTarget, progress);
        visitor.position.y = Math.max(visitor.position.y, groundElevation(visitor.position.x, visitor.position.z) + 1.28);
        visitor.rotation.set(0, Math.atan2(hauntTarget.x - hauntOrigin.x, hauntTarget.z - hauntOrigin.z), 0);

      }
      if (ghost.visible) {
        const progress = T.MathUtils.smoothstep(now, hauntStarted, hauntUntil);
        ghost.position.lerpVectors(hauntOrigin, hauntTarget, progress);
        ghost.position.y += Math.sin((now - hauntStarted) / 290) * .035;
      }
      if (calm) {
        scareUntil = 0;
        if (now >= nextScare) nextScare = now + 4200 + Math.random() * 6200;
      } else if (now >= nextScare) {
        camera.getWorldDirection(direction);
        const side = Math.random() < .5 ? -1 : 1;
        const angle = Math.atan2(direction.x, direction.z) + side * (.22 + Math.random() * .36);
        closeGhost.set(Math.sin(angle), 0, Math.cos(angle));
        scareStart.copy(camera.position).addScaledVector(closeGhost, 2.5 + Math.random() * .7);
        closeGhost.multiplyScalar(1.35).add(camera.position);
        const clearApproach = [0, .2, .4, .6, .8, 1].every(t =>
          canWalk(T.MathUtils.lerp(scareStart.x, closeGhost.x, t), T.MathUtils.lerp(scareStart.z, closeGhost.z, t)));
        if (clearApproach && Math.abs(direction.y) < .73) {
          hesitation = 300 + Math.random() * 700;
          rush = 420 + Math.random() * 350;
          scareBegan = now;
          batsHeard = false;
          scareUntil = now + hesitation + rush + 1450;
          hauntUntil = 0;
          hauntAt = scareUntil + 3500 + Math.random() * 6000;
          nextScare = now + 10000 + Math.random() * 9500;
          audio?.sound('scare');
        } else nextScare = now + 2300 + Math.random() * 2700;
      }
      if (!calm && now < scareUntil) {
        visitor.visible = true;
        const age = now - scareBegan;
        const advance = T.MathUtils.smootherstep(age, hesitation, hesitation + rush);
        const retreat = T.MathUtils.smootherstep(age, hesitation + rush + 150, scareUntil - scareBegan);
        visitor.position.lerpVectors(scareStart, closeGhost, advance);
        const footfall = Math.sin(advance * Math.PI * 3 + retreat * Math.PI * 4);
        visitor.position.y = groundElevation(visitor.position.x, visitor.position.z) + 1.04 + .034 * Math.abs(footfall);
        visitor.rotation.set(.12 * Math.sin(advance * Math.PI), Math.atan2(closeGhost.x - scareStart.x,
          closeGhost.z - scareStart.z), .032 * footfall);
        const visibility = Math.min(1, age / 220, 1 - T.MathUtils.smoothstep(age, hesitation + rush + 150, hesitation + rush + 530));
        visitor.traverse(part => {
          if (part instanceof T.Mesh) {
            part.material.transparent = true;
            part.material.opacity = visibility;
          }
        });
      }
      if (visitor.visible && !calm) drift("Drift", dt);
      if (!calm && !batsHeard && now < scareUntil && now > scareBegan + hesitation + rush + 150) {
        batsHeard = true;
        audio?.sound('bats');
      }
      flock(visitor.position, calm || now >= scareUntil ? -1 : (now - scareBegan - hesitation - rush - 150) / 1000);
      angels(camera, dt, calm || document.hidden);
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(animate);
    return () => {
      modelLife.abort();
      cancelAnimationFrame(frame);
      commands.current = null;
      observer.disconnect();
      container.removeEventListener('keydown', keyDown);
      container.removeEventListener('blur', clear);
      container.removeEventListener('pointerdown', dragStart);
      container.removeEventListener('pointermove', dragMove);
      container.removeEventListener('pointerup', release);
      document.removeEventListener('mousemove', mouseLook);
      if (document.pointerLockElement === container) document.exitPointerLock();
      audio?.dispose();
      container.removeEventListener('lostpointercapture', dragEnd);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', clear);
      scene.traverse(object => {
        if (object instanceof T.LineSegments) { object.geometry.dispose(); object.material.dispose(); }
      });
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [startRoom]);

  const room = findRoom(location)!;
  return <section className="mansion-explorer" aria-label="First-person mansion exploration"
    onKeyDown={event => { if (event.key === 'Escape' && map) showMap(false); }}>
    <div className="explorer-view" ref={host} tabIndex={0} aria-label="Mansion view. WASD to walk. Arrow keys to look. E to investigate." />
    {!ready && !failed && <p className="explorer-loading" role="status">Preparing the mansion…</p>}
    <header className="explorer-hud">
      <div><span title={repository}>{repository}</span><h1 aria-live="polite">{room.name}</h1><span className="room-evidence-label">{evidence[location]}</span></div>
      <div className="explorer-actions">
        <button className="secondary" onClick={toggleMap} aria-expanded={map || failed}>Room map</button>
        <button className="secondary" onClick={onSettings}>Settings</button>
        <button className="secondary" onClick={onLeave}>Return to gate</button>
      </div>
    </header>
    {failed && <p className="explorer-loading" role="status">3D is unavailable on this device. The room map still works.</p>}
    {(failed || map) && <ExplorerMap location={location} position={position} destination={destination} onSelect={id => {
      if (failed) onInspect(id);
      else { setDestination(id === destination ? undefined : id); host.current?.focus({ preventScroll: true }); }
    }} />}
    {ready && !failed && <>
      <div className="explorer-reticle" data-defending={defense.percent > 0} aria-hidden="true" />
      {!map && defense.stage !== 'idle' && <aside className="torch-defense" data-stage={defense.stage}>
        <strong role="status">{defense.stage === 'grabbed' ? 'It has your legs. Aim down.' :
          defense.stage === 'repelled' ? 'Zombie destroyed' : 'Zombie approaching'}</strong>
        {defense.stage !== 'repelled' && <>
          <span>Keep the blue beam on it for 3 seconds</span>
          <progress aria-label="Continuous torch exposure" value={defense.percent} max={100} />
        </>}
      </aside>}
      {near && !map && <button className="primary explorer-inspect" onClick={() => onInspect(location)}>Investigate {room.name} · E</button>}
      <footer className="explorer-controls">
        <p>Click for mouse-look · WASD to walk · Click or E to inspect · M for map</p>
        <div className="explorer-touch" aria-label="Movement controls">
          {touchControls.map(([key, label, icon]) => <button className="secondary" key={key} aria-label={label}
            onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); commands.current?.start(key); }}
            onLostPointerCapture={() => commands.current?.stop(key)}
            onKeyDown={event => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); commands.current?.start(key); } }}
            onKeyUp={() => commands.current?.stop(key)}
            onBlur={() => commands.current?.stop(key)}>{icon}</button>)}
        </div>
      </footer>
    </>}
  </section>;
}

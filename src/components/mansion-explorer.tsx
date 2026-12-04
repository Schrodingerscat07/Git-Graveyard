'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as T from 'three';
import { canWalk, exhibits, roomAt } from '@/lib/mansion-floor';
import { findRoom, roomPath, rooms, type RoomId } from '@/lib/rooms';
import { buildMansion } from './mansion-architecture';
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

export function MansionExplorer({ startRoom, reduced, noScares, restored, onLeave, onInspect }: {
  startRoom: RoomId; reduced: boolean; noScares: boolean; restored: boolean; onLeave: () => void; onInspect: (room: RoomId) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const commands = useRef<Controls | null>(null);
  const interaction = useRef<HTMLButtonElement>(null);
  const callbacks = useRef({ noScares, reduced, onLeave, onInspect });
  const [location, setLocation] = useState(startRoom);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [map, showMap] = useState(false);

  useEffect(() => { callbacks.current = { noScares, reduced, onLeave, onInspect }; }, [noScares, reduced, onLeave, onInspect]);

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
    camera.position.set(startRoom === 'hall' ? 0 : startX, 1.65, startRoom === 'hall' ? 10 : startZ + 2.8);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.append(renderer.domElement);

    buildMansion(scene);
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
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let zone = startRoom;
    let inReach = false;
    const enteredAt = performance.now();
    let hauntAt = enteredAt + 4700 + Math.random() * 4800;
    let hauntUntil = 0;
    let lastPlacement = -1;
    let yaw = 0;
    let pitch = 0;
    let frame = 0;
    let previous = performance.now();
    let contextLost = false;
    const held = new Set<Command>();
    const velocity = new T.Vector2();
    let drag: { id: number; x: number; y: number } | undefined;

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
    commands.current = { start: key => held.add(key), stop: key => held.delete(key) };

    function inspect() {
      if (inReach) callbacks.current.onInspect(zone);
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
      if (event.code === 'Escape') { event.preventDefault(); callbacks.current.onLeave(); }
    }
    function keyUp(event: KeyboardEvent) {
      const key = bindings[event.code];
      if (key) held.delete(key);
    }
    function clear() { held.clear(); }
    function dragStart(event: PointerEvent) {
      if (event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      container?.focus({ preventScroll: true });
      container?.setPointerCapture(event.pointerId);
    }
    function dragMove(event: PointerEvent) {
      if (drag?.id !== event.pointerId) return;
      yaw -= (event.clientX - drag.x) * .004;
      pitch -= (event.clientY - drag.y) * .004;
      drag.x = event.clientX;
      drag.y = event.clientY;
    }
    function dragEnd() { drag = undefined; }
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

      advance(dt, held);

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
      roomGlow.position.set(x, 2.45, z);
      roomGlow.intensity = zone === 'hall' && restored ? 44 : 25;
      roomGlow.color.set(zone === 'graveyard' || zone === 'observatory' ? '#9eb9ce' : '#ffb571');

      const ghost = ghosts.get(zone)!;
      const calm = callbacks.current.noScares || callbacks.current.reduced || motion.matches;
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
        hauntUntil = now + 3900 + Math.random() * 2800;
        hauntAt = hauntUntil + 12000 + Math.random() * 16000;
      }
      ghost.visible = !calm && now < hauntUntil;
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      commands.current = null;
      observer.disconnect();
      container.removeEventListener('keydown', keyDown);
      container.removeEventListener('blur', clear);
      container.removeEventListener('pointerdown', dragStart);
      container.removeEventListener('pointermove', dragMove);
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
  }, [startRoom, restored]);

  const room = findRoom(location)!;
  return <section className="mansion-explorer" aria-label="First-person mansion exploration"
    onKeyDown={event => { if (event.key === 'Escape' && event.target !== host.current) onLeave(); }}>
    <div className="explorer-view" ref={host} tabIndex={0} aria-label="Mansion view. WASD to walk. Arrow keys to look. E to investigate." />
    {!ready && !failed && <p className="explorer-loading" role="status">Preparing the mansion…</p>}
    <header className="explorer-hud">
      <div><span>GitGraveyard</span><h2 aria-live="polite">{room.name}</h2></div>
      <div className="explorer-actions">
        <button className="secondary" onClick={() => showMap(!map)} aria-expanded={map || failed}>Room map</button>
        <button className="secondary" onClick={onLeave}>Leave exploration</button>
      </div>
    </header>
    {failed && <p className="explorer-loading" role="status">3D is unavailable on this device. The room map still works.</p>}
    {(failed || map) && <nav className="explorer-map" aria-label="Mansion room map">
      {rooms.map(item => <Link key={item.id} href={roomPath(item.id)} onClick={onLeave} aria-current={item.id === location ? 'location' : undefined}>{item.name}</Link>)}
    </nav>}
    {ready && !failed && <>
      <div className="explorer-reticle" aria-hidden="true" />
      {near && <button className="primary explorer-inspect" onClick={() => onInspect(location)}>Investigate {room.name} · E</button>}
      <footer className="explorer-controls">
        <p>WASD to walk · Drag or use arrows to look · E to investigate</p>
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


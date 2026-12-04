'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Eye } from 'lucide-react';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { apparitionLane } from '@/lib/haunting';
import type { Memory } from '@/lib/memories';
import type { BranchSelection } from './branch-graveyard';
import { buildGrounds, disposeScene, makeCoffin, stoneTexture } from './graveyard-geometry';

const pageSize = 4;
const motionQuery = '(prefers-reduced-motion: reduce)';
const gravePositions = [[-2.25, 3.15], [2.25, 2.7], [-3.05, -.9], [3.15, -1.3]];
const lanes = [[-5.5, 0], [5.35, -.65], [-3.65, -4.3], [3.65, -4.8], [0, -7.25]];

type ObjectInWorld =
  | { id: string; label: string; kind: 'coffin'; memory?: Memory }
  | { id: string; label: string; kind: 'ghost'; selection: BranchSelection };

export type GraveyardWorldProps = {
  memories: Memory[];
  branches: BranchSelection[];
  paused: boolean;
  reduced: boolean;
  onMemory: (memory?: Memory) => void;
  onBranch: (branch: BranchSelection) => void;
};

export default function GraveyardWorld({ memories, branches, paused, reduced, onMemory, onBranch }: GraveyardWorldProps) {
  const host = useRef<HTMLDivElement>(null);
  const hotspots = useRef(new Map<string, HTMLButtonElement>());
  const controller = useRef<{ move: (direction: number) => void; turn: (direction: number) => void; activate: (object: ObjectInWorld) => void } | undefined>(undefined);
  const handlers = useRef({ paused, reduced, onMemory, onBranch });
  const [mode, setMode] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(memories.length / pageSize));
  const visiblePage = Math.min(page, totalPages - 1);
  const objects = useMemo<ObjectInWorld[]>(() => {
    const graves: ObjectInWorld[] = memories.slice(visiblePage * pageSize, (visiblePage + 1) * pageSize)
      .map(memory => ({ id: memory.id, label: memory.path, kind: 'coffin', memory }));
    return [
      ...(graves.length ? graves : [{ id: 'archive-coffin', label: 'Archive coffin', kind: 'coffin' as const }]),
      ...branches.slice(0, 2).map(selection => ({
        id: 'echo:' + selection.branch.name, label: selection.branch.name, kind: 'ghost' as const, selection
      }))
    ];
  }, [memories, branches, visiblePage]);

  useEffect(() => { handlers.current = { paused, reduced, onMemory, onBranch }; }, [paused, reduced, onMemory, onBranch]);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      setMode('fallback');
      return;
    }

    const scene = new T.Scene();
    scene.fog = new T.FogExp2('#282f34', .058);
    const camera = new T.PerspectiveCamera(49, 1, .1, 80);
    camera.position.set(0, 5.8, 15.4);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;
    renderer.setClearAlpha(0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    let portraitViewport = container.clientWidth / Math.max(container.clientHeight, 1) < .85;
    function frameScene() {
      camera.position.set(0, 5.8, 15.4);
      controls.target.set(0, portraitViewport ? -.95 : .32, portraitViewport ? 2.7 : -.9);
    }
    frameScene();
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = false;
    controls.minAzimuthAngle = -1.05;
    controls.maxAzimuthAngle = 1.05;
    controls.minPolarAngle = .85;
    controls.maxPolarAngle = 1.38;
    controls.rotateSpeed = .42;
    controls.update();

    const mist = buildGrounds(scene);
    const wood = stoneTexture('wood');
    const actors = new Map<string, {
      root: T.Group; lid?: T.Group; anchor: number; lane?: number; changeAt?: number; hiddenUntil?: number; destination?: T.Vector3;
    }>();
    const rayTargets: T.Object3D[] = [];
    const ghostTexture = new T.TextureLoader().load('/spectres/manor-ghost.webp', texture => {
      if (alive) render();
      else texture.dispose();
    });
    ghostTexture.colorSpace = T.SRGBColorSpace;
    let coffinIndex = 0;
    let ghostIndex = 0;
    const taken = new Set<number>();
    for (const object of objects) {
      if (object.kind === 'coffin') {
        const { root, lid } = makeCoffin(wood);
        const [x, z] = object.memory ? gravePositions[coffinIndex] : [-2.25, 3.15];
        root.position.set(x, .08, z);
        root.rotation.y = x < 0 ? .24 : -.27;
        coffinIndex += 1;
        actors.set(object.id, { root, lid, anchor: .81 });
        root.userData.worldId = object.id;
        rayTargets.push(root);
        scene.add(root);
      } else {
        const root = new T.Group();
        let lane = apparitionLane(-1, lanes.length);
        while (taken.has(lane)) lane = (lane + 1) % lanes.length;
        taken.add(lane);
        const [x, z] = lanes[lane];
        root.position.set(x, .18, z);
        const sprite = new T.Sprite(new T.SpriteMaterial({ map: ghostTexture, transparent: true, opacity: .83, depthWrite: false }));
        sprite.scale.set(1.44, 2.33, 1);
        sprite.position.y = 1.23;
        root.add(sprite);
        root.userData.worldId = object.id;
        rayTargets.push(root);
        scene.add(root);
        actors.set(object.id, { root, anchor: 1.25, lane, changeAt: performance.now() + 6500 + Math.random() * 6500 + ghostIndex++ * 1800 });
      }
    }

    let alive = true;
    let frame = 0;
    let action: number | undefined;
    let activeId: string | null = null;
    const viewport = new T.Vector3();
    const systemMotion = matchMedia(motionQuery);

    if (ghostIndex) {
      new GLTFLoader().load('/spectres/manor-ghost.glb', ({ scene: ghost }) => {
        if (!alive) { disposeScene(ghost); return; }
        for (const actor of actors.values()) {
          if (actor.lane === undefined) continue;
          const marker = actor.root.children[0];
          marker.visible = false;
          const body = ghost.clone();
          body.position.y = 1.24;
          body.scale.setScalar(1.13);
          actor.root.add(body);
        }
        render();
      }, undefined, () => {});
    }

    function render() {
      renderer.render(scene, camera);
      for (const [id, actor] of actors) {
        const button = hotspots.current.get(id);
        if (!button) continue;
        viewport.copy(actor.root.position);
        viewport.y += actor.anchor;
        viewport.project(camera);
        const inView = actor.root.visible && Math.abs(viewport.x) < .94 && Math.abs(viewport.y) < .91 && Math.abs(viewport.z) < 1;
        button.dataset.inView = String(inView);
        const width = container!.clientWidth;
        const halfButton = (button.offsetWidth || 110) * .5;
        const projectedX = (viewport.x * .5 + .5) * width;
        button.style.left = T.MathUtils.clamp(projectedX, halfButton + 7, width - halfButton - 7) + 'px';
        button.style.top = (.5 - viewport.y * .5) * 100 + '%';
      }
    }

    const observer = new ResizeObserver(() => {
      camera.aspect = container!.clientWidth / Math.max(container!.clientHeight, 1);
      const portrait = camera.aspect < .85;
      if (portrait !== portraitViewport) {
        portraitViewport = portrait;
        frameScene();
        controls.update();
      }
      camera.fov = portrait ? 66 : 49;
      camera.updateProjectionMatrix();
      renderer.setSize(container!.clientWidth, container!.clientHeight);
      render();
    });
    observer.observe(container);
    controls.addEventListener('change', render);

    function animate(time: number) {
      frame = requestAnimationFrame(animate);
      controls.enabled = !handlers.current.paused;
      if (document.hidden || handlers.current.paused) return;
      const still = handlers.current.reduced || systemMotion.matches;
      for (const [id, actor] of actors) {
        if (actor.lid) {
          const angle = activeId === id ? 1.12 : 0;
          actor.lid.rotation.z = still ? angle : T.MathUtils.lerp(actor.lid.rotation.z, angle, .12);
        }
        if (actor.lane === undefined) continue;
        if (still) { actor.root.visible = true; continue; }
        if (time >= (actor.changeAt ?? 0) && hotspots.current.get(id) !== document.activeElement) {
          taken.delete(actor.lane);
          const free = lanes.map((_, lane) => lane).filter(lane => !taken.has(lane));
          const index = apparitionLane(free.indexOf(actor.lane), free.length);
          actor.lane = free[index];
          taken.add(actor.lane);
          const [x, z] = lanes[actor.lane];
          actor.destination = new T.Vector3(x, .18, z);
          actor.hiddenUntil = time + 750 + Math.random() * 1150;
          actor.changeAt = time + 8000 + Math.random() * 12000;
        }
        actor.root.visible = time >= (actor.hiddenUntil ?? 0);
        if (actor.destination) actor.root.position.lerp(actor.destination, actor.root.visible ? .015 : .055);
        actor.root.position.y = .21 + Math.sin(time * .0014 + actor.lane) * .12;
        actor.root.rotation.y = Math.atan2(camera.position.x - actor.root.position.x, camera.position.z - actor.root.position.z);
      }
      if (!still) mist.forEach((cloud, i) => { cloud.position.x = (i - 3) * 3.3 + Math.sin(time * .00021 + i) * 2; });
      render();
    }
    frame = requestAnimationFrame(animate);

    function activate(object: ObjectInWorld) {
      if (handlers.current.paused || action !== undefined) return;
      if (object.kind === 'ghost') { handlers.current.onBranch(object.selection); return; }
      activeId = object.id;
      const still = handlers.current.reduced || systemMotion.matches;
      action = window.setTimeout(() => {
        action = undefined;
        activeId = null;
        if (!handlers.current.paused) handlers.current.onMemory(object.memory);
      }, still ? 0 : 460);
    }
    controller.current = {
      activate,
      turn(direction) {
        camera.position.sub(controls.target).applyAxisAngle(new T.Vector3(0, 1, 0), direction * .28).add(controls.target);
        controls.update();
        render();
      },
      move(direction) {
        const next = T.MathUtils.clamp(controls.target.z + direction * 1.85, -6, 2.8);
        camera.position.z += next - controls.target.z;
        controls.target.z = next;
        controls.update();
        render();
      }
    };

    const ray = new T.Raycaster();
    const pointer = new T.Vector2();
    let origin: [number, number] | undefined;
    function down(event: PointerEvent) { origin = [event.clientX, event.clientY]; }
    function up(event: PointerEvent) {
      if (!origin || Math.hypot(event.clientX - origin[0], event.clientY - origin[1]) > 9) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(rayTargets.filter(target => target.visible), true).find(item => item.object.visible);
      let cursor = hit?.object;
      while (cursor && !cursor.userData.worldId) cursor = cursor.parent ?? undefined;
      const object = objects.find(item => item.id === cursor?.userData.worldId);
      if (object) activate(object);
    }
    renderer.domElement.addEventListener('pointerdown', down);
    renderer.domElement.addEventListener('pointerup', up);
    setMode('ready');

    return () => {
      alive = false;
      controller.current = undefined;
      window.clearTimeout(action);
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', down);
      renderer.domElement.removeEventListener('pointerup', up);
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [objects]);

  function inspect(object: ObjectInWorld) {
    if (controller.current) controller.current.activate(object);
    else if (object.kind === 'coffin') onMemory(object.memory);
    else onBranch(object.selection);
  }

  return <>
    <div className="graveyard-world" data-mode={mode}>
      <div className="graveyard-canvas" ref={host} />
      <div className="graveyard-hotspots" aria-label="Objects in the scene">
        {objects.map(object => <button key={object.id} type="button" className="world-hotspot"
          aria-haspopup="dialog" aria-label={object.kind === 'coffin' ? 'Open in-scene coffin · ' + object.label : 'Inspect in-scene branch echo · ' + object.label}
          data-kind={object.kind} ref={node => {
            if (node) hotspots.current.set(object.id, node);
            else hotspots.current.delete(object.id);
          }} onClick={() => inspect(object)}>{object.kind === 'coffin' ? <BookOpen size={16} /> : <Eye size={16} />}
          <span>{object.kind === 'coffin' ? object.memory ? 'Open coffin' : object.label : 'Inspect branch echo'}</span>
        </button>)}
      </div>
    </div>
    <div className="world-toolbar" aria-label="Graveyard exploration">
      {mode === 'ready' && <div className="world-camera" aria-label="Camera controls">
        <button type="button" onClick={() => controller.current?.turn(-1)} aria-label="Look left"><ArrowLeft size={17} /></button>
        <button type="button" onClick={() => controller.current?.move(-1)} aria-label="Walk forward"><ArrowUp size={17} /></button>
        <button type="button" onClick={() => controller.current?.move(1)} aria-label="Walk back"><ArrowDown size={17} /></button>
        <button type="button" onClick={() => controller.current?.turn(1)} aria-label="Look right"><ArrowRight size={17} /></button>
      </div>}
      <details className="world-index">
        <summary>Objects in the grounds</summary>
        {mode === 'fallback' && <p>Scene controls are available as a list.</p>}
        <ul>{objects.map(object => <li key={object.id}><button type="button" onClick={() => inspect(object)}>
          {object.kind === 'coffin' ? 'Open coffin · ' : 'Inspect branch echo · '}{object.label}
        </button></li>)}</ul>
      </details>
      {totalPages > 1 && <div className="world-camera">
        <button type="button" disabled={visiblePage === 0} onClick={() => setPage(visiblePage - 1)} aria-label="Previous graves"><ArrowLeft size={17} /></button>
        <span>{visiblePage + 1} / {totalPages}</span>
        <button type="button" disabled={visiblePage + 1 === totalPages} onClick={() => setPage(visiblePage + 1)} aria-label="More graves"><ArrowRight size={17} /></button>
      </div>}
    </div>
  </>;
}

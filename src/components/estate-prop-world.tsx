'use client';

import { useEffect, useRef } from 'react';
import * as T from 'three';
import { disposeScene } from './graveyard-geometry';

const emptyPaths: string[] = [];
const emptyLinks: [string, string][] = [];

export function EstatePropWorld({ kind, step = 0, paths = emptyPaths, links = emptyLinks, selected = '', restored = false, onSelect }: {
  kind: 'book' | 'clock' | 'altar' | 'orrery' | 'lantern' | 'guide' | 'hall';
  step?: number; paths?: string[]; links?: [string, string][]; selected?: string; restored?: boolean; onSelect?: (id: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const handlers = useRef(onSelect);
  useEffect(() => { handlers.current = onSelect; }, [onSelect]);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { return; }

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(kind === 'book' ? 27 : 36, 1, .1, 25);
    camera.position.set(kind === 'clock' ? .55 : 2.2, kind === 'orrery' ? 5.7 : 2.2, kind === 'orrery' ? 6 : 5);
    camera.lookAt(0, .68, 0);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    container.append(renderer.domElement);
    const wood = new T.MeshStandardMaterial({ color: '#593822', roughness: .9 });
    const brass = new T.MeshStandardMaterial({ color: '#ad8a51', roughness: .42, metalness: .66 });
    const iron = new T.MeshStandardMaterial({ color: '#3c3834', roughness: .74 });
    const paper = new T.MeshStandardMaterial({ color: '#c9b892', roughness: .95 });
    const bright = new T.MeshStandardMaterial({ color: '#e3cfa1', emissive: '#bd8038', emissiveIntensity: .35 });
    const targets: T.Object3D[] = [];
    const materials = [wood, brass, iron, paper, bright];
    function mesh(geometry: T.BufferGeometry, material: T.Material, x: number, y: number, z: number, parent: T.Object3D = scene) {
      const object = new T.Mesh(geometry, material);
      object.position.set(x, y, z);
      parent.add(object);
      return object;
    }
    function box(material: T.Material, width: number, height: number, depth: number, x: number, y: number, z: number, parent?: T.Object3D) {
      return mesh(new T.BoxGeometry(width, height, depth), material, x, y, z, parent);
    }

    let orbit: T.Group | undefined;
    if (kind === 'book') {
      box(wood, 2.6, .18, .95, 0, .18, 0);
      const volumes = paths.slice(0, 8);
      for (let index = 0; index < volumes.length; index++) {
        const x = (index - (volumes.length - 1) / 2) * .31;
        const volume = new T.Group();
        volume.userData.id = volumes[index];
        targets.push(volume);
        scene.add(volume);
        const size = (index % 3) * .16 + .88;
        box(wood, .31, size, .65, x, .27 + size / 2, 0, volume);
        box(paper, .23, size - .08, .63, x, .27 + size / 2, -.021, volume);
        box(brass, .2, .055, .02, x, size + .14, .337, volume);
      }
    } else if (kind === 'hall') {
      box(wood, 3.5, .26, .95, 0, .18, 0);
      const heartShape = new T.Shape();
      heartShape.moveTo(0, -.32);
      heartShape.bezierCurveTo(-.85, .27, -.26, .58, 0, .22);
      heartShape.bezierCurveTo(.26, .58, .85, .27, 0, -.32);
      const crimson = new T.MeshStandardMaterial({ color: '#6d352c', roughness: .78 });
      materials.push(crimson);
      const heart = mesh(new T.ExtrudeGeometry(heartShape, { depth: .10, bevelSize: .025, bevelThickness: .025, bevelSegments: 3 }), crimson, -1.05, .88, 0);
      heart.userData.id = 'health';
      const clock = mesh(new T.CylinderGeometry(.36, .36, .14, 36).rotateX(Math.PI / 2), brass, 0, .86, 0);
      clock.userData.id = 'clock';
      box(iron, .025, .22, .04, 0, .96, .08);
      const portrait = box(brass, .58, .72, .14, 1.05, .87, 0);
      portrait.userData.id = 'portrait';
      box(iron, .46, .58, .06, 1.05, .87, .079);
      mesh(new T.SphereGeometry(.12, 16, 12).scale(.79, 1.19, .32), paper, 1.05, .94, .12);
      targets.push(heart, clock, portrait);
    } else if (kind === 'clock') {
      const dial = mesh(new T.CylinderGeometry(.9, .9, .15, 64).rotateX(Math.PI / 2), wood, 0, .98, 0);
      dial.userData.id = 'step';
      targets.push(dial);
      mesh(new T.TorusGeometry(.86, .037, 10, 64), brass, 0, .98, .09);
      for (let index = 0; index < 12; index++) {
        const tick = new T.Group();
        tick.position.y = .98;
        tick.rotation.z = index * Math.PI / 6;
        scene.add(tick);
        box(brass, .023, .12, .035, 0, .72, .09, tick);
      }
      const hand = new T.Group();
      hand.position.y = .98;
      hand.rotation.z = -step * Math.PI / 6;
      scene.add(hand);
      box(bright, .035, .62, .044, 0, .27, .14, hand);
    } else if (kind === 'altar') {
      box(iron, 2.6, .2, 1, 0, .25, 0);
      for (const x of [-.64, .64]) {
        mesh(new T.CylinderGeometry(.16, .28, .54, 8), iron, x, .6, 0);
        box(brass, .62, .13, .51, x, .9, 0);
      }
      box(wood, 1.25, .1, .18, 0, .46, .56);
    } else if (kind === 'orrery') {
      const frame = new T.Group();
      orbit = frame;
      scene.add(frame);
      mesh(new T.CylinderGeometry(1.75, 1.9, .17, 48), wood, 0, .09, 0);
      mesh(new T.CylinderGeometry(.13, .28, .5, 22), brass, 0, .36, 0);
      mesh(new T.SphereGeometry(.22, 24, 16), bright, 0, .66, 0, frame);
      const positions = new Map<string, T.Vector3>();
      paths.forEach((path, index) => {
        const angle = index * Math.PI * 2 / paths.length;
        const x = Math.sin(angle) * 1.55;
        const z = Math.cos(angle) * 1.55;
        positions.set(path, new T.Vector3(x, .54, z));
        const body = mesh(new T.SphereGeometry(path === selected ? .19 : .15, 20, 12), path === selected ? bright : brass, x, .54, z, frame);
        body.userData.id = path;
        targets.push(body);
      });
      for (const [from, to] of links) {
        const start = positions.get(from);
        const end = positions.get(to);
        if (!start || !end || start.equals(end)) continue;
        const direction = end.clone().sub(start);
        const center = start.clone().addScaledVector(direction, .5);
        const arm = mesh(new T.CylinderGeometry(.013, .013, direction.length(), 6), iron, center.x, center.y, center.z, frame);
        arm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
      }
      mesh(new T.TorusGeometry(1.65, .027, 8, 72).rotateX(Math.PI / 2), brass, 0, .35, 0);
      mesh(new T.TorusGeometry(1.16, .015, 8, 64).rotateX(Math.PI / 2), brass, 0, .35, 0);
      for (let tick = 0; tick < 24; tick++) {
        const angle = tick * Math.PI / 12;
        const marker = box(brass, .13, .012, .024, Math.cos(angle) * 1.68, .184, Math.sin(angle) * 1.68);
        marker.rotation.y = -angle;
      }
    } else if (kind === 'guide') {
      mesh(new T.ConeGeometry(.61, 1.43, 24), iron, 0, .75, 0);
      mesh(new T.SphereGeometry(.27, 24, 16).scale(.82, 1.16, .9), iron, 0, 1.55, 0);
      mesh(new T.SphereGeometry(.16, 24, 16).scale(.88, 1.16, .7), paper, 0, 1.53, .14);
    } else {
      box(iron, .68, .14, .62, 0, .28, 0);
      box(brass, .6, .12, .56, 0, 1.3, 0);
      for (const x of [-.24, .24]) for (const z of [-.23, .23]) box(brass, .055, 1, .055, x, .78, z);
      mesh(new T.SphereGeometry(.085, 16, 12).scale(1, 2.1, 1), restored ? bright : paper, 0, .68, 0);
    }

    scene.add(new T.HemisphereLight('#d5c8ad', '#443127', 1.55));
    const lamp = new T.PointLight('#ffc389', restored ? 38 : 18);
    lamp.position.set(-1.3, 2.1, 2.5);
    scene.add(lamp);
    const resize = new ResizeObserver(() => {
      if (!container.clientWidth || !container.clientHeight) return;
      renderer.setSize(container.clientWidth, container.clientHeight);
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    });
    resize.observe(container);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let animation = 0;
    function animate(time: number) {
      animation = requestAnimationFrame(animate);
      if (!orbit || document.hidden || reduced.matches || container?.closest('[data-reduced-motion="true"]')) return;
      orbit.rotation.y = Math.sin(time * .00044) * .45;
      renderer.render(scene, camera);
    }
    if (orbit) animation = requestAnimationFrame(animate);

    const ray = new T.Raycaster();
    const pointer = new T.Vector2();
    function hit(event: PointerEvent) {
      const bounds = renderer.domElement.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return undefined;
      pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2);
      ray.setFromCamera(pointer, camera);
      let object: T.Object3D | undefined = ray.intersectObjects(targets, true)[0]?.object;
      while (object && !object.userData.id) object = object.parent ?? undefined;
      return object?.userData.id as string | undefined;
    }
    function move(event: PointerEvent) {
      renderer.domElement.style.cursor = handlers.current && hit(event) ? 'pointer' : '';
    }
    function activate(event: PointerEvent) {
      if (event.button !== 0 || !handlers.current) return;
      const id = hit(event);
      if (id) handlers.current(id);
    }
    renderer.domElement.addEventListener('pointermove', move);
    renderer.domElement.addEventListener('pointerup', activate);
    return () => {
      cancelAnimationFrame(animation);
      resize.disconnect();
      renderer.domElement.removeEventListener('pointermove', move);
      renderer.domElement.removeEventListener('pointerup', activate);
      disposeScene(scene);
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [kind, step, paths, links, selected, restored]);
  return <div className={'estate-prop estate-prop-' + kind} ref={host} aria-hidden="true" />;
}


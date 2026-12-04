'use client';

import { useEffect, useRef } from 'react';
import * as T from 'three';
import { disposeScene } from './graveyard-geometry';

export function DungeonWorld({ selected, chained }: { selected: boolean; chained: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const iron = useRef<T.Group | null>(null);
  const chain = useRef<T.Group | null>(null);
  const draw = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true }); }
    catch { return; }

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(40, 1, .1, 40);
    camera.position.set(2.1, 1.65, 5);
    camera.lookAt(0, 1.45, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    container.append(renderer.domElement);
    const stone = new T.MeshStandardMaterial({ color: '#4c433c', roughness: 1 });
    const metal = new T.MeshStandardMaterial({ color: '#393835', roughness: .38, metalness: .72 });
    const wool = new T.MeshStandardMaterial({ color: '#514844', roughness: 1 });
    const skin = new T.MeshStandardMaterial({ color: '#9d9082', roughness: .95 });

    function box(parent: T.Object3D, material: T.Material, size: [number, number, number], position: [number, number, number]) {
      const mesh = new T.Mesh(new T.BoxGeometry(...size), material);
      mesh.position.set(...position);
      parent.add(mesh);
    }
    box(scene, stone, [4, .15, 5], [0, -.12, -.8]);
    box(scene, stone, [2.2, 3.2, .22], [0, 1.51, -1.35]);
    for (let side of [-1, 1]) {
      for (let course = 0; course < 8; course++) {
        box(scene, stone, [.26, .36, .6], [side * 1.05, .2 + course * .39, 0]);
      }
    }
    box(scene, stone, [2.4, .28, .65], [0, 3.04, 0]);
    const gate = new T.Group();
    gate.position.set(-.94, 0, .18);
    iron.current = gate;
    scene.add(gate);
    for (let bar = 0; bar < 8; bar++) box(gate, metal, [.035, 2.8, .044], [.1 + bar * .244, 1.43, 0]);
    for (const height of [.17, 1.22, 2.77]) box(gate, metal, [1.87, .07, .06], [.94, height, 0]);

    function body(geometry: T.BufferGeometry, material: T.Material, x: number, y: number, z: number, angle = 0) {
      const mesh = new T.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.rotation.z = angle;
      scene.add(mesh);
    }
    body(new T.CapsuleGeometry(.23, .43), wool, 0, 1.13, -.6);
    body(new T.SphereGeometry(.16, 16, 12).scale(.82, 1.22, .92), skin, 0, 1.69, -.57);
    for (const side of [-1, 1]) {
      body(new T.CapsuleGeometry(.072, .43), wool, side * .248, 1.11, -.6, side * .15);
      body(new T.CapsuleGeometry(.09, .51), wool, side * .11, .51, -.6);
    }
    const shackles = new T.Group();
    for (let index = 0; index < 14; index++) {
      const link = new T.Mesh(new T.TorusGeometry(.045, .012, 8, 15), metal);
      const t = index / 13;
      link.rotation.y = index % 2 ? 1 : -.4;
      link.position.set(.32 + .64 * t, .92 + .17 * t - .22 * Math.sin(Math.PI * t), -.53);
      shackles.add(link);
    }
    shackles.visible = false;
    chain.current = shackles;
    scene.add(shackles);
    scene.add(new T.HemisphereLight('#c2b9a4', '#33281d', 1.1));
    const lamp = new T.PointLight('#ffc184', 22, 9);
    lamp.position.set(-1.6, 2.5, 2);
    scene.add(lamp);
    draw.current = () => renderer.render(scene, camera);
    const resize = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth, clientHeight);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      draw.current?.();
    });
    resize.observe(container);
    return () => {
      resize.disconnect();
      draw.current = null;
      iron.current = null;
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    if (iron.current) iron.current.rotation.y = selected ? -.84 : 0;
    draw.current?.();
  }, [selected]);

  return <div className="dungeon-world" ref={host} aria-hidden="true" />;
}


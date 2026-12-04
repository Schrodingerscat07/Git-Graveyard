'use client';

import { useEffect, useRef, useState } from 'react';
import * as T from 'three';
import type { RitualResult } from './merge-ritual';
import { disposeScene } from './graveyard-geometry';

export function Chapel({ still, simulation }: { still: boolean; simulation?: RitualResult }) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<(delta: number) => void>(null);
  const heading = useRef(0);
  const [evidence, show] = useState(false);
  const paused = useRef(still || evidence);
  useEffect(() => { paused.current = still || evidence; }, [still, evidence]);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ antialias: true }); }
    catch { return; }

    const scene = new T.Scene();
    scene.background = new T.Color('#14120f');
    scene.fog = new T.Fog('#14120f', 6, 17);
    const camera = new T.PerspectiveCamera(62, 1, .1, 30);
    camera.position.set(0, 1.6, 4.6);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    container.append(renderer.domElement);

    const masonry = new T.MeshStandardMaterial({ color: '#594e43', roughness: .96 });
    const limestone = new T.MeshStandardMaterial({ color: '#79756a', roughness: .92 });
    function mesh(geometry: T.BufferGeometry, material: T.Material, x: number, y: number, z: number, parent = scene as T.Object3D) {
      const object = new T.Mesh(geometry, material);
      object.position.set(x, y, z);
      parent.add(object);
    }
    mesh(new T.BoxGeometry(13, .2, 14), masonry, 0, -.1, -.8);
    mesh(new T.BoxGeometry(13, 6, .3), masonry, 0, 3, -7);
    for (const x of [-6, 6]) {
      mesh(new T.BoxGeometry(.35, 6, 14), masonry, x, 3, -.8);
      for (const z of [-5.4, -2.6, .2]) mesh(new T.CylinderGeometry(.18, .26, 5.8, 12), masonry, x * .7, 2.9, z);
    }
    mesh(new T.BoxGeometry(2.3, .32, 1.1), limestone, 0, .16, -3.6);
    mesh(new T.BoxGeometry(1.55, .68, .72), masonry, 0, .59, -3.6);

    const statue = new T.Group();
    const positions = [new T.Vector3(0, 0, -2.2), new T.Vector3(-1.9, 0, -2.8), new T.Vector3(2, 0, -2.6)];
    let position = 0;
    statue.position.copy(positions[position]);
    mesh(new T.ConeGeometry(.47, 1.15, 8), limestone, 0, .67, 0, statue);
    mesh(new T.CapsuleGeometry(.27, .38, 8, 12), limestone, 0, 1.18, 0, statue);
    mesh(new T.SphereGeometry(.19, 18, 12).scale(.82, 1.23, .92), limestone, 0, 1.73, .025, statue);
    for (const sign of [-1, 1]) {
      const arm = new T.Mesh(new T.CapsuleGeometry(.083, .46, 6, 10), limestone);
      arm.position.set(.25 * sign, 1.15, .16);
      arm.rotation.z = .35 * sign;
      statue.add(arm);
    }
    if (simulation?.status !== 'clean') scene.add(statue);
    else disposeScene(statue);
    scene.add(new T.HemisphereLight('#cbc2b4', '#392919', 1.05));
    const lamp = new T.PointLight('#f8a957', 34);
    lamp.position.set(-1.3, 2.3, .2);
    scene.add(lamp);

    const frustum = new T.Frustum();
    const projection = new T.Matrix4();
    const bounds = new T.Box3();
    const target = new T.Vector3();

    function look() {
      camera.lookAt(Math.sin(heading.current) * 8, 1.5, 4.6 - Math.cos(heading.current) * 8);
      camera.updateMatrixWorld();
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(projection);
      renderer.render(scene, camera);
    }
    const resize = new ResizeObserver(() => {
      if (!container.clientWidth || !container.clientHeight) return;
      renderer.setSize(container.clientWidth, container.clientHeight);
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      look();
    });
    resize.observe(container);

    controller.current = delta => { heading.current += delta; look(); };
    const timer = window.setInterval(() => {
      if (paused.current || simulation?.status === 'clean' || document.hidden || frustum.intersectsBox(bounds.setFromObject(statue))) return;
      const next = (position + 1) % positions.length;
      target.copy(positions[next]).y += .95;
      if (frustum.intersectsSphere(new T.Sphere(target, 1.1))) return;
      statue.position.copy(positions[next]);
      position = next;
      look();
    }, 1500);

    return () => {
      window.clearInterval(timer);
      resize.disconnect();
      controller.current = null;
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [simulation]);

  return <section className="dungeon chapel" aria-label="Stone Watcher chapel">
    <p>{simulation ? 'Simulation · Isolated Git result' : 'Conflict fixture · Fictional chapel demonstration'}</p>
    <div className="chapel-view" ref={host} aria-hidden="true" />
    <div className="dungeon-controls">
      <button className="secondary" onClick={() => controller.current?.(-.78)}>Look left</button>
      <button className="secondary" onClick={() => controller.current?.(.78)}>Look right</button>
      <button className="secondary" aria-expanded={evidence} onClick={() => show(!evidence)}>Inspect memorial plaque</button>
    </div>
    {evidence && <article className="dungeon-evidence">
      <h2>{simulation ? (simulation.status === 'conflicted' ? 'Simulated merge conflicts' : 'Clean simulation') : 'Fictional merge conflict'}</h2>
      {simulation ? <ul>{simulation.files.map(file => <li key={file}><code>{file}</code></li>)}</ul> : <p><code>grounds/old-gate-plan.txt</code> · Both branches edit the same gate inscription in this fixture.</p>}
    </article>}
  </section>;
}


'use client';

import { useEffect, useRef, useState } from 'react';
import { Box3, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Vector3, WebGLRenderer, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function disposeModel(model: Object3D) {
  model.traverse(object => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach(material => {
      if (material instanceof MeshBasicMaterial) material.map?.dispose();
      material.dispose();
    });
  });
}

export default function GhostModel() {
  const host = useRef<HTMLDivElement>(null);
  const turn = useRef<(angle: number) => void>(() => {});
  const [state, setState] = useState<'loading' | 'ready' | 'fallback'>('loading');

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setState('fallback');
      return;
    }

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, .05, 30);
    camera.position.set(0, 0, 3.65);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.domElement.setAttribute('aria-label', 'Rotatable ghost relief');
    renderer.domElement.setAttribute('role', 'img');
    element.appendChild(renderer.domElement);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI * .34;
    controls.maxPolarAngle = Math.PI * .66;
    const render = () => renderer.render(scene, camera);
    controls.addEventListener('change', render);
    const resize = new ResizeObserver(() => {
      camera.aspect = element.clientWidth / Math.max(element.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(element.clientWidth, element.clientHeight);
      render();
    });
    resize.observe(element);

    let model: Object3D | undefined;
    let alive = true;
    new GLTFLoader().load('/spectres/manor-ghost.glb', ({ scene: ghost }) => {
      if (!alive) {
        disposeModel(ghost);
        return;
      }
      const center = new Box3().setFromObject(ghost).getCenter(new Vector3());
      ghost.position.sub(center);
      scene.add(ghost);
      model = ghost;
      setState('ready');
      render();
    }, undefined, () => { if (alive) setState('fallback'); });

    turn.current = angle => {
      camera.position.applyAxisAngle(new Vector3(0, 1, 0), angle);
      controls.update();
      render();
    };

    return () => {
      alive = false;
      turn.current = () => {};
      resize.disconnect();
      controls.dispose();
      if (model) disposeModel(model);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <section className="ghost-model" aria-label="Ghost model">
    <div ref={host} className="ghost-model-viewport" hidden={state === 'fallback'} />
    {state === 'fallback' && <><img className="ghost-model-fallback" src="/spectres/manor-ghost.webp" alt="Pale Victorian ghost with flowing black hair and a lace dress" />
      <p>Showing the still image. 3D rendering is unavailable in this browser.</p></>}
    {state === 'loading' && <p role="status">Loading ghost model…</p>}
    {state === 'ready' && <div className="dialog-actions">
      <button className="secondary" type="button" onClick={() => turn.current(-Math.PI / 8)}>Rotate left</button>
      <button className="secondary" type="button" onClick={() => turn.current(Math.PI / 8)}>Rotate right</button>
    </div>}
  </section>;
}

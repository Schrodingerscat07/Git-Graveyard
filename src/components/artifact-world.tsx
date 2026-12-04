'use client';

import { useEffect, useRef } from 'react';
import * as T from 'three';
import { disposeScene } from './graveyard-geometry';

export function ArtifactWorld({ open, affected }: { open: boolean; affected: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ alpha: true, antialias: true }); }
    catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    container.append(renderer.domElement);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(36, 1, .1, 30);
    camera.position.set(2.9, 2.25, 4.3);
    camera.lookAt(0, .72, 0);
    const walnut = new T.MeshStandardMaterial({ color: '#573522', roughness: .82 });
    const brass = new T.MeshStandardMaterial({ color: '#a07c44', roughness: .48, metalness: .64 });
    const bottle = new T.MeshStandardMaterial({ roughness: .36, color: affected ? '#738765' : '#8c7d69',
      emissive: affected ? '#344129' : '#000000', emissiveIntensity: .5 });
    function box(parent: T.Object3D, material: T.Material, size: [number, number, number], position: [number, number, number]) {
      const mesh = new T.Mesh(new T.BoxGeometry(...size), material);
      mesh.position.set(...position);
      parent.add(mesh);
    }
    box(scene, walnut, [3, .15, 1.25], [0, .04, 0]);
    box(scene, walnut, [1.45, .16, .83], [0, .25, 0]);
    for (const side of [-1, 1]) {
      box(scene, walnut, [.09, .45, .83], [side * .68, .47, 0]);
      box(scene, walnut, [1.45, .45, .07], [0, .47, side * .38]);
    }
    const hinge = new T.Group();
    hinge.position.set(0, .72, -.38);
    hinge.rotation.x = open ? -1.08 : 0;
    scene.add(hinge);
    box(hinge, walnut, [1.48, .11, .83], [0, .02, .41]);
    box(hinge, brass, [.18, .14, .045], [0, -.04, .82]);
    const vial = new T.Mesh(new T.CylinderGeometry(.12, .22, .36, 24), bottle);
    vial.position.set(0, .62, -.02);
    scene.add(vial);
    box(scene, brass, [.17, .07, .17], [0, .83, -.02]);
    scene.add(new T.HemisphereLight('#e6dfca', '#33241d', 1.5));
    const lamp = new T.PointLight('#ffc083', 24);
    lamp.position.set(-1, 2, 2.5);
    scene.add(lamp);
    const resize = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth, clientHeight);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    });
    resize.observe(container);
    return () => {
      resize.disconnect();
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [open, affected]);
  return <div className="dungeon-world" ref={host} aria-hidden="true" />;
}


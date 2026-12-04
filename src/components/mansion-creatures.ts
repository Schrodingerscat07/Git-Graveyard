import * as T from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { mountCreature } from './creature-model';
import { canWalk, groundElevation, roomAt } from '@/lib/mansion-floor';

// Multi-scale stains and fine relief stay attached to the skin or stone under moving light.
export function weathered(light: string, dark: string, seed: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d')!;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  c.fillStyle = light;
  c.fillRect(0, 0, 256, 256);
  c.fillStyle = dark;
  for (let i = 0; i < 6500; i++) {
    const r = i < 200 ? 2 + random() * 12 : .4 + random() * 1.2;
    c.globalAlpha = i < 200 ? .08 : .25;
    c.beginPath();
    c.ellipse(random() * 256, random() * 256, r, r * .6, random() * Math.PI, 0, 2 * Math.PI);
    c.fill();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: .014, roughness: .84 });
}

export function buildAngels(scene: T.Scene, signal: AbortSignal) {
  const stone = weathered('#aaa498', '#373e36', 791);
  const shade = new T.MeshStandardMaterial({ color: '#494942', roughness: .95 });
  const watchers: { root: T.Object3D; head: T.Object3D }[] = [];
  function registerHead(root: T.Object3D, model: T.Object3D) {
    const head = model.getObjectByName('Head');
    if (head) watchers.push({ root, head });
  }
  const statues = [[-2.6, -10], [2.6, -20]].map(([x, z]) => {
    const root = new T.Group();
    function oval(px: number, py: number, pz: number, w: number, h: number, d: number, tilt = 0, mat = stone) {
      const mesh = new T.Mesh(new T.SphereGeometry(1, 18, 14), mat);
      mesh.position.set(px, py, pz);
      mesh.scale.set(w, h, d);
      mesh.rotation.z = tilt;
      root.add(mesh);
      return mesh;
    }
    const robe = new T.LatheGeometry(Array.from({ length: 32 }, (_, i) => {
      const t = i / 31;
      return new T.Vector2(.46 - .28 * Math.sin(t * Math.PI * .78), t * 1.48);
    }), 48);
    const v = robe.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const a = Math.atan2(v.getX(i), v.getZ(i));
      const fold = 1 + .12 * Math.sin(12 * a + v.getY(i) * 2.4);
      v.setXYZ(i, v.getX(i) * fold, v.getY(i), v.getZ(i) * fold);
    }
    robe.computeVertexNormals();
    root.add(new T.Mesh(robe, stone));
    oval(0, 1.48, 0, .27, .32, .17);
    oval(0, 1.91, -.05, .19, .25, .16);
    oval(0, 1.88, .05, .145, .19, .13);
    oval(0, 1.87, .18, .033, .057, .037);
    oval(0, 1.813, .173, .047, .009, .012, 0, shade);
    const eyes: T.Group[] = [];
    for (let curl = 0; curl < 17; curl++) {
      const angle = curl * 2.4;
      const radius = .15 * Math.sqrt(curl / 17);
      oval(radius * Math.cos(angle), 2.07 + .06 * (1 - curl / 17), radius * Math.sin(angle),
        .047, .034, .042, angle);
    }
    for (const side of [-1, 1]) {
      oval(side * .064, 1.92, .161, .048, .028, .021, side * .14, shade);
      const eye = new T.Group();
      eye.position.set(side * .064, 1.919, .178);
      const globe = new T.Mesh(new T.SphereGeometry(.025, 20, 14),
        new T.MeshStandardMaterial({ color: '#dedace', roughness: .38 }));
      const iris = new T.Mesh(new T.SphereGeometry(.015, 16, 10), shade);
      iris.scale.z = .31;
      iris.position.z = .022;
      eye.add(globe, iris);
      root.add(eye);
      eyes.push(eye);
      oval(side * .065, 1.951, .166, .058, .014, .021, side * .17);
      oval(side * .24, 1.52, .18, .075, .09, .24).rotation.x = side * .18;
      oval(side * .22, 1.52 + side * .045, .52, .057, .062, .17);
      oval(side * .22, 1.52 + side * .045, .71, .065, .033, .085);
      for (let f = 0; f < 4; f++) {
        oval(side * .22 + (f - 1.5) * .029, 1.517 + side * .045, .80, .014, .014, .068 - .009 * Math.abs(f - 1));
      }
      oval(side * .34, 1.64, -.15, .19, .49, .12, -side * .42);
      for (let f = 0; f < 11; f++) {
        const t = f / 10;
        oval(side * (.31 + .49 * t), 1.56 + .43 * t, -.23, .076, .43 - .09 * t, .053, -side * (.29 + .38 * t));
      }
    }
    root.position.set(x, groundElevation(x, z), z);
    scene.add(root);
    const animateModel = mountCreature(root, 'stone-angel', signal, 0, model => {
      registerHead(root, model);
      if (z !== -10) return;
      // Solid wall tiles between the wing entrances, facing across the central aisle.
      for (const side of [-1, 1]) {
        for (const station of [-9, -6, 3, 6, 15]) {
          const sentinel = clone(model);
          sentinel.position.set(side * 4.17, .08, station);
          sentinel.rotation.y = -side * Math.PI / 2;
          scene.add(sentinel);
          registerHead(sentinel, sentinel);
        }
      }
    });
    return { root, eyes, animateModel };
  });
  const frustum = new T.Frustum(), matrix = new T.Matrix4(), bounds = new T.Sphere();
  const localPlayer = new T.Vector3();
  return (camera: T.PerspectiveCamera, dt: number, calm: boolean) => {
    if (calm) return;
    for (const { root, head } of watchers) {
      root.worldToLocal(localPlayer.copy(camera.position));
      const x = localPlayer.x - head.position.x, z = localPlayer.z - head.position.z;
      const yaw = T.MathUtils.clamp(Math.atan2(x, z), -.74, .74);
      const pitch = -Math.atan2(localPlayer.y - head.position.y, Math.hypot(x, z));
      head.rotation.order = 'YXZ';
      head.rotation.y = T.MathUtils.damp(head.rotation.y, yaw, 2.4, dt);
      head.rotation.x = T.MathUtils.damp(head.rotation.x, T.MathUtils.clamp(pitch,-.28,.28), 2.4, dt);
    }
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const { root, eyes, animateModel } of statues) {
      root.worldToLocal(localPlayer.copy(camera.position));
      for (const eye of eyes) {
        const dx = localPlayer.x - eye.position.x;
        const dz = localPlayer.z - eye.position.z;
        eye.rotation.order = 'YXZ';
        eye.rotation.y = T.MathUtils.clamp(Math.atan2(dx, dz), -1.05, 1.05);
        eye.rotation.x = -T.MathUtils.clamp(Math.atan2(localPlayer.y - eye.position.y, Math.hypot(dx, dz)), -.58, .58);
      }
      bounds.center.copy(root.position).y += 1.15;
      bounds.radius = 1.5;
      if (frustum.intersectsSphere(bounds)) continue;
      const dx = camera.position.x - root.position.x, dz = camera.position.z - root.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance < 2.1 || distance > 16) continue;
      const step = Math.min(distance - 2.1, dt * 1.55) / distance;
      const x = root.position.x + dx * step, z = root.position.z + dz * step;
      if (!canWalk(x, z) || roomAt(x,z) !== roomAt(root.position.x,root.position.z)) continue;
      animateModel("SilentStep", dt);
      root.position.set(x, groundElevation(x,z), z);
      root.rotation.y = Math.atan2(dx,dz);
    }
  };
}

export function buildFlock(scene: T.Scene) {
  const group = new T.Group();
  const dark = new T.MeshStandardMaterial({ color: '#221b20', roughness: .77, side: T.DoubleSide });
  const outline = new T.Shape();
  outline.moveTo(0, 0);
  outline.quadraticCurveTo(.1, .11, .25, .065);
  outline.quadraticCurveTo(.20, .045, .17, -.035);
  outline.quadraticCurveTo(.12, .005, .095, -.075);
  outline.quadraticCurveTo(.05, -.045, 0, -.09);
  const membrane = new T.ShapeGeometry(outline);
  const body = new T.SphereGeometry(.045, 10, 8);
  const bats = Array.from({length: 28}, (_, i) => {
    const bat = new T.Group();
    const chest = new T.Mesh(body, dark);
    chest.scale.set(.72, 1.5, .72);
    bat.add(chest);
    const wings = [-1, 1].map(side => {
      const wing = new T.Mesh(membrane, dark);
      wing.scale.x = side;
      bat.add(wing);
      return wing;
    });
    group.add(bat);
    return { bat, wings, angle: i * 2.39996, phase: Math.random() * 6.28 };
  });
  group.visible = false;
  scene.add(group);
  return (origin: T.Vector3, elapsed: number) => {
    group.visible = elapsed > 0 && elapsed < 1.3;
    if (!group.visible) return;
    group.position.copy(origin);
    bats.forEach(({ bat, wings, angle, phase }, i) => {
      const t = Math.max(0, elapsed - i * .008);
      const radius = .11 + t * (1.1 + .5 * Math.sin(phase));
      const heading = angle + .45 * t;
      bat.position.set(radius * Math.cos(heading), .7 - i / 22 + t * 1.4, radius * Math.sin(heading));
      bat.rotation.set(-.35, -heading, Math.sin(t * 5 + phase) * .3);
      bat.scale.setScalar(Math.min(1, t * 12, (1.3 - elapsed) * 5));
      wings.forEach((wing,j) => { wing.rotation.y = (j ? 1 : -1) * Math.sin(phase + t * 34) * .87; });
    });
  };
}

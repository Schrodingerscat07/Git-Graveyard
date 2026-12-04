import * as T from 'three';
import { canWalk, groundElevation, roomAt } from '@/lib/mansion-floor';
import { advanceExposure, defenseStage, exposureRequired } from '@/lib/torch-defense';
import type { RoomId } from '@/lib/rooms';
import { buildZombie } from './mansion-zombie';

export type DefenseStatus = { stage: 'idle' | 'approaching' | 'grabbed' | 'repelled'; percent: number };
const idle: DefenseStatus = { stage: 'idle', percent: 0 };

export function buildTorchDefense(scene: T.Scene, camera: T.PerspectiveCamera, onChange: (status: DefenseStatus) => void,
  play: (sound: 'grab' | 'repel') => void) {
  scene.add(camera);
  const torch = new T.Group();
  torch.position.set(.34, -.31, -.58);
  torch.rotation.x = .13;
  camera.add(torch);
  const metal = new T.MeshStandardMaterial({ color: '#4a493f', metalness: .65, roughness: .4 });
  const grip = new T.MeshStandardMaterial({ color: '#211a17', roughness: .95 });
  const emitter = new T.MeshBasicMaterial({ color: '#7acfff' });
  function part(radius: number, back: number, length: number, z: number, material: T.Material) {
    const shape = new T.Mesh(new T.CylinderGeometry(back, radius, length, 20).rotateX(Math.PI / 2), material);
    shape.position.z = z;
    torch.add(shape);
  }
  part(.052, .046, .32, .02, grip);
  part(.105, .059, .14, -.18, metal);
  part(.088, .088, .019, -.263, emitter);
  for (let index = 0; index < 4; index++) part(.062, .062, .023, -.058 + index * .042, metal);

  const light = new T.SpotLight('#529dff', 45, 12, .29, .55, 1.4);
  light.position.set(.16, -.12, -.02);
  light.target.position.set(0, 0, -10);
  camera.add(light, light.target);

  const zombie = buildZombie();
  const root = zombie.root;
  root.visible = false;
  scene.add(root);
  const forward = new T.Vector3();
  const aim = new T.Vector3();
  const center = new T.Vector3();
  let next = performance.now() + 12500 + Math.random() * 8500;
  let elapsed = 0;
  let defeatedAt = 0;
  let stage: DefenseStatus['stage'] = 'idle';
  let percent = 0;
  let previousRoom: RoomId | undefined;

  function update(nextStage: DefenseStatus['stage'], progress = 0) {
    if (nextStage !== stage || progress !== percent) onChange({ stage: nextStage, percent: progress });
    stage = nextStage;
    percent = progress;
  }

  function spawn(room: RoomId) {
    const player = camera.position;
    camera.getWorldDirection(forward);
    const heading = Math.atan2(forward.x, forward.z);
    for (const turn of [0, .65, -.65, 1.3, -1.3, Math.PI]) {
      const angle = heading + turn + (Math.random() - .5) * .35;
      for (const distance of [4.4, 3.4, 2.55]) {
        const x = player.x + Math.sin(angle) * distance;
        const z = player.z + Math.cos(angle) * distance;
        if (roomAt(x, z) !== room || !canWalk(x, z)) continue;
        root.position.set(x, groundElevation(x, z), z);
        root.visible = true;
        elapsed = 0;
        update('approaching');
        return true;
      }
    }
    return false;
  }

  function clearLine() {
    const player = camera.position;
    for (let fraction = .14; fraction < 1; fraction += .13) {
      const x = T.MathUtils.lerp(player.x, root.position.x, fraction);
      const z = T.MathUtils.lerp(player.z, root.position.z, fraction);
      if (!canWalk(x, z)) return false;
    }
    return true;
  }

  function frame(now: number, delta: number, room: RoomId, inactive: boolean, pause: boolean) {
    if (inactive || (previousRoom && previousRoom !== room)) {
      if (stage !== 'idle') next = now + 11000 + Math.random() * 8000;
      root.visible = false;
      elapsed = 0;
      update('idle');
    }
    previousRoom = room;
    if (inactive || pause) {
      if (pause && elapsed > 0) { elapsed = 0; update(stage); }
      return;
    }
    if (stage === 'idle') {
      if (now >= next && !spawn(room)) next = now + 2300;
      return;
    }
    if (stage === 'repelled') {
      const completion = T.MathUtils.clamp((now - defeatedAt) / 720, 0, 1);
      zombie.pose(now / 1000, true, completion);
      if (completion === 1) {
        root.visible = false;
        next = now + 15000 + Math.random() * 14500;
        update('idle');
      }
      return;
    }

    const player = camera.position;
    const dx = player.x - root.position.x;
    const dz = player.z - root.position.z;
    const distance = Math.hypot(dx, dz);
    if (stage !== 'grabbed' && distance > 1 && elapsed === 0) {
      const speed = .97 * delta / distance;
      const x = root.position.x + dx * speed;
      const z = root.position.z + dz * speed;
      if (canWalk(x, root.position.z)) root.position.x = x;
      if (canWalk(root.position.x, z)) root.position.z = z;
      root.position.y = groundElevation(root.position.x, root.position.z);
    }
    root.rotation.y = Math.atan2(dx, dz);
    camera.getWorldDirection(forward);
    center.copy(root.position).y += stage === 'grabbed' ? .67 : 1.17;
    aim.copy(center).sub(player);
    const range = aim.length();
    const visible = clearLine();
    const focused = range <= 7 && forward.dot(aim.normalize()) >= Math.cos(.255) && visible;
    elapsed = advanceExposure(elapsed, delta, focused);
    const outcome = defenseStage(visible ? distance : Infinity, elapsed, stage === 'grabbed');
    if (outcome === 'repelled') {
      defeatedAt = now;
      play('repel');
    } else if (outcome === 'grabbed' && stage !== 'grabbed') play('grab');
    zombie.pose(now / 1000, outcome === 'grabbed', 0);
    update(outcome, Math.floor(elapsed / exposureRequired * 100));
  }

  return { frame, grabbed: () => stage === 'grabbed', active: () => stage === 'approaching' || stage === 'grabbed' };
}

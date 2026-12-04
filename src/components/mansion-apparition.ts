import * as T from 'three';
import type { RoomId } from '@/lib/rooms';

const styles = {
  hall: ['#34332d', '#999c8e', 1.13],
  graveyard: ['#77766d', '#babcad', 1],
  dungeon: ['#473e35', '#777e77', 1.14],
  basement: ['#363d31', '#9d9b72', .76],
  library: ['#645247', '#9e9c96', .87],
  chapel: ['#918576', '#9b8e7b', 1.18],
  observatory: ['#354957', '#8198a6', .91],
  'clock-tower': ['#544b44', '#bca794', .98]
} as const;

export function makeApparition(room: RoomId) {
  const [cloth, complexion, height] = styles[room];
  const ghost = new T.Group();
  const garment = new T.MeshStandardMaterial({ color: cloth, roughness: .93, transparent: true, opacity: .81 });
  const skin = new T.MeshStandardMaterial({ color: complexion, roughness: .95 });
  const hair = new T.MeshStandardMaterial({ color: '#181515', roughness: .91 });
  const eyes = new T.MeshBasicMaterial({ color: room === 'observatory' ? '#b3d5d9' : '#dab785' });
  const wide = room === 'basement' || room === 'hall';

  function shape(geometry: T.BufferGeometry, material: T.Material, x: number, y: number, z: number, tilt = 0) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.z = tilt;
    ghost.add(mesh);
    return mesh;
  }
  const skirt = new T.CylinderGeometry(.19, room === 'graveyard' || room === 'library' ? .49 : .28, .9, 28, 8, true);
  const vertices = skirt.attributes.position;
  for (let index = 0; index < vertices.count; index++) {
    const x = vertices.getX(index);
    const y = vertices.getY(index);
    const z = vertices.getZ(index);
    const angle = Math.atan2(z, x);
    const fold = 1 + .14 * Math.sin(angle * 8 + y * 2);
    vertices.setXYZ(index, x * fold, y + (y < -.4 ? Math.sin(angle * 7) * .08 : 0), z * fold);
  }
  skirt.computeVertexNormals();
  shape(skirt, garment, 0, -.43, 0);
  shape(new T.CapsuleGeometry(.235, .31, 8, 20).scale(1, 1, .65), garment, 0, .17, 0);
  shape(new T.SphereGeometry(.15, 24, 16).scale(.84, 1.21, .91), skin, 0, .67, .024);
  shape(new T.SphereGeometry(.16, 24, 16).scale(.99, 1.19, .77), hair, 0, .71, -.049);
  if (room === 'library' || room === 'graveyard' || room === 'hall') {
    for (const side of [-1, 1]) shape(new T.CapsuleGeometry(.043, .38, 6, 10), hair, side * .125, .51, -.008, side * .11);
  }
  for (const side of [-1, 1]) {
    shape(new T.SphereGeometry(.014, 10, 8).scale(1.4, .55, 1), eyes, side * .052, .685, .151);
    shape(new T.CapsuleGeometry(.063, wide ? .44 : .29, 7, 12), garment, side * (wide ? .35 : .23), .13, .025, side * (wide ? 1.04 : .18));
    shape(new T.CapsuleGeometry(.035, .24, 6, 12), skin, side * (wide ? .66 : .29), wide ? .06 : -.24, .035, side * (wide ? 1.32 : .17));
    if (wide) shape(new T.CapsuleGeometry(.051, .36, 6, 12), garment, side * .12, -.99, .025, side * .21);
  }
  if (room === 'clock-tower') {
    shape(new T.CylinderGeometry(.12, .15, .19, 18), hair, 0, .89, -.02);
    shape(new T.CylinderGeometry(.25, .25, .027, 20), hair, 0, .79, -.025);
  }
  if (room === 'chapel') shape(new T.TorusGeometry(.18, .011, 6, 32), garment, 0, .93, -.06);
  ghost.scale.setScalar(height);
  return ghost;
}


import * as T from 'three';

export function buildZombie() {
  const root = new T.Group();
  const torso = new T.Group();
  torso.position.y = .91;
  root.add(torso);
  const bone = new T.MeshStandardMaterial({ color: '#8e9670', roughness: .88 });
  const shadow = new T.MeshStandardMaterial({ color: '#252522', roughness: 1 });
  const cloth = new T.MeshStandardMaterial({ color: '#393d32', roughness: .96 });
  const cavities = new T.MeshBasicMaterial({ color: '#181b16' });
  const eyes = new T.MeshBasicMaterial({ color: '#aabc80' });

  function add(parent: T.Object3D, geometry: T.BufferGeometry, material: T.Material, x: number, y: number, z: number) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function limb(parent: T.Object3D, x: number, y: number, length: number, width: number) {
    const pivot = new T.Group();
    pivot.position.set(x, y, 0);
    parent.add(pivot);
    add(pivot, new T.CapsuleGeometry(width, length - width * 2, 6, 12), bone, 0, -length * .48, 0);
    add(pivot, new T.CapsuleGeometry(width * 1.42, length * .54, 5, 11), cloth, -.019, -length * .33, -.03);
    add(pivot, new T.SphereGeometry(width * 1.2, 12, 8), bone, 0, -length, .012);
    return pivot;
  }

  add(torso, new T.CapsuleGeometry(.19, .48, 8, 18).scale(1.33, 1, .7), shadow, 0, .24, 0);
  add(torso, new T.TorusGeometry(.185, .055, 8, 23).scale(1.12, .63, .78), bone, 0, -.02, .01);
  add(torso, new T.CapsuleGeometry(.027, .39, 6, 10), bone, 0, .25, .14);
  for (const side of [-1, 1]) {
    for (let row = 0; row < 5; row++) {
      const y = .51 - row * .078;
      const width = .267 - row * .012;
      const rib = new T.CatmullRomCurve3([
        new T.Vector3(side * .045, y - .025, .171), new T.Vector3(side * width * .69, y - .064, .149),
        new T.Vector3(side * width, y - .018, .061), new T.Vector3(side * width * .8, y + .028, -.087)
      ]);
      add(torso, new T.TubeGeometry(rib, 10, .024, 7, false), bone, 0, 0, 0);
    }
  }
  const head = new T.Group();
  head.position.set(0, .73, .065);
  torso.add(head);
  add(head, new T.SphereGeometry(.153, 26, 18).scale(.94, 1.11, .87), bone, 0, .068, 0);
  add(head, new T.SphereGeometry(.102, 18, 12).scale(1.02, .56, .71), bone, 0, -.05, .07);
  add(head, new T.SphereGeometry(.075, 14, 10).scale(1, .34, .55), cavities, 0, -.03, .126);
  for (const side of [-1, 1]) {
    add(head, new T.SphereGeometry(.052, 13, 9).scale(1, .78, .37), cavities, side * .057, .06, .124);
    add(head, new T.SphereGeometry(.019, 10, 8), eyes, side * .056, .059, .141);
  }
  const arms = [-1, 1].map(side => {
    const upper = limb(torso, side * .276, .482, .32, .044);
    const lower = limb(upper, 0, -.31, .36, .039);
    const hand = add(lower, new T.SphereGeometry(.058, 12, 9).scale(.74, 1.22, .48), bone, 0, -.375, .005);
    for (let finger = 0; finger < 4; finger++) add(hand, new T.CapsuleGeometry(.009, .061, 4, 7), bone, (finger - 1.5) * .022, -.057, .017);
    return { upper, lower };
  });
  const legs = [-1, 1].map(side => {
    const upper = limb(root, side * .115, .88, .43, .058);
    const lower = limb(upper, 0, -.43, .37, .049);
    add(lower, new T.SphereGeometry(.083, 13, 9).scale(.65, .36, 1.22), bone, 0, -.39, .04);
    return { upper, lower };
  });

  function pose(time: number, grabbed: boolean, dissolve: number) {
    const stride = Math.sin(time * 5.8);
    torso.position.y = grabbed ? .56 : .92 + Math.abs(stride) * .028;
    torso.rotation.x = grabbed ? 1.02 : .26 + stride * .075;
    torso.rotation.z = stride * (grabbed ? .035 : .085);
    head.rotation.x = grabbed ? -.62 : -.2;
    head.rotation.z = .17 + stride * .09;
    arms.forEach(({ upper, lower }, index) => {
      upper.rotation.x = (grabbed ? -2.34 : -1.13) + stride * (index ? -.24 : .24);
      upper.rotation.z = index ? .22 : -.24;
      lower.rotation.x = grabbed ? -.24 : -.5;
    });
    legs.forEach(({ upper, lower }, index) => {
      upper.rotation.x = (grabbed ? -1.25 : 0) + stride * (index ? .45 : -.45);
      lower.rotation.x = grabbed ? 1.75 : Math.max(0, (index ? -stride : stride) * .61);
    });
    root.scale.setScalar(Math.max(.015, 1 - dissolve));
  }

  return { root, pose };
}

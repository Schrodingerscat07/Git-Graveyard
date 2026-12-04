import * as T from 'three';

export function stoneTexture(kind: 'stone' | 'soil' | 'wood') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const colors = kind === 'stone' ? [91, 94, 87] : kind === 'soil' ? [47, 42, 32] : [104, 57, 30];
  const pixels = ctx.createImageData(256, 256);
  let seed = 47;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const noise = random() * 31 - 15 + Math.sin(x * .09 + y * .16) * 7;
    const grain = kind === 'wood' ? Math.sin(x * .76 + Math.sin(y * .028) * 2) * 14 : 0;
    const index = (y * 256 + x) * 4;
    for (let channel = 0; channel < 3; channel++) pixels.data[index + channel] = colors[channel] + noise + grain;
    pixels.data[index + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.MirroredRepeatWrapping;
  new T.ImageLoader().load('/graveyard/' + kind + '.webp', image => {
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    texture.needsUpdate = true;
  });
  return texture;
}

export function buildGrounds(scene: T.Scene) {
  const soil = stoneTexture('soil');
  soil.repeat.set(14, 14);
  const fadeStrip = document.createElement('canvas');
  fadeStrip.width = 4;
  fadeStrip.height = 128;
  const fadeContext = fadeStrip.getContext('2d')!;
  const fade = fadeContext.createLinearGradient(0, 0, 0, 128);
  fade.addColorStop(0, '#000');
  fade.addColorStop(.59, '#000');
  fade.addColorStop(.73, '#767676');
  fade.addColorStop(.85, '#fff');
  fade.addColorStop(1, '#fff');
  fadeContext.fillStyle = fade;
  fadeContext.fillRect(0, 0, 4, 128);
  const groundFade = new T.CanvasTexture(fadeStrip);
  const rock = stoneTexture('stone');
  const stone = new T.MeshStandardMaterial({ map: rock, roughness: .91 });
  const iron = new T.MeshStandardMaterial({ color: '#252829', roughness: .66, metalness: .55 });
  const bark = new T.MeshStandardMaterial({ color: '#302923', roughness: 1 });
  const ground = new T.Mesh(new T.PlaneGeometry(64, 59), new T.MeshStandardMaterial({
    map: soil, roughness: .72, color: '#a49d88', alphaMap: groundFade, transparent: true, depthWrite: false
  }));
  ground.renderOrder = -1;
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -13;
  scene.add(ground);

  function box(width: number, height: number, depth: number, x: number, y: number, z: number, material: T.Material = stone) {
    const mesh = new T.Mesh(new T.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }
  function bar(start: T.Vector3, end: T.Vector3, radius: number, material: T.Material) {
    const direction = end.clone().sub(start);
    const object = new T.Mesh(new T.CylinderGeometry(radius * .63, radius, direction.length(), 5), material);
    object.position.copy(start).lerp(end, .5);
    object.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
    scene.add(object);
  }
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 4; col++) {
      const slab = box(.73, .043, .74, (col - 1.5) * .77 + (row % 2) * .11, .021, 6 - row * .83);
      slab.rotation.y = Math.sin(row * col * .7) * .055;
    }
  }
  const graveOutline = new T.Shape().moveTo(-.38, 0).lineTo(-.38, .77)
    .quadraticCurveTo(-.34, 1.02, 0, 1.17).quadraticCurveTo(.34, 1.02, .38, .77).lineTo(.38, 0).closePath();
  const grave = new T.ExtrudeGeometry(graveOutline, { depth: .19, bevelThickness: .035, bevelSize: .037, bevelSegments: 1 });
  for (let index = 0; index < 24; index++) {
    const side = index % 2 ? 1 : -1;
    const x = side * (3.7 + Math.sin(index * 12.5) ** 2 * 5);
    const z = 3.2 - Math.floor(index / 2) * 1.53;
    const mesh = new T.Mesh(grave, stone);
    mesh.position.set(x, .12, z);
    mesh.rotation.set(Math.sin(index) * .11, Math.sin(index * 2) * .56, Math.sin(index * 2.5) * .11);
    mesh.scale.setScalar(.8 + (index % 5) * .08);
    scene.add(mesh);
  }
  for (const side of [-1, 1]) {
    const x = side * 10;
    for (let i = 0; i < 31; i++) {
      const z = 5 - i * .56;
      bar(new T.Vector3(x, .1, z), new T.Vector3(x, 1.68 + (i % 3) * .09, z), .044, iron);
      if (i % 7 === 0) box(.31, 1.9, .35, x, .95, z);
    }
    box(.062, .062, 17, x, .5, -3.4, iron);
    box(.062, .062, 17, x, 1.27, -3.4, iron);
    for (let i = 0; i < 3; i++) {
      const xTree = side * (8 + (i % 3) * 3);
      const z = 2 - i * 5;
      const top = new T.Vector3(xTree + Math.sin(i) * 1.5, 5 + i % 3, z);
      bar(new T.Vector3(xTree, 0, z), top, .29, bark);
      for (let fork = 0; fork < 5; fork++) {
        const start = new T.Vector3(xTree, 2.3 + fork * .6, z).lerp(top, .22);
        const end = start.clone().add(new T.Vector3(Math.sin(i + fork * 3) * 2.6, 1.3 + fork * .21, Math.cos(i + fork * 2) * 1.7));
        bar(start, end, .10, bark);
        bar(end, end.clone().add(new T.Vector3(Math.cos(fork * 2) * 1.15, .85, .4)), .038, bark);
      }
    }
  }
  scene.add(new T.HemisphereLight('#bac9df', '#514338', 2.2));
  const moon = new T.DirectionalLight('#a5c3e7', 1.8);
  moon.position.set(-6, 9, -12);
  scene.add(moon);
  for (const x of [-4.4, 4.4]) {
    box(.19, 1.44, .19, x, .72, 3.45, iron);
    box(.38, .07, .38, x, 1.46, 3.45, iron);
    box(.38, .07, .38, x, 1.88, 3.45, iron);
    for (const dx of [-.16, .16]) for (const dz of [-.16, .16]) {
      box(.034, .42, .034, x + dx, 1.67, 3.45 + dz, iron);
    }
    const flame = new T.Mesh(new T.ConeGeometry(.105, .34, 12), new T.MeshBasicMaterial({ color: '#ffb657' }));
    flame.position.set(x, 1.67, 3.45);
    scene.add(flame);
    const light = new T.PointLight('#ffac57', 28, 9, 1.85);
    light.position.set(x, 1.9, 3.45);
    scene.add(light);
  }

  const mistMap = document.createElement('canvas');
  mistMap.width = mistMap.height = 128;
  const context = mistMap.getContext('2d')!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#c2ccd077');
  gradient.addColorStop(1, '#c2ccd000');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const mistMaterial = new T.SpriteMaterial({
    map: new T.CanvasTexture(mistMap), transparent: true, opacity: .26, depthWrite: false
  });
  return Array.from({ length: 7 }, (_, index) => {
    const sprite = new T.Sprite(mistMaterial);
    sprite.position.set((index - 3) * 3.3, .42, -5 - (index % 3) * 3.5);
    sprite.scale.set(14, 1.4, 1);
    scene.add(sprite);
    return sprite;
  });
}

export function makeCoffin(wood: T.Texture) {
  const shape = new T.Shape().moveTo(-.28, -1.12).lineTo(.28, -1.12).lineTo(.48, -.59)
    .lineTo(.32, 1.08).lineTo(-.32, 1.08).lineTo(-.48, -.59).closePath();
  const tray = new T.ExtrudeGeometry(shape, { depth: .32, bevelThickness: .046, bevelSize: .045, bevelSegments: 2 });
  const cover = new T.ExtrudeGeometry(shape, { depth: .10, bevelThickness: .042, bevelSize: .035, bevelSegments: 1 });
  const walnut = new T.MeshStandardMaterial({ map: wood, roughness: .73 });
  const velvet = new T.MeshStandardMaterial({ color: '#36191d', roughness: .95 });
  const brass = new T.MeshStandardMaterial({ color: '#ae874a', metalness: .59, roughness: .43 });
  const root = new T.Group();
  const base = new T.Mesh(tray, walnut);
  base.rotation.x = -Math.PI / 2;
  root.add(base);
  const interior = new T.Mesh(new T.ShapeGeometry(shape), velvet);
  interior.rotation.x = -Math.PI / 2;
  interior.scale.set(.88, .92, 1);
  interior.position.y = .366;
  root.add(interior);
  const pivot = new T.Group();
  pivot.position.set(-.45, .39, 0);
  const lid = new T.Mesh(cover, walnut);
  lid.rotation.x = -Math.PI / 2;
  lid.position.x = .45;
  pivot.add(lid);
  for (const [width, z] of [[.38, -.36], [.065, 0]] as const) {
    const emblem = new T.Mesh(new T.BoxGeometry(width, .022, width > .1 ? .052 : .62), brass);
    emblem.position.set(.45, .151, z);
    pivot.add(emblem);
  }
  for (const z of [-.64, .35]) {
    for (const x of [-.39, .39]) {
      const handle = new T.Mesh(new T.TorusGeometry(.09, .018, 6, 12), brass);
      handle.rotation.y = Math.PI / 2;
      handle.position.set(x, .23, z);
      root.add(handle);
    }
  }
  root.add(pivot);
  return { root, lid: pivot };
}

export function disposeScene(root: T.Object3D) {
  const disposed = new Set<object>();
  function once(item?: { dispose: () => void } | null) {
    if (item && !disposed.has(item)) { disposed.add(item); item.dispose(); }
  }
  root.traverse(object => {
    if (object instanceof T.Mesh) once(object.geometry);
    if (object instanceof T.Mesh || object instanceof T.Sprite) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) { once(material.map); once(material.alphaMap); once(material); }
    }
  });
}

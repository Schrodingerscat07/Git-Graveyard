import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { exhibits, groundElevation, isUpperRoom, passages, roomCeiling, tileAt, tiles, tileSize } from '@/lib/mansion-floor';
import { landscape } from './mansion-paintings';
import { makeCoffin } from './graveyard-geometry';
import { findRoom, type RoomId } from '@/lib/rooms';

function surface(base: string, kind: 'plank' | 'stone' | 'plaster') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d')!;
  context.fillStyle = base;
  context.fillRect(0, 0, 256, 256);
  let seed = 9201;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < 4600; i++) {
    context.fillStyle = random() > .52 ? '#d3b69216' : '#120e0c24';
    context.fillRect(random() * 256, random() * 256, kind === 'plank' ? random() * 85 + 1 : random() * 7 + 1, random() * 2 + .6);
  }
  if (kind === 'plank') for (let y = 0; y < 256; y += 43) {
    context.fillStyle = '#110e0cb0';
    context.fillRect(0, y, 256, 2);
    context.fillRect((y * 7) % 256, y, 2, 43);
  }
  if (kind === 'stone') for (let y = 0; y < 256; y += 64) {
    context.fillStyle = '#201d1cc0';
    context.fillRect(0, y, 256, 3);
    for (let x = (y / 64 % 2) * 64; x < 256; x += 128) context.fillRect(x, y, 3, 64);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function buildMansion(scene: T.Scene) {
  const wood = new T.MeshStandardMaterial({ map: surface('#482d20', 'plank'), roughness: .81 });
  const stone = new T.MeshStandardMaterial({ map: surface('#4d4942', 'stone'), roughness: .94 });
  const plaster = new T.MeshStandardMaterial({ map: surface('#574d3d', 'plaster'), roughness: .95 });
  const iron = new T.MeshStandardMaterial({ color: '#282527', roughness: .68, metalness: .5 });
  const brass = new T.MeshStandardMaterial({ color: '#977447', roughness: .48, metalness: .57 });
  const rug = new T.MeshStandardMaterial({ color: '#492721', roughness: .99 });
  const light = new T.MeshBasicMaterial({ color: '#ffd2a0' });
  const coldGlass = new T.MeshBasicMaterial({ color: '#4d6478' });
  const cube = new T.BoxGeometry(1, 1, 1);
  const geometry = new T.Group();
  scene.add(geometry);

  function box(mat: T.Material, x: number, y: number, z: number, width: number, height: number, depth: number, parent: T.Object3D = geometry) {
    const mesh = new T.Mesh(cube, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(width, height, depth);
    parent.add(mesh);
    return mesh;
  }

  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
  for (const tile of tiles.values()) {
    const x = tile.x * tileSize;
    const z = tile.z * tileSize;
    const outdoors = tile.room === 'graveyard' && !tile.passage;
    const underground = tile.room === 'basement' || tile.room === 'dungeon';
    const elevation = groundElevation(x, z);
    const stairs = tile.passage && isUpperRoom(tile.room);
    if (stairs) {
      for (let step = 0; step < 7; step++) {
        const tread = tileSize / 7;
        const sx = x - tileSize / 2 + (step + .5) * tread;
        const height = groundElevation(sx, z);
        box(wood, sx, height / 2 - .13, z, tread + .015, height + .26, tileSize);
        box(rug, sx, height + .015, z, tread, .03, 1.02);
      }
    } else box(underground || outdoors ? stone : wood, x, elevation - .12, z, tileSize, .24, tileSize);
    if (!outdoors) box(plaster, x, elevation + roomCeiling + .55, z, tileSize, .24, tileSize);
    if (tile.room === 'hall' && tile.x === 0) box(rug, x, .01, z, 1.65, .025, tileSize);
    directions.forEach(([dx, dz]) => {
      if (tileAt(tile.x + dx, tile.z + dz)) return;
      const wx = x + dx * tileSize / 2;
      const wz = z + dz * tileSize / 2;
      const wall = new T.Group();
      wall.position.set(wx, elevation, wz);
      wall.rotation.y = dx ? Math.PI / 2 : 0;
      geometry.add(wall);
      if (outdoors) {
        box(stone, 0, .28, 0, tileSize, .56, .24, wall);
        for (let bar = -1.25; bar <= 1.26; bar += .25) box(iron, bar, 1, 0, .035, 1.12, .04, wall);
        box(iron, 0, 1.52, 0, tileSize, .055, .055, wall);
        return;
      }
      box(underground ? stone : plaster, 0, 2, 0, tileSize, 5.1, .19, wall);
      box(wood, 0, .55, 0, tileSize, 1.1, .22, wall);
      for (const y of [.13, 1.1, 3.66]) box(wood, 0, y, 0, tileSize, .12, .28, wall);
      for (const p of [-1.46, 1.46]) box(wood, p, 2, 0, .12, 4, .28, wall);
      if (tile.room === 'hall' && dx === 1 && [3, 1, -1].includes(tile.z)) {
        const panel = (3 - tile.z) / 2;
        box(wood, 0, 2.83, -.14, 1.57, 1.57, .12, wall);
        box(brass, 0, 2.83, -.21, 1.47, 1.47, .05, wall);
        const painting = new T.Mesh(new T.PlaneGeometry(1.37, 1.37), landscape(panel));
        painting.position.set(0, 2.83, -.25);
        painting.rotation.y = Math.PI;
        wall.add(painting);
        if (panel === 2) {
          // A shallow negative relief: the nose recedes farther than the cheeks.
          const relief = new T.PlaneGeometry(.62, .82, 40, 48);
          const vertices = relief.attributes.position;
          for (let i = 0; i < vertices.count; i++) {
            const x = vertices.getX(i), y = vertices.getY(i);
            const oval = Math.max(0, 1 - (x / .3) ** 2 - (y / .39) ** 2);
            const nose = Math.exp(-((x / .05) ** 2 + (y / .12) ** 2));
            const sockets = Math.exp(-(((Math.abs(x) - .11) / .064) ** 2 + ((y - .09) / .047) ** 2));
            vertices.setZ(i, -oval * (.082 + .082 * nose - .052 * sockets));
          }
          relief.computeVertexNormals();
          const mask = new T.Mesh(relief, new T.MeshStandardMaterial({ color: '#c6ac8c', roughness: .92 }));
          mask.position.set(0, .02, .18);
          painting.add(mask);
        }
      } else if ((tile.x + tile.z) % 2 === 0 && !tile.passage) {
        box(brass, 0, 2.25, 0, .32, .12, .38, wall);
        box(light, 0, 2.42, 0, .08, .23, .39, wall);
      }
    });
    if (tile.room === 'hall' && tile.x === 0 && tile.z % 3 === 0) {
      const ring = new T.Mesh(new T.TorusGeometry(.54, .055, 10, 32).rotateX(Math.PI / 2), brass);
      ring.position.set(x, 3.04, z);
      geometry.add(ring);
      box(iron, x, 3.5, z, .047, 1, .047);
      for (let arm = 0; arm < 6; arm++) {
        const angle = arm * Math.PI / 3;
        const tx = x + Math.cos(angle) * .54;
        const tz = z + Math.sin(angle) * .54;
        box(brass, tx, 3.08, tz, .11, .08, .11);
        box(light, tx, 3.18, tz, .047, .14, .047);
      }
    }
    if (tile.passage && !stairs) {
      if (tile.room === 'graveyard') box(wood, x, 3.48, z, tileSize, .34, .24);
      else {
        box(wood, x, 3.48, z, .24, .34, tileSize);
        for (const offset of [-1.28, 1.28]) {
          box(wood, x, 1.42, z + offset, .28, 2.84, .22);
          box(brass, x, 2.83, z + offset, .34, .13, .28);
        }
        const arch = new T.Mesh(new T.TorusGeometry(1.23, .075, 9, 32, Math.PI), wood);
        arch.position.set(x, 2.47, z);
        arch.rotation.y = Math.PI / 2;
        geometry.add(arch);
      }
    }
  }

  const targets = new Map<T.Object3D, { room: RoomId; memory: boolean; lid?: T.Group }>();
  for (const [id, [x, z]] of Object.entries(exhibits) as [RoomId, [number, number]][]) {
    const firstProp = geometry.children.length;
    box(id === 'graveyard' ? stone : wood, x, .52, z, 1.25, 1.04, .8);
    box(brass, x, 1.04, z, 1.28, .065, .82);
    box(brass, x, 1.23, z, .56, .26, .22);
    box(light, x, 1.37, z, .065, .105, .065);
    const plate = document.createElement('canvas');
    plate.width = 512;
    plate.height = 128;
    const context = plate.getContext('2d')!;
    context.fillStyle = '#39291a';
    context.fillRect(0, 0, 512, 128);
    context.strokeStyle = '#9b7b49';
    context.lineWidth = 5;
    context.strokeRect(9, 9, 494, 110);
    context.fillStyle = '#e6ce9b';
    context.textAlign = 'center';
    context.font = '34px Georgia';
    context.fillText(findRoom(id)!.name, 256, 76, 453);
    const map = new T.CanvasTexture(plate);
    map.colorSpace = T.SRGBColorSpace;
    const plaque = new T.Mesh(new T.PlaneGeometry(.96, .24), new T.MeshBasicMaterial({ map, side: T.DoubleSide }));
    plaque.position.set(x, .84, z + .407);
    geometry.add(plaque);

    const hitbox = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ visible: false }));
    hitbox.position.set(x, groundElevation(x, z) + .7, z);
    hitbox.scale.set(1.6, 1.5, 1.15);
    scene.add(hitbox);
    targets.set(hitbox, { room: id, memory: false });

    if (id === 'library') {
      for (const side of [-1, 1]) for (let row = 0; row < 3; row++) {
        const shelfZ = z + side * 3;
        box(wood, x, .43 + row * .92, shelfZ, 5.4, .13, .66);
        for (let book = 0; book < 14; book++) box(book % 4 === 0 ? rug : book % 3 === 0 ? iron : brass, x + (book - 6.5) * .29,
          .71 + row * .92 + (book % 4) * .018, shelfZ, .2, .43 + (book % 4) * .032, .4);
      }
    }
    if (id === 'dungeon') {
      for (let bar = 0; bar < 22; bar++) box(iron, x + (bar - 10.5) * .27, 1.5, z - 3.95, .05, 3, .06);
      box(iron, x, 2.6, z - 3.95, 6, .09, .08);
    }
    if (id === 'graveyard') for (const side of [-1, 1]) {
      box(stone, x + side * 2.3, .43, z - 1.35, .66, .86, .24);
      box(stone, x + side * 2.3, .12, z - 1.35, .94, .24, .48);
    }
    if (id === 'basement') for (const side of [-1, 1]) {
      const cask = new T.Mesh(new T.CylinderGeometry(.4, .38, 1.15, 14), wood);
      cask.position.set(x - 3.7, .58, z + side * 1.4);
      geometry.add(cask);
      for (const height of [.28, .84]) {
        const hoop = new T.Mesh(new T.CylinderGeometry(.41, .41, .075, 14), iron);
        hoop.position.set(cask.position.x, height, cask.position.z);
        geometry.add(hoop);
      }
    }
    if (id === 'chapel') {
      box(wood, x + 3.8, 2.46, z, .17, 1.33, .19);
      box(wood, x + 3.8, 2.58, z, .17, .17, .94);
      for (const side of [-1, 1]) box(wood, x + 2.5, .38, z + side * 1.8, 1.6, .24, .47);
    }
    if (id === 'observatory' || id === 'clock-tower') {
      const instrument = new T.Mesh(new T.TorusGeometry(.83, .055, 8, 48), brass);
      instrument.position.set(x, 2, z - 3.5);
      geometry.add(instrument);
      box(coldGlass, x, 1.99, z - 3.59, 1.11, 1.13, .065);
      box(brass, x, 2.25, z - 3.47, .06, .52, .07);
    }
    if (isUpperRoom(id)) for (const prop of geometry.children.slice(firstProp)) prop.position.y += groundElevation(x, z);
  }

  function web(x: number, y: number, z: number, angle: number) {
    const lines: number[] = [];
    const spokes = 10;
    function point(ray: number, ring: number) {
      const theta = ray * Math.PI * 2 / spokes;
      const radius = ring * (.79 + .17 * Math.sin(ray * 1.76));
      return [Math.cos(theta) * radius, Math.sin(theta) * radius, .032 * Math.sin(ray + ring)] as const;
    }
    for (let ray = 0; ray < spokes; ray++) {
      lines.push(0, 0, 0, ...point(ray, 1.35));
      for (let ring = .22; ring <= 1.15; ring += .23) lines.push(...point(ray, ring), ...point(ray + 1, ring));
    }
    const net = new T.BufferGeometry();
    net.setAttribute('position', new T.Float32BufferAttribute(lines, 3));
    const strands = new T.LineSegments(net, new T.LineBasicMaterial({ color: '#c0bbb1', transparent: true, opacity: .37 }));
    strands.position.set(x, y, z);
    strands.rotation.set(.17, angle, -.17);
    geometry.add(strands);
  }
  for (const [x, z] of Object.values(exhibits)) {
    web(x - 2.7, 3.13, z - 3, .41);
    web(x + 2.85, 3.23, z + 2.85, 2.3);
  }
  geometry.updateMatrixWorld(true);
  const surfaces = new Map<T.Material, T.Mesh[]>();
  geometry.traverse(object => {
    if (!(object instanceof T.Mesh) || Array.isArray(object.material)) return;
    const meshes = surfaces.get(object.material) ?? [];
    meshes.push(object);
    surfaces.set(object.material, meshes);
  });
  const originals = new Set<T.BufferGeometry>();
  for (const [material, meshes] of surfaces) {
    const parts = meshes.map(mesh => {
      originals.add(mesh.geometry);
      mesh.removeFromParent();
      return mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    });
    const combined = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    if (combined) geometry.add(new T.Mesh(combined, material));
  }
  for (const original of originals) original.dispose();
  const coffinTexture = surface('#342119', 'plank');
  // The coffin owns this texture through its visible wooden meshes.
  for (const [x, z] of [[-2.5, -23.8], [2.5, -24.7]]) {
    const coffin = makeCoffin(coffinTexture);
    coffin.root.position.set(x, 0, z);
    scene.add(coffin.root);
    targets.set(coffin.root, { room: 'graveyard', memory: true, lid: coffin.lid });
  }

  const doorCube = new T.BoxGeometry(1, 1, 1);
  const doors = passages.map(passage => {
    const frame = new T.Group();
    frame.position.set(passage.x, 0, passage.z);
    frame.rotation.y = passage.orientation;
    scene.add(frame);
    const leaf = new T.Group();
    leaf.position.x = -1.28;
    frame.add(leaf);
    function panel(mat: T.Material, x: number, y: number, z: number, w: number, h: number, d: number, parent: T.Object3D) {
      const mesh = new T.Mesh(doorCube, mat);
      mesh.position.set(x, y, z);
      mesh.scale.set(w, h, d);
      parent.add(mesh);
    }
    panel(wood, 1.28, 1.62, 0, 2.56, 3.24, .17, leaf);
    for (const side of [-1, 1]) {
      for (const y of [.88, 2.28]) {
        panel(iron, 1.28, y, side * .093, 2.13, 1.06, .042, leaf);
        panel(wood, 1.28, y, side * .126, 1.85, .8, .035, leaf);
      }
      panel(brass, 2.31, 1.28, side * .13, .14, .27, .11, leaf);
      panel(wood, side * 1.38, 1.68, 0, .22, 3.36, .31, frame);
    }
    panel(wood, 0, 3.33, 0, 2.9, .2, .31, frame);
    return { ...passage, leaf };
  });
  return { doors, targets };
}

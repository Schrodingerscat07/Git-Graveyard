import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const [input, texturePath, modelPath] = process.argv.slice(2);
if (!input || !texturePath || !modelPath) {
  throw new Error('Usage: node scripts/build-ghost-model.mjs <cutout> <runtime.webp> <model.glb>');
}

const source = sharp(input);
const metadata = await source.metadata();
if (!metadata.hasAlpha) throw new Error('The ghost cutout requires transparent alpha.');

const portrait = source.trim().resize({ width: 580, height: 920, fit: 'inside', withoutEnlargement: true }).ensureAlpha();
const [webp, texture, raw] = await Promise.all([
  portrait.clone().webp({ quality: 89, alphaQuality: 94 }).toBuffer(),
  portrait.clone().png({ palette: true, quality: 90 }).toBuffer(),
  portrait.clone().raw().toBuffer({ resolveWithObject: true })
]);
const { width, height, channels } = raw.info;
if (raw.data[3] > 24 && raw.data[(width - 1) * channels + 3] > 24) {
  throw new Error('The cutout background is opaque.');
}

const cols = 72;
const rows = Math.round(cols * height / width);
const aspect = width / height;
const positions = [];
const uvs = [];
const ids = new Map();
const front = [];
const back = [];
const side = [];
const outlines = new Map();
const alpha = (x, y) => raw.data[(Math.round(y / rows * (height - 1)) * width + Math.round(x / cols * (width - 1))) * channels + 3];

function vertex(x, y, rear) {
  const key = [x, y, rear].join(':');
  if (ids.has(key)) return ids.get(key);
  const u = x / cols;
  const v = y / rows;
  const center = Math.max(0, 1 - Math.abs(u - .5) * 2);
  const padded = alpha(x, y) / 255;
  const torso = Math.exp(-((v - .39) ** 2) / .021);
  const face = Math.exp(-((v - .13) ** 2) / .003);
  const folds = Math.cos(u * 71 + v * 9) * .012 * v;
  const depth = (center ** 2 * (.055 + torso * .15 + face * .12) + folds) * padded;
  const index = positions.length / 3;
  positions.push((u - .5) * 2 * aspect, (0.5 - v) * 2, rear ? -depth * .67 : depth);
  uvs.push(u, v);
  ids.set(key, index);
  return index;
}

function edge(a, b) {
  const key = [a.join(','), b.join(',')].sort().join('/');
  if (outlines.has(key)) outlines.delete(key);
  else outlines.set(key, [a, b]);
}

for (let y = 0; y < rows; y++) {
  for (let x = 0; x < cols; x++) {
    const corners = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
    if (!corners.some(([a, b]) => alpha(a, b) > 20) && alpha(x + .5, y + .5) <= 20) continue;
    const [a, b, c, d] = corners.map(point => vertex(...point, false));
    const [e, f, g, h] = corners.map(point => vertex(...point, true));
    front.push(a, c, b, a, d, c);
    back.push(e, f, g, e, g, h);
    corners.forEach((point, index) => edge(point, corners[(index + 1) % 4]));
  }
}

for (const [a, b] of outlines.values()) {
  side.push(vertex(...a, false), vertex(...b, true), vertex(...b, false),
    vertex(...a, false), vertex(...a, true), vertex(...b, true));
}
if (!front.length) throw new Error('No opaque ghost geometry could be created.');

const chunks = [];
const bufferViews = [];
const accessors = [];
let offset = 0;

function view(data, target) {
  const index = bufferViews.length;
  bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: data.byteLength, ...(target ? { target } : {}) });
  chunks.push(data);
  offset += data.byteLength;
  const pad = (4 - offset % 4) % 4;
  if (pad) chunks.push(Buffer.alloc(pad));
  offset += pad;
  return index;
}
function accessor(values, components, type, indexArray = false) {
  const array = indexArray ? Uint32Array.from(values) : Float32Array.from(values);
  const bufferView = view(Buffer.from(array.buffer), indexArray ? 34963 : 34962);
  const descriptor = { bufferView, componentType: indexArray ? 5125 : 5126, count: values.length / components, type };
  if (type === 'VEC3') {
    descriptor.min = [Infinity, Infinity, Infinity];
    descriptor.max = [-Infinity, -Infinity, -Infinity];
    values.forEach((value, i) => {
      const axis = i % 3;
      descriptor.min[axis] = Math.min(descriptor.min[axis], value);
      descriptor.max[axis] = Math.max(descriptor.max[axis], value);
    });
  }
  return accessors.push(descriptor) - 1;
}

const attributes = { POSITION: accessor(positions, 3, 'VEC3'), TEXCOORD_0: accessor(uvs, 2, 'VEC2') };
const primitives = [front, back, side].map((indices, material) => ({
  attributes, indices: accessor(indices, 1, 'SCALAR', true), material
}));
const imageView = view(texture);
const gltf = {
  asset: { version: '2.0', generator: 'GitGraveyard silhouette relief' },
  extensionsUsed: ['KHR_materials_unlit'],
  scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'Victorian spectral relief', mesh: 0 }],
  meshes: [{ primitives }],
  images: [{ bufferView: imageView, mimeType: 'image/png' }],
  textures: [{ source: 0 }],
  materials: [
    { pbrMetallicRoughness: { baseColorTexture: { index: 0 } }, alphaMode: 'MASK', alphaCutoff: .15 },
    { pbrMetallicRoughness: { baseColorTexture: { index: 0 }, baseColorFactor: [.42, .44, .48, 1] }, alphaMode: 'MASK', alphaCutoff: .15 },
    { pbrMetallicRoughness: { baseColorFactor: [.11, .13, .14, 1] }, doubleSided: true }
  ].map(material => ({ ...material, extensions: { KHR_materials_unlit: {} } })),
  accessors, bufferViews, buffers: [{ byteLength: offset }]
};
const jsonRaw = Buffer.from(JSON.stringify(gltf));
const json = Buffer.concat([jsonRaw, Buffer.alloc((4 - jsonRaw.length % 4) % 4, 0x20)]);
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + 8 + json.length + 8 + offset, 8);
function chunk(size, type) {
  const buffer = Buffer.alloc(8);
  buffer.writeUInt32LE(size);
  buffer.writeUInt32LE(type, 4);
  return buffer;
}
await Promise.all([mkdir(dirname(texturePath), { recursive: true }), mkdir(dirname(modelPath), { recursive: true })]);
await Promise.all([
  writeFile(texturePath, webp),
  writeFile(modelPath, Buffer.concat([header, chunk(json.length, 0x4e4f534a), json, chunk(offset, 0x004e4942), ...chunks]))
]);
console.log({ vertices: positions.length / 3, faces: (front.length + back.length + side.length) / 3, texture: webp.length, model: header.readUInt32LE(8) });

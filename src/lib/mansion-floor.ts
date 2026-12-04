import type { RoomId } from './rooms';

export const tileSize = 3;
export const roomCeiling = 4;
type Tile = { x: number; z: number; room: RoomId; passage: boolean };
export const tiles = new Map<string, Tile>();
const key = (x: number, z: number) => x + ',' + z;

function carve(room: RoomId, x1: number, x2: number, z1: number, z2: number, passage = false) {
  for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) tiles.set(key(x, z), { x, z, room, passage });
}

carve('hall', -1, 1, -4, 5);
carve('graveyard', -1, 1, -9, -7);
carve('graveyard', 0, 0, -6, -5, true);

const wings = [
  ['dungeon', 'library', -4],
  ['basement', 'chapel', 0],
  ['observatory', 'clock-tower', 4]
] as const;

for (const [west, east, z] of wings) {
  carve(west, -6, -4, z - 1, z + 1);
  carve(west, -3, -2, z, z, true);
  carve(east, 4, 6, z - 1, z + 1);
  carve(east, 2, 3, z, z, true);
}

export const exhibits: Record<RoomId, [number, number]> = {
  hall: [0, 6], graveyard: [0, -24], dungeon: [-15, -12], library: [15, -12],
  basement: [-15, 0], chapel: [15, 0], observatory: [-15, 12], 'clock-tower': [15, 12]
};

export function tileAt(x: number, z: number) { return tiles.get(key(x, z)); }
export function roomAt(x: number, z: number) {
  return tileAt(Math.round(x / tileSize), Math.round(z / tileSize))?.room;
}
export function canWalk(x: number, z: number) {
  const radius = .32;
  const room = roomAt(x, z);
  if (!room) return false;
  const [exhibitX, exhibitZ] = exhibits[room];
  if (Math.abs(x - exhibitX) < .625 + radius && Math.abs(z - exhibitZ) < .4 + radius) return false;
  return [-radius, radius].every(dx => [-radius, radius].every(dz => roomAt(x + dx, z + dz)));
}


export const passages: { room: RoomId; x: number; z: number; orientation: number }[] = [
  { room: 'graveyard', x: 0, z: -13.5, orientation: 0 },
  ...wings.flatMap(([west, east, z]) => [
    { room: west, x: -4.5, z: z * tileSize, orientation: Math.PI / 2 },
    { room: east, x: 4.5, z: z * tileSize, orientation: -Math.PI / 2 }
  ])
];

export const upperFloorHeight = 4.5;
export function isUpperRoom(room: RoomId) {
  return room === 'observatory' || room === 'clock-tower';
}

export function groundElevation(x: number, z: number) {
  const room = roomAt(x, z);
  if (!room || !isUpperRoom(room)) return 0;
  return Math.max(0, Math.min(1, (Math.abs(x) - 4.5) / 6)) * upperFloorHeight;
}

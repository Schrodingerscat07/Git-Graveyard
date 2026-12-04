export const hallBackdrop = '/mansion-hall.webp';

export const rooms = [
  { id: 'hall', name: 'Entrance Hall', description: '', image: hallBackdrop, position: '50% 50%', zoom: 1 },
  { id: 'graveyard', name: 'Branch Graveyard', description: 'Mist gathers beyond the ironwork of the manor grounds.', image: '/branch-graveyard.webp', position: '50% 55%', zoom: 1 },
  { id: 'dungeon', name: 'Dungeon', description: 'Iron bars cast long shadows across the lower passage.', image: hallBackdrop, position: '5% 75%', zoom: 1.68 },
  { id: 'basement', name: 'Basement', description: 'A low, unlit stair leads beneath the house.', image: hallBackdrop, position: '48% 90%', zoom: 1.7 },
  { id: 'library', name: 'Library', description: 'The lamplight catches the edges of the archive shelves.', image: hallBackdrop, position: '94% 72%', zoom: 1.53 },
  { id: 'chapel', name: 'Chapel', description: 'Candlelight rests beneath a carved arch.', image: hallBackdrop, position: '14% 32%', zoom: 1.55 },
  { id: 'observatory', name: 'Observatory', description: 'Moonlight falls across the brass instruments.', image: hallBackdrop, position: '100% 1%', zoom: 1.57 },
  { id: 'clock-tower', name: 'Clock Tower', description: 'A dial marks the hours above the estate.', image: hallBackdrop, position: '85% 61%', zoom: 1.88 }
] as const;

export type Room = (typeof rooms)[number];
export type RoomId = Room['id'];
export const hallPath = '/mansion/hall';

export function roomPath(id: RoomId) {
  return '/mansion/' + id;
}

export function findRoom(id: string) {
  return rooms.find(room => room.id === id);
}

import { exhibits, tiles, tileSize, passages } from '@/lib/mansion-floor';
import { rooms, type RoomId } from '@/lib/rooms';

const evidence: Record<RoomId, string> = {
  hall: 'Repository health and restoration',
  graveyard: 'Branches and deleted files',
  dungeon: 'Open pull requests',
  basement: 'Dependencies and advisories',
  library: 'Commits and diffs',
  chapel: 'Merge conflicts and simulation',
  observatory: 'Module dependencies',
  'clock-tower': 'Historical file trees'
};

export type PlayerPosition = { x: number; z: number; yaw: number };

export function ExplorerMap({ location, position, destination, onSelect }: {
  location: RoomId; position: PlayerPosition; destination?: RoomId; onSelect: (room: RoomId) => void;
}) {
  return <nav className="explorer-map" aria-label="Mansion floor map">
    <svg viewBox="-21 -30 42 48" role="img" aria-label={'Floor plan. You are in ' + rooms.find(room => room.id === location)?.name}>
      {Array.from(tiles.values(), tile => <rect key={tile.x + ',' + tile.z} x={tile.x * tileSize - 1.5}
        y={tile.z * tileSize - 1.5} width={3} height={3}
        className={tile.room === destination ? 'map-destination' : tile.room === location ? 'map-current' : 'map-tile'} />)}
      {passages.map(door => <circle key={door.room} cx={door.x} cy={door.z} r=".4" fill="#ac9a80" />)}
      {rooms.map((room, index) => {
        const [x, z] = exhibits[room.id];
        return <g key={room.id}><circle cx={x} cy={z} r="1.27" fill="#292019" stroke="#a48150" strokeWidth=".12" />
          <text x={x} y={z + .58} textAnchor="middle" fill="#eed8ae" fontSize="1.65">{index + 1}</text></g>;
      })}
      <path d="M0 -1.75 L1.07 1.1 L0 .62 L-1.07 1.1 Z" transform={`translate(${position.x} ${position.z}) rotate(${-position.yaw * 180 / Math.PI})`}
        fill="#fff0c7" stroke="#090807" strokeWidth=".18" />
    </svg>
    <p className="map-key">Arrow: your position and heading</p>
    <ol className="map-legend">
      {rooms.map(room => <li key={room.id}><button type="button" onClick={() => onSelect(room.id)}
        aria-current={room.id === location ? 'location' : undefined} aria-pressed={room.id === destination}>
        <strong>{room.name}</strong><small>{evidence[room.id]}</small>
      </button></li>)}
    </ol>
  </nav>;
}

import { useState } from 'react';
import { exhibits, isUpperRoom, tileAt, tiles, tileSize, passages } from '@/lib/mansion-floor';
import { rooms, type RoomId } from '@/lib/rooms';

export const evidence: Record<RoomId, string> = {
  hall: 'Repository health and restoration',
  graveyard: 'Branches and deleted files',
  dungeon: 'Open pull requests',
  basement: 'Dependencies and advisories',
  library: 'Commits and diffs',
  chapel: 'Merge conflicts and simulation',
  observatory: 'Module dependencies',
  'clock-tower': 'Historical file trees'
};

export type PlayerPosition = { x: number; z: number; yaw: number; elevation: number };

export function ExplorerMap({ location, position, destination, onSelect }: {
  location: RoomId; position: PlayerPosition; destination?: RoomId; onSelect: (room: RoomId) => void;
}) {
  const [level, setLevel] = useState<number>();
  const playerLevel = Number(position.elevation >= 2.25);
  const floor = level ?? playerLevel;
  const visibleTiles = [...tiles.values()].filter(tile => Number(isUpperRoom(tile.room)) === floor || (tile.passage && isUpperRoom(tile.room)));
  const visibleRooms = rooms.filter(room => Number(isUpperRoom(room.id)) === floor);
  return <nav className="explorer-map" aria-label="Mansion floor map">
    <div className="map-levels" aria-label="Map floor">
      <button className="secondary" aria-pressed={floor === 0} onClick={() => setLevel(0)}>Ground floor</button>
      <button className="secondary" aria-pressed={floor === 1} onClick={() => setLevel(1)}>Upper floor</button>
      <button className="secondary" aria-pressed={level === undefined} onClick={() => setLevel(undefined)}>Follow me</button>
    </div>
    <svg viewBox="-21 -30 42 48" role="img" aria-label={'Floor plan. You are in ' + rooms.find(room => room.id === location)?.name}>
      <defs>
        <pattern id="map-wood" width="1.5" height=".75" patternUnits="userSpaceOnUse">
          <path d="M0 .25H1.5M0 .5H1.5M.6 0V.25M.95 .25V.5" fill="none" stroke="#b88a51" strokeOpacity=".16" strokeWidth=".065" />
        </pattern>
        <pattern id="map-stone" width="1.5" height="1.5" patternUnits="userSpaceOnUse">
          <path d="M0 0H1.5V1.5" fill="none" stroke="#a6b5aa" strokeOpacity=".2" strokeWidth=".1" />
        </pattern>
        <radialGradient id="map-dark"><stop stopColor="#333229"/><stop offset="1" stopColor="#101416"/></radialGradient>
      </defs>
      <rect x="-21" y="-30" width="42" height="48" fill="url(#map-dark)" />
      <g fill="#77836c" opacity=".18">
        {Array.from({ length: 38 }, (_, index) => <circle key={index} cx={Math.sin(index * 2.173) * 20}
          cy={Math.cos(index * 2.491) * 22 - 4} r={.3 + (index % 7) * .28} />)}
      </g>
      {visibleTiles.map(tile => {
        const x = tile.x * tileSize;
        const z = tile.z * tileSize;
        const stone = tile.room === 'graveyard' || tile.room === 'dungeon' || tile.room === 'basement';
        return <g key={tile.x + ',' + tile.z}>
          <rect x={x - 1.5} y={z - 1.5} width="3" height="3" fill={tile.room === destination ? '#536e62' :
            tile.room === 'hall' ? '#634036' : stone ? '#4a514c' : '#554637'} />
          <rect x={x - 1.5} y={z - 1.5} width="3" height="3" fill={stone ? 'url(#map-stone)' : 'url(#map-wood)'} />
          {([[1,0], [-1,0], [0,1], [0,-1]] as const).map(([dx, dz]) => !tileAt(tile.x + dx, tile.z + dz) &&
            <path key={dx + ',' + dz} d={`M ${x + dx * 1.5 - Math.abs(dz) * 1.5} ${z + dz * 1.5 - Math.abs(dx) * 1.5} l ${Math.abs(dz) * 3} ${Math.abs(dx) * 3}`}
              stroke="#b39a74" strokeWidth=".19" />)}
          {tile.passage && isUpperRoom(tile.room) && Array.from({length: 7}, (_, index) =>
            <path key={index} d={`M ${x - 1.4 + index * .45} ${z - 1.2} v 2.4`} stroke="#c7aa79" strokeWidth=".12" />)}
        </g>;
      })}
      {passages.filter(door => floor === 0 || isUpperRoom(door.room)).map(door =>
        <path key={door.room} d="M -1.2 0 H 1.2" transform={`translate(${door.x} ${door.z}) rotate(${door.orientation * 180 / Math.PI})`}
          stroke="#dfb977" strokeWidth=".26" />)}
      {visibleRooms.map(room => {
        const [x, z] = exhibits[room.id];
        const index = rooms.indexOf(room);
        return <g key={room.id}><rect x={x - 1.5} y={z - 1.15} width="3" height="2.3" rx=".35" fill="#221913" stroke="#a48150" strokeWidth=".12" />
          <text x={x} y={z + .52} textAnchor="middle" fill="#eed8ae" fontSize="1.5">{index + 1}</text></g>;
      })}
      <g transform="translate(17.5 -25.3)" fill="#cdb58b"><path d="M0 -2.6 L.66 .6 L0 .12 L-.66 .6 Z"/><text x="0" y="2.1" textAnchor="middle" fontSize="1.4">N</text></g>
      {floor === playerLevel && <g className="map-player" transform={`translate(${position.x} ${position.z}) rotate(${-position.yaw * 180 / Math.PI})`}>
        <path d="M0 -2.6 L1.32 -.52 L-1.32 -.52 Z" fill="#73c9ff" opacity=".4" />
        <circle r="1.02" fill="#72cfff" opacity=".22" /><circle r=".62" fill="#1ba6ff" stroke="#d3f2ff" strokeWidth=".18" />
      </g>}
    </svg>
    <p className="map-key">Blue dot: your position · Lines: stairs</p>
    <ol className="map-legend">
      {rooms.map(room => <li key={room.id}><button type="button" onClick={() => { setLevel(Number(isUpperRoom(room.id))); onSelect(room.id); }}
        aria-current={room.id === location ? 'location' : undefined} aria-pressed={room.id === destination}>
        <strong>{room.name}</strong><small>{evidence[room.id]}</small>
      </button></li>)}
    </ol>
  </nav>;
}

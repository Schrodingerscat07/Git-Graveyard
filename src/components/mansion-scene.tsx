'use client';

import Link from 'next/link';
import { DoorOpen } from 'lucide-react';
import { useEffect, useRef, type CSSProperties } from 'react';
import { roomPath, rooms, type Room, type RoomId } from '@/lib/rooms';
import { reducedMotionQuery } from './entrance';
import type { RepositoryHealth } from '@/lib/health';
import { SpectralCreature } from './spectral-creature';

const [hall, ...destinations] = rooms;

export function MansionBackdrop({ room, entrance, scareEnabled, still, health }: {
  room?: Room; entrance: boolean; scareEnabled: boolean; still: boolean;
  health: RepositoryHealth | null;
}) {
  const backdrop = useRef<HTMLDivElement>(null);
  const scene = entrance ? hall : room;
  const tension = room?.id === 'hall' && health?.index != null &&
    (health.complete === 2 || health.index > 0) ? Math.sqrt(health.index / 100) : null;
  const style = scene ? {
    '--scene-image': 'url(' + scene.image + ')',
    '--scene-position': scene.position,
    '--scene-zoom': scene.zoom,
    '--hall-fog': tension === null ? undefined : .16 + tension * .43,
    '--hall-candle': tension === null ? undefined : .29 - tension * .22
  } as CSSProperties : undefined;

  useEffect(() => {
    const layer = backdrop.current;
    if (!room || still || entrance || !layer) return;
    const motion = matchMedia(reducedMotionQuery);
    let frame = 0;
    function resetCamera() {
      cancelAnimationFrame(frame);
      layer?.style.removeProperty('--camera-x');
      layer?.style.removeProperty('--camera-y');
    }
    function moveCamera(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || motion.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        layer?.style.setProperty('--camera-x', ((event.clientX / window.innerWidth - .5) * 12).toFixed(2) + 'px');
        layer?.style.setProperty('--camera-y', ((event.clientY / window.innerHeight - .5) * 8).toFixed(2) + 'px');
      });
    }
    window.addEventListener('pointermove', moveCamera, { passive: true });
    window.addEventListener('blur', resetCamera);
    motion.addEventListener('change', resetCamera);
    return () => {
      window.removeEventListener('pointermove', moveCamera);
      window.removeEventListener('blur', resetCamera);
      motion.removeEventListener('change', resetCamera);
      resetCamera();
    };
  }, [room, still, entrance]);

  return <div className="backdrop" ref={backdrop} aria-hidden="true" style={style}>
    {(!room || entrance) && <div className="mansion" />}
    {scene && <div className="hall-backdrop" key={scene.id} />}
    {room && <div className="room-scenery" data-scenery={room.id} />}
    <div className="veil" />
    <div className="fog fog-one" /><div className="fog fog-two" />
    {scareEnabled && !room && <div className="apparition"><SpectralCreature id="gate:ambient:approach" variant="ambient" slot={0} /></div>}
    <div className="lantern" />
    {entrance && <div className="entrance-doors"><i /><i /></div>}
  </div>;
}

export function MansionDoors({ room }: { room: Room }) {
  const doors = room.id === 'hall' ? destinations : [hall];
  return <nav className="mansion-doors" aria-label="Room doors">
    {doors.map(door => <Link key={door.id} className="secondary room-door" href={roomPath(door.id)} prefetch={false}>
      <DoorOpen size={17} aria-hidden="true" /> {door.id === 'hall' ? 'Back to Entrance Hall' : door.name}
    </Link>)}
  </nav>;
}

export function MansionMap({ current, onTravel }: { current: RoomId; onTravel: () => void }) {
  return <>
    <h2 id="dialog-title">Mansion map</h2>
    <nav className="mansion-map" aria-label="Quick travel">
      {rooms.map(room => room.id === current
        ? <span key={room.id} className="map-stop current" aria-current="location">{room.name}<small>You are here</small></span>
        : <Link key={room.id} className="map-stop" href={roomPath(room.id)} prefetch={false} onNavigate={onTravel}>{room.name}</Link>)}
    </nav>
  </>;
}

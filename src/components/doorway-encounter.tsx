'use client';

import { useEffect, useRef, useState } from 'react';
import { encounterDelay, apparitionLane } from '@/lib/haunting';
import { reducedMotionQuery } from './entrance';

export const encounterImage = '/spectres/doorway-encounter.webp';
const duration = 1150;

export function DoorwayEncounter({ paused }: { paused: boolean }) {
  const [lane, setLane] = useState<number | null>(null);
  const previous = useRef(-1);

  useEffect(() => {
    if (paused) return;
    const motion = matchMedia(reducedMotionQuery);
    let pending: number | undefined;
    let visible: number | undefined;
    let ready = false;

    function clear() {
      window.clearTimeout(pending);
      window.clearTimeout(visible);
      setLane(null);
    }

    function schedule() {
      clear();
      if (!ready || motion.matches || document.hidden) return;
      pending = window.setTimeout(() => {
        if (motion.matches || document.hidden || document.querySelector('dialog[open]')) return schedule();
        previous.current = apparitionLane(previous.current, 3);
        setLane(previous.current);
        visible = window.setTimeout(schedule, duration);
      }, encounterDelay());
    }

    const image = new Image();
    image.onload = () => { ready = true; schedule(); };
    image.src = encounterImage;
    if (image.complete && image.naturalWidth) { ready = true; schedule(); }

    function dismiss(event: KeyboardEvent) {
      if (event.key === 'Escape') schedule();
    }
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    window.addEventListener('keydown', dismiss);
    return () => {
      image.onload = null;
      document.removeEventListener('visibilitychange', schedule);
      motion.removeEventListener('change', schedule);
      window.removeEventListener('keydown', dismiss);
      clear();
    };
  }, [paused]);

  return lane !== null && !paused
    ? <div className="doorway-encounter" aria-hidden="true" data-testid="doorway-encounter" data-lane={lane} />
    : null;
}

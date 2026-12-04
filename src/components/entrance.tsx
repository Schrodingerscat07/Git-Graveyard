'use client';

import { useEffect, useRef } from 'react';
import { SkipForward } from 'lucide-react';

export const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const entranceDurationMs = 10_000;

export function Entrance({ onFinish, gentle }: { onFinish: () => void; gentle: boolean }) {
  const skip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const motion = matchMedia(reducedMotionQuery);
    const honorMotion = () => { if (motion.matches) onFinish(); };
    honorMotion();
    motion.addEventListener('change', honorMotion);
    skip.current?.focus();
    const timer = window.setTimeout(onFinish, entranceDurationMs);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener('change', honorMotion);
    };
  }, [onFinish]);

  return <section className="entrance" aria-labelledby="entrance-title"
    onKeyDown={event => { if (event.key === 'Escape') onFinish(); }}>
    <div className="intro-doorway" data-gentle={gentle} aria-hidden="true" />
    <div className="entrance-title">
      <div className="ornament" aria-hidden="true"><span /><i /><span /></div>
      <h1 id="entrance-title">Git<span>Graveyard</span></h1>
      <p className="tagline">Every repository has its ghosts.</p>
    </div>
    <button ref={skip} className="secondary entrance-skip" onClick={onFinish}>
      <SkipForward size={17} aria-hidden="true" /> Skip intro
    </button>
  </section>;
}

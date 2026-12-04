'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

const GhostModel = dynamic(() => import('./ghost-model'), { ssr: false, loading: () => <p role="status">Loading 3D viewer…</p> });

export function GhostModelToggle() {
  const [expanded, setExpanded] = useState(false);
  return <>
    <button className="secondary" type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
      {expanded ? 'Hide ghost model' : 'Inspect 3D ghost'}
    </button>
    {expanded && <GhostModel />}
  </>;
}

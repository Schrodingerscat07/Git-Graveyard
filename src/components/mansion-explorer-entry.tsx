'use client';

import dynamic from 'next/dynamic';

export const MansionExplorer = dynamic(() => import('./mansion-explorer').then(module => module.MansionExplorer), {
  ssr: false,
  loading: () => <p className="explorer-loading" role="status">Opening the mansion…</p>
});


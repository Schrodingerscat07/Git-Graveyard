'use client';

import dynamic from 'next/dynamic';
import type { GraveyardWorldProps } from './graveyard-world';

const World = dynamic(() => import('./graveyard-world'), { ssr: false });

export function GraveyardWorldEntry(props: GraveyardWorldProps) {
  return <World {...props} />;
}

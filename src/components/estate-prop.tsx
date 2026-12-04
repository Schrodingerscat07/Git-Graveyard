'use client';

import dynamic from 'next/dynamic';

export const EstateProp = dynamic(() => import('./estate-prop-world').then(module => module.EstatePropWorld), { ssr: false });


'use client';

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import type { Snapshot } from '@/lib/repository';
import type { RitualSource } from '@/lib/branches';

type Selection = {
  selected: Snapshot | null;
  setSelected: Dispatch<SetStateAction<Snapshot | null>>;
  ritualSource: RitualSource | undefined;
  setRitualSource: Dispatch<SetStateAction<RitualSource | undefined>>;
};
const RepositoryContext = createContext<Selection | null>(null);

export function RepositoryProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Snapshot | null>(null);
  const [ritualSource, setRitualSource] = useState<RitualSource>();
  return <RepositoryContext.Provider value={{ selected, setSelected, ritualSource, setRitualSource }}>{children}</RepositoryContext.Provider>;
}

export function useRepository() {
  const context = useContext(RepositoryContext);
  if (!context) throw new Error('RepositoryProvider is missing.');
  return context;
}

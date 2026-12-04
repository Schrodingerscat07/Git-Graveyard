export type RestorationState = 'still open' | 'merged' | 'closed' | 'unknown';
export type RestorationRecord = { id: string; state: RestorationState };

export function restorationState(state: string, mergedAt: string | null): RestorationState {
  if (state === 'open') return 'still open';
  if (state === 'closed') return mergedAt ? 'merged' : 'closed';
  return 'unknown';
}

export function confirmedResolutions(records: RestorationRecord[]) {
  return records.filter(item => item.state === 'closed' || item.state === 'merged').map(item => item.id);
}

export const restorationFixture: RestorationRecord[] = [
  { id: '8', state: 'merged' }, { id: '12', state: 'still open' }, { id: '15', state: 'unknown' }
];


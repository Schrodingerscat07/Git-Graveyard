import type { RepoSession } from './repository';

type Collection = RepoSession['records']['branches'];
type Signal = { count: number; status: 'complete' | 'partial' } | { count: null; status: 'unknown' };

function measure(collection: Collection, exclude?: string): Signal {
  if (!('entries' in collection)) return { count: null, status: 'unknown' };
  const keys = new Set(collection.entries.map(entry => entry.key));
  if (exclude) keys.delete(exclude);
  return {
    count: keys.size,
    status: collection.nextPage !== null || collection.truncated ? 'partial' : 'complete'
  };
}

export function measureHealth(session: RepoSession) {
  const branches = measure(session.records.branches, session.repository.default_branch);
  const pulls = measure(session.records.pulls);
  const signals = [branches, pulls];
  const available = signals.filter(signal => signal.status !== 'unknown').length;
  const complete = signals.filter(signal => signal.status === 'complete').length;
  // This weights observed workload only. Missing totals never contribute a reported zero.
  const observedPoints = (branches.count ?? 0) + 2 * (pulls.count ?? 0);
  return {
    branches, pulls, available, complete,
    index: available ? Math.min(100, observedPoints) : null
  };
}

export type RepositoryHealth = ReturnType<typeof measureHealth>;

export function indexLabel({ index, complete }: RepositoryHealth) {
  if (index === null) return 'Unknown';
  if (complete === 2 || index === 100) return index + ' / 100';
  return index === 0 ? 'Unknown' : '≥ ' + index + ' / 100';
}

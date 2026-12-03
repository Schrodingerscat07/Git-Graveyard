import type { RepoEntity, RepoSession, Section } from './repository';

export const maxVisibleSpecters = 4;
export const hallAmbientCount = 2;

export type GhostEntity = {
  id: string;
  section: Section;
  entry: RepoEntity;
};

export function hallEchoes(session: RepoSession | null): GhostEntity[] {
  if (!session) return [];
  const commits = session.records.commits;
  if (!('entries' in commits)) return [];
  const seen = new Set<string>();
  const ghosts: GhostEntity[] = [];
  for (const entry of commits.entries) {
    if (seen.has(entry.key)) continue;
    seen.add(entry.key);
    ghosts.push({ id: [session.source, session.repository.id, 'commits', entry.key].join(':'), section: 'commits', entry });
    if (ghosts.length === maxVisibleSpecters - hallAmbientCount) break;
  }
  return ghosts;
}

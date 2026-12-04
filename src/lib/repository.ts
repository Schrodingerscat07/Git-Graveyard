export const sections = ['branches', 'commits', 'contributors', 'pulls', 'files'] as const;
export type Section = (typeof sections)[number];
export const labels: Record<Section, string> = {
  branches: 'Branches', commits: 'Commits', contributors: 'Contributors',
  pulls: 'Open pull requests', files: 'Files'
};
export type Source = 'public' | 'connected' | 'demo';
export type Repository = {
  id: number; full_name: string; description: string | null; default_branch: string;
  html_url: string; private: boolean; stargazers_count: number; language: string | null;
};
export type RepoEntity = { key: string; title: string; detail?: string; url?: string; avatarUrl?: string; headSha?: string };
export type Entry = RepoEntity;
export type Page = { entries: RepoEntity[]; nextPage: number | null; truncated?: boolean };
export const maxRepositoryPages = 20;
export type CommitDetail = {
  sha: string; message: string; authoredAt?: string; author?: string; firstParent?: string;
  additions: number; deletions: number; changedFiles: (RepoEntity & { patch?: string })[]; partial: boolean; filesAvailable?: boolean;
};
export type RepoSession = {
  source: Source; repository: Repository; syncedAt?: string;
  records: Record<Section, Page | { error: string } | { deferred: true }>;
};

export type Snapshot = RepoSession;

export function parseRepository(value: string) {
  const match = /^https:\/\/github\.com\/([a-z\d-]{1,39})\/([a-z\d_.-]{1,100})\/?$/i.exec(value.trim());
  if (!match) return null;
  const name = match[2].replace(/\.git$/i, '');
  return name && name !== '.' && name !== '..' ? { owner: match[1], name } : null;
}

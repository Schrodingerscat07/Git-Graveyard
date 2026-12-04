import type { RepoSession } from './repository';

export const defaultInactivityDays = 60;

export type RitualSource = { repositoryId: number; mode: RepoSession['source']; name: string; sha?: string };

export type BranchActivity = {
  name: string;
  headSha?: string;
  committedAt: string | null;
  protected: boolean;
};
export type BranchSurvey = {
  branches: BranchActivity[];
  nextPage: number | null;
  truncated?: boolean;
  activityWarning?: string;
  activityRetryAt?: number;
  defaultBranch: string;
  asOf: string;
};
export function appendBranchSurvey(previous: BranchSurvey, next: BranchSurvey): BranchSurvey {
  const branches = new Map(previous.branches.map(branch => [branch.name, branch]));
  for (const branch of next.branches) {
    const existing = branches.get(branch.name);
    branches.set(branch.name, !branch.committedAt && existing?.headSha && existing.headSha === branch.headSha
      ? { ...branch, committedAt: existing.committedAt }
      : branch);
  }
  return { ...next, branches: Array.from(branches.values()) };
}

export type BranchComparison = {
  base: string;
  head: string;
  baseSha?: string;
  headSha?: string;
  ahead: number;
  behind: number;
  commits: { sha: string; title: string; url?: string }[];
  partial: boolean;
  url?: string;
};

export type BranchStatus = 'stale' | 'recent' | 'unknown' | 'default';
const day = 86_400_000;

export function branchAge(committedAt: string | null, asOf: string) {
  if (!committedAt) return null;
  const elapsed = Date.parse(asOf) - Date.parse(committedAt);
  return Number.isFinite(elapsed) && elapsed >= 0 ? Math.floor(elapsed / day) : null;
}

export function branchStatus(branch: BranchActivity, defaultBranch: string, asOf: string, days = defaultInactivityDays): BranchStatus {
  if (branch.name === defaultBranch) return 'default';
  const age = branchAge(branch.committedAt, asOf);
  if (age === null || !defaultBranch) return 'unknown';
  return age >= days ? 'stale' : 'recent';
}

export function validBranchName(name: string) {
  return name.length > 0 && name.length <= 1024 && name !== '@' &&
    !/\.\.|@\{|[\u0000-\u0020\u007f~^:?*\[\\]/u.test(name) &&
    !name.endsWith('.') && name.split('/').every(part => part && !part.startsWith('.') && !part.endsWith('.lock'));
}

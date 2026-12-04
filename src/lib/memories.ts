import type { CommitDetail } from './repository';

export const maxMemoryCommits = 8;
export const maxMemoryRecords = 24;

export type Memory = {
  id: string;
  path: string;
  sha: string;
  authoredAt?: string;
  author?: string;
  subject: string;
  diffUrl?: string;
  sourceUrl?: string;
};

export type MemoryScan = {
  branch: string;
  requested: number;
  examined: number;
  partialDetails: number;
  hasOlderCommits: boolean;
  limited: boolean;
  memories: Memory[];
  warning?: string;
};

export function removedFileMemories(details: CommitDetail[], repositoryUrl?: string) {
  const records = new Map<string, Memory>();
  for (const commit of details) {
    for (const file of commit.changedFiles) {
      if (file.detail !== 'removed' || !file.key) continue;
      const id = JSON.stringify([commit.sha, file.key]);
      const parent = commit.firstParent;
      records.set(id, {
        id, path: file.key, sha: commit.sha, authoredAt: commit.authoredAt, author: commit.author,
        subject: commit.message.split('\n')[0],
        diffUrl: repositoryUrl ? repositoryUrl + '/commit/' + encodeURIComponent(commit.sha) : undefined,
        sourceUrl: repositoryUrl && parent
          ? repositoryUrl + '/blob/' + encodeURIComponent(parent) + '/' + file.key.split('/').map(encodeURIComponent).join('/')
          : undefined
      });
    }
  }
  const memories = Array.from(records.values());
  return { memories: memories.slice(0, maxMemoryRecords), limited: memories.length > maxMemoryRecords };
}

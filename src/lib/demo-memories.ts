import { removedFileMemories, type MemoryScan } from './memories';

const records = removedFileMemories([{
  sha: 'one',
  message: 'Catalogue the keys recovered from the gatehouse',
  authoredAt: '2024-12-23T16:00:00Z',
  author: 'E. Blackwood',
  additions: 0,
  deletions: 2,
  partial: false,
  changedFiles: [
    { key: 'archive/obsolete-key-register.md', title: 'archive/obsolete-key-register.md', detail: 'removed' },
    { key: 'grounds/old-gate-plan.txt', title: 'grounds/old-gate-plan.txt', detail: 'removed' }
  ]
}]);

export const demoMemories: MemoryScan = {
  branch: 'main', requested: 2, examined: 2, partialDetails: 0, hasOlderCommits: false, ...records
};

import { demo } from './demo';
import type { BranchComparison, BranchSurvey } from './branches';

const sealedWing = 'sealed-wing';

export const demoBranchSurvey: BranchSurvey = {
  defaultBranch: demo.repository.default_branch,
  asOf: '2025-01-01T00:00:00Z',
  nextPage: null,
  branches: [
    { name: demo.repository.default_branch, committedAt: '2024-12-23T16:00:00Z', protected: false },
    { name: sealedWing, committedAt: '2024-08-20T16:00:00Z', protected: true }
  ]
};

export const demoBranchComparison: BranchComparison = {
  base: demo.repository.default_branch,
  head: sealedWing,
  ahead: 1,
  behind: 1,
  commits: [{ sha: 'one', title: 'Catalogue the keys recovered from the gatehouse' }],
  partial: false
};

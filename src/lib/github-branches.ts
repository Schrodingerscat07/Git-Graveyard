import { github, GitHubError, githubRepository, repositoryPage } from './github';
import { validBranchName, type BranchComparison, type BranchSurvey } from './branches';

type BranchHead = { commit: { sha: string } };
type CommitTime = { committer?: { date?: string } };
type Comparison = {
  ahead_by: number; behind_by: number; html_url: string;
  commits: { sha: string; html_url: string; commit: { message: string } }[];
};

export async function readBranchSurvey(url: string, token: string | undefined, connected: boolean, page: number): Promise<BranchSurvey> {
  const { base, data } = await githubRepository(url, token, connected);
  const branches = await repositoryPage(base, data.default_branch, 'branches', page, token);
  const dates = new Map<string, Promise<string | null>>();
  const result: BranchSurvey['branches'] = [];
  let activityWarning: string | undefined;
  let activityRetryAt: number | undefined;
  // At most five distinct commit requests at once and one branch page per survey.
  for (let start = 0; start < branches.entries.length; start += 5) {
    const batch = branches.entries.slice(start, start + 5);
    result.push(...await Promise.all(batch.map(async entry => {
      const headSha = entry.headSha;
      if (headSha && !dates.has(headSha) && !activityWarning) {
        dates.set(headSha, github<CommitTime>(base + '/git/commits/' + encodeURIComponent(headSha), token)
          .then(({ data: commit }) => commit.committer?.date ?? null)
          .catch(error => {
            if (error instanceof GitHubError && error.status === 429) {
              activityWarning = error.message;
              activityRetryAt = Date.now() + (error.retryAfter ?? 60) * 1000;
            }
            return null;
          }));
      }
      return {
        name: entry.key, headSha, protected: entry.detail === 'Protected',
        committedAt: headSha ? await dates.get(headSha) ?? null : null
      };
    })));
  }
  return { branches: result, nextPage: branches.nextPage, truncated: branches.truncated, activityWarning, activityRetryAt,
    defaultBranch: data.default_branch, asOf: new Date().toISOString() };
}

export async function readBranchComparison(url: string, token: string | undefined, connected: boolean, branch: string): Promise<BranchComparison> {
  if (!validBranchName(branch)) throw new GitHubError('Enter a valid branch name.', 400);
  const { base, data } = await githubRepository(url, token, connected);
  const target = data.default_branch;
  if (!target) throw new GitHubError('GitHub did not provide a default branch.', 409);
  if (target === branch) throw new GitHubError('Choose a non-default branch to compare.', 400);

  // Resolve the two named refs first so the comparison and its evidence use the same commits.
  const [baseHead, sourceHead] = await Promise.all([target, branch].map(name =>
    github<BranchHead>(base + '/branches/' + encodeURIComponent(name), token)));
  const baseSha = baseHead.data.commit.sha;
  const headSha = sourceHead.data.commit.sha;
  const { data: result, hasMore } = await github<Comparison>(
    base + '/compare/' + encodeURIComponent(baseSha) + '...' + encodeURIComponent(headSha),
    token, { per_page: '10', page: '1' }
  );
  return {
    base: target, head: branch, baseSha, headSha, ahead: result.ahead_by, behind: result.behind_by,
    commits: result.commits.map(commit => ({
      sha: commit.sha, title: commit.commit.message.split('\n')[0], url: commit.html_url
    })),
    partial: hasMore || result.ahead_by > result.commits.length,
    url: result.html_url
  };
}

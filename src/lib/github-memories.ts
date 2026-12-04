import { GitHubError, githubRepository, readCommitDetail, repositoryPage } from './github';
import { maxMemoryCommits, removedFileMemories, type MemoryScan } from './memories';
import type { CommitDetail } from './repository';

export async function scanRepositoryMemories(url: string, token: string | undefined, connected: boolean): Promise<MemoryScan> {
  const { base, data } = await githubRepository(url, token, connected);
  if (!data.default_branch) throw new GitHubError('GitHub did not provide a default branch.', 409);

  const history = await repositoryPage(base, data.default_branch, 'commits', 1, token);
  const shas = Array.from(new Set(history.entries.map(commit => commit.key))).slice(0, maxMemoryCommits);
  const details: CommitDetail[] = [];
  let warning: string | undefined;
  let quotaReached = false;

  for (let offset = 0; offset < shas.length && !quotaReached; offset += 3) {
    const batch = await Promise.allSettled(shas.slice(offset, offset + 3).map(sha => readCommitDetail(base, sha, token)));
    for (const result of batch) {
      if (result.status === 'fulfilled') {
        const detail = result.value;
        details.push({
          ...detail, changedFiles: detail.changedFiles.slice(0, 30),
          partial: detail.partial || detail.changedFiles.length > 30
        });
      } else if (result.reason instanceof GitHubError && result.reason.status === 429) {
        warning = result.reason.message;
        quotaReached = true;
      } else {
        warning ??= result.reason instanceof GitHubError ? result.reason.message : 'Some commit details could not be read.';
      }
    }
  }

  return {
    branch: data.default_branch,
    requested: shas.length,
    examined: details.filter(detail => detail.filesAvailable).length,
    partialDetails: details.filter(detail => detail.partial && detail.filesAvailable).length,
    hasOlderCommits: Boolean(history.nextPage || history.entries.length > shas.length),
    warning,
    ...removedFileMemories(details, data.html_url)
  };
}

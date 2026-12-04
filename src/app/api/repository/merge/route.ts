import type { NextRequest } from 'next/server';
import { failure, github, GitHubError, githubRepository, privateJson } from '@/lib/github';
import { parseRepository } from '@/lib/repository';
import { sessionToken } from '@/lib/session';
import { simulateMerge } from '@/lib/merge-simulation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const { url, mode, source, expected } = await request.json();
    if (typeof url !== 'string' || typeof source !== 'string' || !source || source.length > 250 || typeof expected !== 'string' || !/^[a-f0-9]{40}$/i.test(expected)) {
      throw new GitHubError('Select a valid source branch in the Graveyard.', 400);
    }
    const connected = mode === 'connected';
    const token = connected ? await sessionToken() : process.env.GITHUB_TOKEN?.trim();
    if (connected && !token) throw new GitHubError('Reconnect GitHub to continue.', 401);
    const { base, data } = await githubRepository(url, token, connected);
    const ref = parseRepository(data.html_url);
    if (!ref) throw new GitHubError('Invalid canonical repository.', 400);
    if (!data.default_branch) throw new GitHubError('No target branch is available.', 400);
    const { data: size } = await github<{ size?: number }>(base, token);
    if (typeof size.size !== 'number' || size.size > 25_000) throw new GitHubError('This repository exceeds the isolated Git size limit.', 422);

    const tip = async (branch: string) => (await github<{ commit: { sha: string } }>(base + '/branches/' + encodeURIComponent(branch), token)).data.commit.sha;
    const [target, head] = await Promise.all([tip(data.default_branch), tip(source)]);
    if (head !== expected) throw new GitHubError('The source branch has moved. Select its current tip in the Graveyard.', 409);
    try {
      const result = await simulateMerge('https://github.com/' + ref.owner + '/' + ref.name + '.git', target, head, request.signal,
        connected ? token : undefined);
      return privateJson({ ...result, target, source: head, targetBranch: data.default_branch, sourceBranch: source });
    } catch (error) {
      throw new GitHubError(error instanceof Error ? error.message : 'Isolated Git simulation failed.', 422);
    }
  } catch (error) {
    return failure(error);
  }
}


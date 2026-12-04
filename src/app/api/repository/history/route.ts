import type { NextRequest } from 'next/server';
import { failure, github, GitHubError, githubRepository, privateJson } from '@/lib/github';
import { sessionToken } from '@/lib/session';

type Tree = { tree: { path: string; type: string }[]; truncated: boolean };

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const connected = query.get('source') === 'connected';
    const token = connected ? await sessionToken() : process.env.GITHUB_TOKEN?.trim();
    if (connected && !token) throw new GitHubError('Reconnect GitHub to continue.', 401);
    const sha = query.get('sha') ?? '';
    if (!/^[a-f0-9]{40}$/i.test(sha)) throw new GitHubError('Enter a full Git commit SHA.', 400);
    const { base, data } = await githubRepository(query.get('url') ?? '', token, connected);
    const { data: live } = await github<{ sha: string }>(base + '/commits/' + encodeURIComponent(data.default_branch), token);
    const readTree = async (ref: string) => (await github<Tree>(base + '/git/trees/' + encodeURIComponent(ref), token, { recursive: '1' })).data;
    const [past, present] = await Promise.all([readTree(sha), readTree(live.sha)]);
    if (past.truncated || present.truncated) return privateJson({ present: live.sha, past: sha, incomplete: true });
    const paths = (result: Tree) => new Set(result.tree.filter(item => item.type !== 'tree').map(item => item.path));
    const oldPaths = paths(past);
    const currentPaths = paths(present);
    const additions = [...currentPaths].filter(path => !oldPaths.has(path));
    const removals = [...oldPaths].filter(path => !currentPaths.has(path));
    return privateJson({ present: live.sha, past: sha, additions: additions.slice(0, 60), removals: removals.slice(0, 60),
      additionCount: additions.length, removalCount: removals.length });
  } catch (error) {
    return failure(error);
  }
}


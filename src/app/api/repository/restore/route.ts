import type { NextRequest } from 'next/server';
import { failure, github, GitHubError, githubRepository, privateJson } from '@/lib/github';
import { sessionToken } from '@/lib/session';
import { restorationState } from '@/lib/restoration';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const connected = body.source === 'connected';
    const token = connected ? await sessionToken() : process.env.GITHUB_TOKEN?.trim();
    if (connected && !token) throw new GitHubError('Reconnect GitHub to continue.', 401);
    if (typeof body.url !== 'string' || !Array.isArray(body.ids) || body.ids.length > 6 ||
        !body.ids.every((id: unknown) => typeof id === 'string' && /^[1-9]\d{0,9}$/.test(id))) {
      throw new GitHubError('Invalid restoration records.', 400);
    }
    const { base } = await githubRepository(body.url, token, connected);
    const ids = [...new Set<string>(body.ids)];
    const results = await Promise.all(ids.map(async id => {
      try {
        const { data } = await github<{ state: string; merged_at: string | null; title: string }>(
          base + '/pulls/' + id, token, undefined, true);
        return { id, state: restorationState(data.state, data.merged_at) };
      } catch {
        return { id, state: 'unknown' };
      }
    }));
    return privateJson({ results, checkedAt: new Date().toISOString() });
  } catch (error) {
    return failure(error);
  }
}


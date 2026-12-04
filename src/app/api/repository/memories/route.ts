import type { NextRequest } from 'next/server';
import { failure, GitHubError, privateJson } from '@/lib/github';
import { scanRepositoryMemories } from '@/lib/github-memories';
import { sessionToken } from '@/lib/session';

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const connected = query.get('source') === 'connected';
    const token = connected ? await sessionToken() : process.env.GITHUB_TOKEN?.trim();
    if (connected && !token) throw new GitHubError('Connect GitHub to access authorized repositories.', 401);
    return privateJson(await scanRepositoryMemories(query.get('url') ?? '', token, connected));
  } catch (error) {
    return failure(error);
  }
}

import type { NextRequest } from 'next/server';
import { failure, GitHubError, privateJson } from '@/lib/github';
import { readBranchComparison, readBranchSurvey } from '@/lib/github-branches';
import { maxRepositoryPages } from '@/lib/repository';
import { sessionToken } from '@/lib/session';

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const page = Number(query.get('page') ?? 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > maxRepositoryPages) {
      throw new GitHubError('Invalid branch survey page.', 400);
    }
    const connected = query.get('source') === 'connected';
    const token = connected ? await sessionToken() : process.env.GITHUB_TOKEN?.trim();
    if (connected && !token) throw new GitHubError('Connect GitHub to access authorized repositories.', 401);
    const url = query.get('url') ?? '';
    const branch = query.get('compare');
    return privateJson(branch === null
      ? await readBranchSurvey(url, token, connected, page)
      : await readBranchComparison(url, token, connected, branch));
  } catch (error) {
    return failure(error);
  }
}

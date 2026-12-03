import { type NextRequest } from 'next/server';
import { failure, github, GitHubError, privateJson } from '@/lib/github';
import { sessionToken } from '@/lib/session';
import type { Repository } from '@/lib/repository';

export async function GET(request: NextRequest) {
  try {
    const token = await sessionToken();
    if (!token) throw new GitHubError('Connect GitHub to see authorized repositories.', 401);
    const query = request.nextUrl.searchParams;
    const id = query.get('installation');
    const page = Number(query.get('page') ?? 1);
    if ((id && !/^\d{1,20}$/.test(id)) || !Number.isSafeInteger(page) || page < 1) {
      throw new GitHubError('Invalid installation or page.', 400);
    }
    const params = { page: String(page), per_page: '20' };
    if (id) {
      const { data, hasMore } = await github<{ repositories: Repository[] }>('/user/installations/' + id + '/repositories', token, params);
      return privateJson({
        items: data.repositories.map(({ id, full_name, html_url, private: isPrivate }) => ({ id, title: full_name, url: html_url, private: isPrivate })),
        nextPage: hasMore ? page + 1 : null
      });
    }
    const { data, hasMore } = await github<{ installations: { id: number; account: { login: string } | null }[] }>('/user/installations', token, params);
    return privateJson({
      items: data.installations.map(({ id, account }) => ({ id, title: account?.login ?? 'GitHub installation' })),
      nextPage: hasMore ? page + 1 : null
    });
  } catch (error) {
    return failure(error);
  }
}

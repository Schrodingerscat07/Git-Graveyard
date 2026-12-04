import type { NextRequest } from 'next/server';
import { failure, github, GitHubError, githubRepository, privateJson } from '@/lib/github';
import { sessionToken } from '@/lib/session';
import type { Cell } from '@/lib/dungeon';

type Pull = {
  number: number; title: string; updated_at: string; html_url: string;
  user: { login: string } | null; head: { label: string }; base: { label: string };
};

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const connected = query.get('source') === 'connected';
    const token = connected ? await sessionToken() : process.env.GITHUB_TOKEN?.trim();
    if (connected && !token) throw new GitHubError('Reconnect GitHub to continue.', 401);
    const page = Number(query.get('page') ?? '1');
    if (!Number.isInteger(page) || page < 1 || page > 20) throw new GitHubError('Invalid cell page.', 400);
    const { base } = await githubRepository(query.get('url') ?? '', token, connected);
    const number = query.get('number');
    if (number !== null) {
      if (!/^[1-9]\d{0,9}$/.test(number)) throw new GitHubError('Invalid pull request number.', 400);
      const pull = base + '/pulls/' + number;
      const { data: details } = await github<{ head: { sha: string }; mergeable: boolean | null }>(pull, token, undefined, true);
      const [reviews, checks] = await Promise.allSettled([
        github<{ state: string; user: { login: string } | null }[]>(pull + '/reviews', token, { per_page: '50' }),
        github<{ check_runs: { name: string; status: string; conclusion: string | null }[] }>(
          base + '/commits/' + encodeURIComponent(details.head.sha) + '/check-runs', token, { per_page: '50' })
      ]);
      return privateJson({
        conflict: details.mergeable === null ? null : !details.mergeable,
        reviews: reviews.status === 'fulfilled' ? reviews.value.data.map(review => ({ state: review.state, author: review.user?.login })) : null,
        checks: checks.status === 'fulfilled' ? checks.value.data.check_runs : null,
        partial: (reviews.status === 'fulfilled' && reviews.value.hasMore) || (checks.status === 'fulfilled' && checks.value.hasMore)
      });
    }
    const { data, hasMore } = await github<Pull[]>(base + '/pulls', token, {
      state: 'open', sort: 'updated', direction: 'asc', per_page: '12', page: String(page)
    });
    const cells: Cell[] = data.map(pull => ({
      number: pull.number, title: pull.title, updatedAt: pull.updated_at, url: pull.html_url,
      author: pull.user?.login, head: pull.head.label, base: pull.base.label
    }));
    return privateJson({ cells, nextPage: hasMore && page < 20 ? page + 1 : null, partial: hasMore && page === 20 });
  } catch (error) {
    return failure(error);
  }
}


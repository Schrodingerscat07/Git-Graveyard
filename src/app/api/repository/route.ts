import { type NextRequest } from 'next/server';
import { failure, GitHubError, privateJson, readRepository } from '@/lib/github';
import { maxRepositoryPages, sections, type Section } from '@/lib/repository';
import { sessionToken } from '@/lib/session';

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const section = query.get('section');
    const page = Number(query.get('page') ?? 1);
    const commit = query.get('commit');
    if ((section && !sections.includes(section as Section)) || !Number.isSafeInteger(page) || page < 1 || page > maxRepositoryPages ||
        (commit !== null && (section || !/^[a-f0-9]{40}$/i.test(commit)))) {
      throw new GitHubError('Invalid collection or page.', 400);
    }
    const connected = query.get('source') === 'connected';
    const token = connected ? await sessionToken() : process.env.GITHUB_TOKEN?.trim();
    if (connected && !token) throw new GitHubError('Connect GitHub to access authorized repositories.', 401);
    return privateJson(await readRepository(query.get('url') ?? '', token, page, (section || undefined) as Section | undefined, connected, commit ?? undefined));
  } catch (error) {
    return failure(error);
  }
}

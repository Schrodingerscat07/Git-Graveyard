import { NextResponse } from 'next/server';
import { maxRepositoryPages, parseRepository, sections, type CommitDetail, type Entry, type Page, type Repository, type Section, type Snapshot } from './repository';

export class GitHubError extends Error {
  constructor(message: string, readonly status: number, readonly retryAfter?: number) {
    super(message);
  }
}

export async function github<T>(path: string, token?: string, query?: Record<string, string>, fresh = false) {
  const url = new URL('https://api.github.com' + path);
  url.search = new URLSearchParams(query).toString();
  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'GitGraveyard', ...(token ? { Authorization: 'Bearer ' + token } : {})
      },
      ...(token || fresh ? { cache: 'no-store' as const } : { next: { revalidate: 60 } }),
      redirect: 'manual', signal: AbortSignal.timeout(12000)
    });
  } catch {
    throw new GitHubError('GitHub could not be reached. Try again shortly.', 502);
  }
  const retry = Number(response.headers.get('retry-after'));
  const reset = Number(response.headers.get('x-ratelimit-reset'));
  if (response.status === 429 || (response.status === 403 &&
      (retry || response.headers.get('x-ratelimit-remaining') === '0' ||
       /rate limit/i.test(await response.clone().text())))) {
    const seconds = retry || (response.headers.get('x-ratelimit-remaining') === '0' && reset
      ? Math.max(1, reset - Math.floor(Date.now() / 1000)) : 60);
    throw new GitHubError('GitHub rate limit reached. Try again in ' + Math.ceil(seconds / 60) + ' min.', 429, seconds);
  }
  if (!response.ok) {
    const messages: Record<number, string> = {
      301: 'This repository moved. Enter its current GitHub URL.',
      401: 'Your GitHub session expired. Reconnect to continue.',
      403: 'GitHub denied access to this resource.',
      404: 'Repository or resource unavailable. Check the URL and access.',
      409: 'This repository has no commits yet.'
    };
    throw new GitHubError(messages[response.status] ?? 'GitHub could not complete the request.',
      [301, 401, 403, 404, 409].includes(response.status) ? (response.status === 301 ? 404 : response.status) : 502);
  }
  return {
    data: response.status === 204 ? [] as T : await response.json() as T,
    hasMore: /rel="next"/.test(response.headers.get('link') ?? '')
  };
}

type Branch = { name: string; protected: boolean; commit: { sha: string } };
type Commit = { sha: string; html_url: string; commit: { message: string; author: { name: string; date?: string } | null } };
type Contributor = { login: string; contributions: number; html_url: string; avatar_url?: string };
type Pull = { number: number; title: string; html_url: string };
type Tree = { tree: { path: string; type: string }[]; truncated: boolean };
const pageSize = 15;
const encode = encodeURIComponent;

export async function repositoryPage(base: string, branch: string, section: Section, page: number, token?: string): Promise<Page> {
  const query = { per_page: String(pageSize), page: String(page) };
  const offset = (page - 1) * pageSize;
  async function list<T>(path: string, map: (item: T) => Entry, params = {}) {
    const { data, hasMore } = await github<T[]>(base + path, token, { ...query, ...params });
    return { entries: data.map(map), nextPage: hasMore && page < maxRepositoryPages ? page + 1 : null, truncated: hasMore && page === maxRepositoryPages };
  }
  try {
    switch (section) {
      case 'branches':
        return await list<Branch>('/branches', item => ({ key: item.name, title: item.name, detail: item.protected ? 'Protected' : undefined, headSha: item.commit.sha }));
      case 'commits':
        return await list<Commit>('/commits', item => ({ key: item.sha, title: item.commit.message.split('\n')[0], detail: item.commit.author?.name, url: item.html_url }), { sha: branch });
      case 'contributors':
        return await list<Contributor>('/contributors', item => ({ key: item.login, title: item.login, detail: item.contributions + ' contributions', url: item.html_url,
          avatarUrl: item.avatar_url?.startsWith('https://avatars.githubusercontent.com/') ? item.avatar_url : undefined }));
      case 'pulls':
        return await list<Pull>('/pulls', item => ({ key: String(item.number), title: item.title, detail: '#' + item.number, url: item.html_url }), { state: 'open' });
      case 'files': {
        const { data } = await github<Tree>(base + '/git/trees/' + encode(branch), token, { recursive: '1' });
        return {
          entries: data.tree.slice(offset, offset + pageSize).map(item => ({ key: item.path, title: item.path, detail: item.type === 'tree' ? 'Directory' : item.type === 'commit' ? 'Submodule' : 'File' })),
          nextPage: offset + pageSize < data.tree.length && page < maxRepositoryPages ? page + 1 : null,
          truncated: data.truncated || (offset + pageSize < data.tree.length && page === maxRepositoryPages)
        };
      }
    }
  } catch (error) {
    if (error instanceof GitHubError && error.status === 409 && section !== 'branches' && section !== 'pulls') return { entries: [], nextPage: null };
    throw error;
  }
}

export async function githubRepository(value: string, token: string | undefined, connected: boolean) {
  const ref = parseRepository(value);
  if (!ref) throw new GitHubError('Enter a GitHub repository URL such as https://github.com/owner/repository.', 400);
  const base = '/repos/' + encode(ref.owner) + '/' + encode(ref.name);
  const { data } = await github<Repository>(base, token);
  if (!connected && data.private) throw new GitHubError('Repository unavailable for public access.', 404);
  return { base, data };
}

export async function readRepository(value: string, token: string | undefined, page: number, section?: Section, connected = false, commit?: string) {
  const { base, data } = await githubRepository(value, token, connected);
  const repository: Repository = {
    id: data.id, full_name: data.full_name, description: data.description,
    default_branch: data.default_branch, html_url: data.html_url, private: data.private,
    stargazers_count: data.stargazers_count, language: data.language
  };
  if (commit) return readCommitDetail(base, commit, token);
  if (section) return repositoryPage(base, repository.default_branch, section, page, token);
  const records = await Promise.all(sections.map(async name => {
    if (name === 'files') return [name, { deferred: true }] as const;
    try {
      return [name, await repositoryPage(base, repository.default_branch, name, 1, token)] as const;
    } catch (error) {
      return [name, { error: error instanceof GitHubError ? error.message : 'Could not read this collection.' }] as const;
    }
  }));
  return {
    repository, source: connected ? 'connected' : 'public', syncedAt: new Date().toISOString(),
    records: Object.fromEntries(records) as Snapshot['records']
  } satisfies Snapshot;
}

export async function readCommitDetail(base: string, sha: string, token?: string): Promise<CommitDetail> {
  const { data: item, hasMore } = await github<Commit & {
    stats: { additions: number; deletions: number };
    parents?: { sha: string }[];
    files?: { filename: string; status: string; patch?: string }[];
  }>(base + '/commits/' + encode(sha), token, { per_page: '30' });
  return {
    sha: item.sha, message: item.commit.message,
    authoredAt: item.commit.author?.date, author: item.commit.author?.name,
    firstParent: item.parents?.[0]?.sha,
    additions: item.stats.additions, deletions: item.stats.deletions,
    changedFiles: (item.files ?? []).map(file => ({ key: file.filename, title: file.filename, detail: file.status, patch: file.patch ? file.patch.slice(0, 8000) + (file.patch.length > 8000 ? "\n[Diff excerpt ends here]" : "") : undefined })),
    partial: hasMore,
    filesAvailable: Array.isArray(item.files)
  };
}

export function privateJson(data: unknown, status = 200, retryAfter?: number) {
  return NextResponse.json(data, {
    status, headers: { 'Cache-Control': 'private, no-store', ...(retryAfter ? { 'Retry-After': String(retryAfter) } : {}) }
  });
}

export function failure(error: unknown) {
  return error instanceof GitHubError
    ? privateJson({ error: error.message }, error.status, error.retryAfter)
    : privateJson({ error: 'The request could not be completed.' }, 500);
}

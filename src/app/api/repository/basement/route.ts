import type { NextRequest } from 'next/server';
import { failure, github, GitHubError, githubRepository, privateJson } from '@/lib/github';
import { sessionToken } from '@/lib/session';
import { lockedPackages } from '@/lib/lockfile';

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const connected = query.get('source') === 'connected';
    const token = connected ? await sessionToken() : process.env.GITHUB_TOKEN?.trim();
    if (connected && !token) throw new GitHubError('Reconnect GitHub to continue.', 401);
    const { base } = await githubRepository(query.get('url') ?? '', token, connected);
    const file = await github<{ encoding?: string; size?: number; content?: string; type?: string; html_url?: string }>(
      base + '/contents/package-lock.json', token).then(response => response.data).catch(error => {
      if (error instanceof GitHubError && error.status === 404) return null;
      throw error;
    });
    if (!file) return privateJson({ message: 'No root npm package-lock.json available. Dependency status is unknown.' });
    if (file.type !== 'file' || file.encoding !== 'base64' || !file.content || (file.size ?? Infinity) > 500_000) {
      return privateJson({ message: 'The lockfile is unavailable or exceeds the scan limit.' });
    }
    let lock: unknown;
    try { lock = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')); }
    catch { return privateJson({ message: 'The npm lockfile could not be parsed.' }); }
    const scan = lockedPackages(lock);
    if (!scan) return privateJson({ message: 'This npm lockfile format is unsupported.' });
    if (!scan.packages.length) return privateJson({ artifacts: [], partial: scan.partial });
    let advisories: ({ id: string }[] | null)[] = scan.packages.map(() => null);
    try {
      const response = await fetch('https://api.osv.dev/v1/querybatch', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
        redirect: 'error', signal: AbortSignal.timeout(9000),
        body: JSON.stringify({ queries: scan.packages.map(pkg => ({
          package: { ecosystem: 'npm', name: pkg.name }, version: pkg.version
        })) })
      });
      if (response.ok) {
        const result = await response.json() as { results?: { vulns?: { id: string }[]; next_page_token?: string }[] };
        if (result.results?.length === advisories.length) advisories = result.results.map(item =>
          item && (!item.vulns || Array.isArray(item.vulns)) ? (item.vulns ?? []).filter(vuln => typeof vuln.id === 'string') : null);
      }
    } catch {
      // An unreachable advisory source leaves the result unknown.
    }
    return privateJson({ partial: scan.partial, artifacts: scan.packages.map((pkg, index) => ({ ...pkg, advisories: advisories[index] })) });
  } catch (error) {
    return failure(error);
  }
}


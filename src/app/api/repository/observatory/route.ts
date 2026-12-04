import type { NextRequest } from 'next/server';
import { failure, github, GitHubError, githubRepository, privateJson } from '@/lib/github';
import { sessionToken } from '@/lib/session';
import { resolveModule, type ModuleNode } from '@/lib/module-graph';

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams;
    const connected = query.get('source') === 'connected';
    const token = connected ? await sessionToken() : process.env.GITHUB_TOKEN?.trim();
    if (connected && !token) throw new GitHubError('Reconnect GitHub to continue.', 401);
    const { base, data } = await githubRepository(query.get('url') ?? '', token, connected);
    const { data: tip } = await github<{ sha: string }>(base + '/commits/' + encodeURIComponent(data.default_branch), token);
    const { data: tree } = await github<{ tree: { path: string; sha: string; size?: number; type: string }[]; truncated: boolean }>(
      base + '/git/trees/' + encodeURIComponent(tip.sha), token, { recursive: '1' });
    const candidates = tree.tree.filter(item => item.type === 'blob' && /\.[cm]?[jt]sx?$/.test(item.path) &&
      !/(?:^|\/)(?:node_modules|vendor|dist|build)(?:\/|$)/.test(item.path));
    const scan = candidates.filter(item => (item.size ?? Infinity) <= 65_536).slice(0, 12);
    const paths = new Set(scan.map(item => item.path));
    const records: ModuleNode[] = [];
    let unavailable = 0;
    for (let index = 0; index < scan.length; index += 3) {
      const group = await Promise.allSettled(scan.slice(index, index + 3).map(async item => {
        const { data: blob } = await github<{ encoding: string; content: string }>(base + '/git/blobs/' + encodeURIComponent(item.sha), token);
        if (blob.encoding !== 'base64') throw new Error('Source unavailable.');
        const text = Buffer.from(blob.content, 'base64').toString('utf8');
        const statements = /(?:^|\n)\s*(?:import\s+(?:(?:[^;"'\n]+)\s+from\s+)?|export\s+[^;"'\n]+\s+from\s+)["']([^"'\r\n]+)["']/g;
        const imports = new Set<string>();
        let unresolved = 0;
        for (const match of text.matchAll(statements)) {
          const resolved = resolveModule(item.path, match[1], paths);
          if (resolved) imports.add(resolved);
          else unresolved++;
        }
        return { path: item.path, imports: [...imports], unresolved };
      }));
      for (const result of group) {
        if (result.status === 'fulfilled') records.push(result.value);
        else unavailable++;
      }
      const limited = group.find(result => result.status === 'rejected' && result.reason instanceof GitHubError && result.reason.status === 429);
      if (limited?.status === 'rejected') throw limited.reason;
    }
    const scanned = new Set(records.map(record => record.path));
    const nodes = records.map(record => {
      const imports = record.imports.filter(path => scanned.has(path));
      return { ...record, imports, unresolved: record.unresolved + record.imports.length - imports.length };
    });
    return privateJson({ nodes, sha: tip.sha, partial: tree.truncated || candidates.length > scan.length || !!unavailable, unavailable });
  } catch (error) {
    return failure(error);
  }
}


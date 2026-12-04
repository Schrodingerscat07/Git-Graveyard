import type { LockedPackage } from './lockfile';

type Advisory = { id: string };
type OsvPage = { vulns?: Advisory[]; next_page_token?: string };
const maxBatchRequests = 4;

export async function queryOsvAdvisories(packages: LockedPackage[], signal: AbortSignal, request = fetch) {
  const matches = packages.map(() => new Set<string>());
  const complete = packages.map(() => false);
  let pending = packages.map((_, index) => ({ index, pageToken: undefined as string | undefined }));

  for (let batch = 0; pending.length && batch < maxBatchRequests; batch++) {
    try {
      const response = await request('https://api.osv.dev/v1/querybatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        redirect: 'error',
        signal,
        body: JSON.stringify({ queries: pending.map(({ index, pageToken }) => ({
          package: { ecosystem: 'npm', name: packages[index].name },
          version: packages[index].version,
          page_token: pageToken
        })) })
      });
      if (!response.ok) break;
      const { results } = await response.json() as { results?: OsvPage[] };
      if (!Array.isArray(results) || results.length !== pending.length) break;

      const next: typeof pending = [];
      for (const [position, entry] of pending.entries()) {
        const result = results[position];
        if (!result || typeof result !== 'object' || Array.isArray(result) ||
            (result.vulns !== undefined && !Array.isArray(result.vulns)) ||
            (result.next_page_token !== undefined && typeof result.next_page_token !== 'string')) continue;
        for (const advisory of result.vulns ?? []) {
          if (typeof advisory?.id === 'string') matches[entry.index].add(advisory.id);
        }
        if (!result.next_page_token) complete[entry.index] = true;
        else if (result.next_page_token !== entry.pageToken) {
          next.push({ index: entry.index, pageToken: result.next_page_token });
        }
      }
      pending = next;
    } catch {
      break;
    }
  }

  return packages.map((pkg, index) => ({
    ...pkg,
    advisories: complete[index] || matches[index].size ? [...matches[index]].map(id => ({ id })) : null,
    advisoriesPartial: !complete[index]
  }));
}

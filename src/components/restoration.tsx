'use client';

import { EstateProp } from './estate-prop';
import { useEffect, useRef, useState } from 'react';
import type { RepoSession } from '@/lib/repository';

import { confirmedResolutions, restorationFixture, type RestorationRecord } from '@/lib/restoration';

export function Restoration({ session, onRestored }: { session: RepoSession; onRestored: (ids: string[]) => void }) {
  const controller = useRef<AbortController>(null);
  const [results, setResults] = useState<RestorationRecord[]>();
  const [checkedAt, setCheckedAt] = useState('');
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const pulls = session.records.pulls;
  const visible = 'entries' in pulls ? pulls.entries.slice(0, 6) : [];
  const demo = session.source === 'demo';
  useEffect(() => () => controller.current?.abort(), []);

  async function refresh() {
    if (!visible.length || working) return;
    setError('');
    setWorking(true);
    onRestored([]);
    const work = new AbortController();
    controller.current = work;
    try {
      const response = await fetch('/api/repository/restore', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: work.signal,
        body: JSON.stringify({ url: session.repository.html_url, source: session.source, ids: visible.map(entry => entry.key) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'The restoration check failed.');
      if (!work.signal.aborted) { setResults(data.results); setCheckedAt(data.checkedAt); onRestored(confirmedResolutions(data.results)); }
    } catch (error) {
      if (!work.signal.aborted) setError(error instanceof Error ? error.message : 'The restoration check failed.');
    } finally {
      if (!work.signal.aborted) setWorking(false);
    }
  }
  const restored = !!results && confirmedResolutions(results).length > 0;
  return <section className="dungeon restoration" data-restored={!!restored} aria-label="Verified restoration">
    {results && <EstateProp kind="lantern" restored={restored} />}
    <h2>Restoration</h2>
    <p>{demo ? 'Fictional demo. Choose a live repository to verify restoration.' :
      'Verify whether the first six open pull requests captured in your repository snapshot have closed or merged.'}</p>
    {demo && <button className="secondary" onClick={() => setResults(restorationFixture)}>Play restoration demo</button>}
    {!demo && <button className="secondary" disabled={!visible.length || working} onClick={() => void refresh()}>
      {working ? 'Checking GitHub…' : 'Verify restoration'}
    </button>}
    {!demo && !visible.length && <p>{'error' in pulls ? pulls.error : 'No baseline open pull requests are available.'}</p>}
    {error && <p role="alert">{error}</p>}
    {results && <article className="dungeon-evidence" role="status">
      <p>{demo ? 'Fictional before and after records' : checkedAt && <time dateTime={checkedAt}>{new Date(checkedAt).toLocaleString()}</time>}
        {' · Other records are outside this check.'}</p>
      <ul>{results.map(record => <li key={record.id}>#{record.id} · Open at entry → {record.state}</li>)}</ul>
    </article>}
  </section>;
}


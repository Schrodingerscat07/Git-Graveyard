'use client';

import { useEffect, useId, useState } from 'react';
import dynamic from 'next/dynamic';
import { cellActivity, demoCells, type Cell, type CellPage } from '@/lib/dungeon';
import type { RepoSession } from '@/lib/repository';

const DungeonWorld = dynamic(() => import('./dungeon-world').then(module => module.DungeonWorld), { ssr: false });

export function Dungeon({ session }: { session: RepoSession }) {
  const evidenceId = useId();
  const [page, setPage] = useState(1);
  const [attempt, retry] = useState(0);
  const [active, select] = useState<number>();
  const [result, setResult] = useState<{ page: number; attempt: number; data?: CellPage; error?: string }>();

  useEffect(() => {
    if (session.source === 'demo') return;
    const controller = new AbortController();
    const params = new URLSearchParams({ source: session.source, url: session.repository.html_url, page: String(page) });
    async function load() {
      try {
        const response = await fetch('/api/repository/dungeon?' + params, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Could not read open pull requests.');
        if (!controller.signal.aborted) setResult({ page, attempt, data });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ page, attempt, error: error instanceof Error ? error.message : 'Could not read open pull requests.' });
      }
    }
    void load();
    return () => controller.abort();
  }, [session, page, attempt]);

  const current = result?.page === page && result.attempt === attempt ? result : undefined;
  const data = session.source === 'demo' ? demoCells : current?.data;
  const selected = data?.cells.find(cell => cell.number === active);
  const [inspection, setInspection] = useState<{ number: number; attempt: number; data?: {
    conflict: boolean | null; reviews: { state: string; author?: string }[] | null;
    checks: { name: string; status: string; conclusion: string | null }[] | null; partial?: boolean;
  }; error?: string }>();
  const number = selected?.number;
  useEffect(() => {
    if (number === undefined || session.source === 'demo') return;
    const controller = new AbortController();
    const params = new URLSearchParams({ source: session.source, url: session.repository.html_url, number: String(number) });
    async function inspect() {
      try {
        const response = await fetch('/api/repository/dungeon?' + params, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Could not read cell evidence.');
        if (!controller.signal.aborted) setInspection({ number: number!, attempt, data });
      } catch (error) {
        if (!controller.signal.aborted) setInspection({ number: number!, attempt, error: error instanceof Error ? error.message : 'Evidence unavailable.' });
      }
    }
    void inspect();
    return () => controller.abort();
  }, [session, number, attempt]);
  const evidence = inspection?.number === number && inspection?.attempt === attempt ? inspection : undefined;

  const source = session.source === 'demo' ? 'Fictional demo' : 'Live GitHub';

  return <section className="dungeon" aria-label="Pull request dungeon">
    <div className="dungeon-controls">
      <p>{source} · Open pull requests · Wing {page}</p>
      <button className="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous wing</button>
      <button className="secondary" disabled={!data?.nextPage} onClick={() => setPage(data!.nextPage!)}>Next wing</button>
      {session.source !== 'demo' && <button className="secondary" disabled={!current} onClick={() => retry(attempt + 1)}>Refresh wing</button>}
    </div>
    {!current && !data && <p role="status">Reading the dungeon register…</p>}
    {current?.error && <p role="alert">{current.error}</p>}
    {data?.cells.length === 0 && <p role="status">No open pull requests in this wing.</p>}
    {data && data.cells.length > 0 && <>
      <p className="dungeon-hint">Select an iron door to inspect its pull request. Scroll along the corridor for more cells.</p>
      <div className="dungeon-corridor">
        {data.cells.map(cell => {
          const activity = cellActivity(cell.updatedAt);
          return <button key={cell.number} type="button" className="dungeon-cell"

            data-activity={activity} aria-label={`Cell ${cell.number}: ${cell.title}`}
            aria-expanded={active === cell.number} aria-controls={selected ? evidenceId : undefined}
            onClick={() => select(active === cell.number ? undefined : cell.number)}>
            <span className="dungeon-prisoner" aria-hidden="true" />
            <span className="dungeon-bars" aria-hidden="true" />
            {(active === cell.number || (!selected && cell === data.cells[0])) && <DungeonWorld key={cell.number} selected={active === cell.number} chained={active === cell.number && evidence?.data?.conflict === true} />}
            <span className="dungeon-plaque">#{cell.number}<small>{activity === 'stale' ? 'Stale' : activity === 'recent' ? 'Recent' : 'Unknown'}</small></span>
          </button>;
        })}
      </div>
      {data.partial && <p>More open pull requests are available on GitHub. This survey is limited to 20 wings.</p>}
      <details><summary>Cell index</summary><ul className="entries">{data.cells.map(cell =>
        <li key={cell.number}><button className="secondary" type="button" onClick={() => select(cell.number)}>#{cell.number} {cell.title}</button></li>)}</ul></details>
    </>}
    {selected && <article id={evidenceId} className="dungeon-evidence" aria-label="Cell evidence">
      <h2>#{selected.number} {selected.title}</h2>
      <p>{selected.author ?? 'Unknown author'} · <code>{selected.head}</code> → <code>{selected.base}</code></p>
      <p>Last activity <time dateTime={selected.updatedAt}>{Number.isFinite(Date.parse(selected.updatedAt)) ? new Date(selected.updatedAt).toLocaleDateString() : 'unknown'}</time> · 30-day inactivity threshold</p>
      {session.source !== 'demo' && (!evidence ? <p role="status">Reading reviews and checks…</p> :
        evidence.error ? <p role="alert">{evidence.error}</p> : evidence.data && <>
          <p>Merge status: {evidence.data.conflict === null ? 'Unknown' : evidence.data.conflict ? 'Conflict reported by GitHub' : 'No conflict reported by GitHub'}</p>
          <details><summary>Reviews · {evidence.data.reviews?.length ?? 'Unavailable'}</summary>
            {evidence.data.reviews?.map((review, index) => <p key={index}>{review.author ?? 'Unknown reviewer'} · {review.state}</p>)}
          </details>
          <details><summary>Check runs · {evidence.data.checks?.length ?? 'Unavailable'}</summary>
            {evidence.data.checks?.map((check, index) => <p key={index}>{check.name} · {check.conclusion ?? check.status}</p>)}
          </details>
          {evidence.data.partial && <p>Some review or check records are outside the evidence limit.</p>}
        </>)}
      {selected.url && <a href={selected.url} target="_blank" rel="noreferrer">View pull request on GitHub</a>}
    </article>}
  </section>;
}


'use client';

import { EstateProp } from './estate-prop';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { RepoSession } from '@/lib/repository';
import type { RitualSource } from '@/lib/branches';
import type { MergeResult } from '@/lib/merge-simulation';

export type RitualResult = MergeResult & { target: string; source: string; targetBranch: string; sourceBranch: string };

export function MergeRitual({ session, source, report }: {
  session: RepoSession; source?: RitualSource; report: (result: RitualResult | undefined) => void;
}) {
  const active = useRef<AbortController>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<RitualResult>();

  useEffect(() => () => active.current?.abort(), []);

  async function run() {
    if (!source || !source.sha || busy) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError('');
    setResult(undefined);
    report(undefined);
    try {
      const response = await fetch('/api/repository/merge', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ url: session.repository.html_url, mode: session.source, source: source.name, expected: source.sha })
      });
      const value = await response.json();
      if (!response.ok) throw new Error(value.error ?? 'Merge simulation failed.');
      setResult(value);
      report(value);
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : 'Merge simulation failed.');
    } finally {
      if (active.current === controller) {
        active.current = null;
        setBusy(false);
      }
    }
  }

  return <section className="dungeon ritual" aria-label="Merge ritual">
    <h2>Merge ritual</h2>
    <p>Simulation · Isolated Git</p>
    <EstateProp kind="altar" />
    <dl className="ritual-stands">
      <div><dt>Source branch</dt><dd><code>{source?.name ?? 'Select in Branch Graveyard'}</code></dd></div>
      <div><dt>Target branch</dt><dd><code>{session.repository.default_branch}</code></dd></div>
    </dl>
    <div className="dungeon-controls">
      <Link className="secondary" href="/mansion/graveyard">Choose source branch</Link>
      <button className="secondary" disabled={!source?.sha || busy || session.source === 'demo'} onClick={() => void run()}>Run simulation</button>
      {busy && <button className="secondary" onClick={() => { active.current?.abort(); setError('Simulation cancelled.'); }}>Cancel simulation</button>}
    </div>
    {session.source === 'demo' && <p>Choose a GitHub repository to run an isolated simulation.</p>}
    {busy && <p role="status">Simulating source into target…</p>}
    {error && <p role="status">{error}</p>}
    {result && <article className="dungeon-evidence" role="status">
      <h3>{result.status === 'clean' ? 'Clean merge predicted' : 'Git reproduced merge conflicts'}</h3>
      <p><code>{result.source}</code> → <code>{result.target}</code></p>
      {!!result.files.length && <ul>{result.files.map(file => <li key={file}><code>{file}</code></li>)}</ul>}
    </article>}
  </section>;
}


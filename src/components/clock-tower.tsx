'use client';

import { EstateProp } from './estate-prop';
import { useEffect, useRef, useState } from 'react';
import type { RepoSession } from '@/lib/repository';

type History = { past: string; present: string; incomplete?: boolean; additions?: string[]; removals?: string[];
  additionCount?: number; removalCount?: number };

export function ClockTower({ session }: { session: RepoSession }) {
  const [index, step] = useState(0);
  const [input, edit] = useState('');
  const [sha, choose] = useState('');
  const [result, setResult] = useState<{ sha: string; history?: History; error?: string }>();
  const field = useRef<HTMLInputElement>(null);
  const records = session.records.commits;
  const commits = 'entries' in records ? records.entries : [];
  const demo = session.source === 'demo';
  useEffect(() => {
    if (!sha || demo) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ url: session.repository.html_url, source: session.source, sha });
    fetch('/api/repository/history?' + params, { signal: controller.signal }).then(async response => {
      const history = await response.json();
      if (!response.ok) throw new Error(history.error ?? 'The historical tree is unavailable.');
      if (!controller.signal.aborted) setResult({ sha, history });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ sha, error: error.message });
    });
    return () => controller.abort();
  }, [session, demo, sha]);
  const current = result?.sha === sha ? result : undefined;

  function advance() {
    if (!commits[index]) return;
    edit(commits[index].key);
    step((index + 1) % commits.length);
  }

  return <section className="dungeon" aria-label="Repository history clock">
    <p>{demo ? 'Fictional demo' : sha ? 'Historical investigation' : 'Live GitHub'} · Repository clock</p>
    <form onSubmit={event => { event.preventDefault(); choose(input.trim()); }}>
      <EstateProp kind="clock" step={index} onSelect={advance} />
      <label className="library-filter">Commit snapshot
        <input ref={field} value={input} pattern="[a-fA-F0-9]{40}" onChange={event => edit(event.target.value)} placeholder="Full Git commit SHA" />
      </label>
      <div className="dungeon-controls">
        <button type="button" className="secondary" disabled={!commits[index]} onClick={advance}>Step through loaded commits</button>
        <button type="submit" className="secondary" disabled={demo || !input.trim()}>Compare with present</button>
        {sha && <button type="button" className="secondary" onClick={() => { choose(''); field.current?.focus(); }}>Return to present</button>}
      </div>
    </form>
    {demo && <p>Live file-tree comparisons are available after selecting a GitHub repository.</p>}
    {sha && !current && <p role="status">Comparing file trees…</p>}
    {current?.error && <p role="alert">{current.error}</p>}
    {current?.history && <article className="dungeon-evidence">
      <p><code>{current.history.past}</code> → <code>{current.history.present}</code></p>
      {current.history.incomplete ? <p>At least one GitHub tree was truncated. File additions and removals are unknown.</p> : <>
        <details><summary>{current.history.additionCount} paths added since snapshot</summary>
          <ul>{current.history.additions?.map(path => <li key={path}><code>{path}</code></li>)}</ul>
        </details>
        <details><summary>{current.history.removalCount} paths removed since snapshot</summary>
          <ul>{current.history.removals?.map(path => <li key={path}><code>{path}</code></li>)}</ul>
        </details>
        {((current.history.additionCount ?? 0) > 60 || (current.history.removalCount ?? 0) > 60) && <p>Showing up to 60 paths per group.</p>}
      </>}
      <p>Historical branches, alerts and pull requests are unknown.</p>
    </article>}
  </section>;
}


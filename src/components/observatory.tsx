'use client';

import { EstateProp } from './estate-prop';
import { useEffect, useState } from 'react';
import { reverseReach, type ModuleGraph } from '@/lib/module-graph';
import type { RepoSession } from '@/lib/repository';

const fixture: ModuleGraph = { partial: false, nodes: [
  { path: 'src/estate.ts', imports: ['src/keys.ts'], unresolved: 0 },
  { path: 'src/keys.ts', imports: [], unresolved: 0 }
] };

export function Observatory({ session }: { session: RepoSession }) {
  const [attempt, scan] = useState(0);
  const [result, setResult] = useState<{ attempt: number; graph?: ModuleGraph & { sha?: string; unavailable?: number }; error?: string }>();
  const [selected, choose] = useState('');
  const [isolated, isolate] = useState(false);
  const demo = session.source === 'demo';
  useEffect(() => {
    if (!attempt || demo) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ url: session.repository.html_url, source: session.source });
    fetch('/api/repository/observatory?' + params, { signal: controller.signal }).then(async response => {
      const graph = await response.json();
      if (!response.ok) throw new Error(graph.error ?? 'The module scan failed.');
      if (!controller.signal.aborted) setResult({ attempt, graph });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ attempt, error: error.message });
    });
    return () => controller.abort();
  }, [attempt, session, demo]);

  const current = result?.attempt === attempt ? result : undefined;
  const graph = demo ? fixture : current?.graph;
  const node = graph?.nodes.find(item => item.path === selected);
  const reach = node && graph ? reverseReach(graph.nodes, node.path) : [];
  const visible = graph?.nodes.filter(item => !isolated || !node ||
    item.path === node.path || node.imports.includes(item.path) || reach.includes(item.path));
  return <section className="dungeon" aria-label="Module observatory">
    <div className="dungeon-controls">
      <p>{demo ? 'Fictional demo' : 'Live GitHub'} · Module orrery</p>
      {!demo && <button className="secondary" disabled={attempt > 0 && !current} onClick={() => {
        choose(''); isolate(false); scan(attempt + 1);
      }}>Scan modules</button>}
      <button className="secondary" disabled={!node} aria-pressed={isolated} onClick={() => isolate(!isolated)}>Isolate selection</button>
      <button className="secondary" disabled={!node} onClick={() => { choose(''); isolate(false); }}>Recenter</button>
    </div>
    <p>Sampled static relative imports in JavaScript and TypeScript. Dependency reach is an estimate within the sample.</p>
    {attempt > 0 && !current && <p role="status">Reading module sources…</p>}
    {current?.error && <p role="alert">{current.error}</p>}
    {graph?.partial && <p>Partial coverage. Some module sources are unavailable or outside the analysis limit.</p>}
    {graph?.nodes.length === 0 && <p>No supported module sources could be analyzed.</p>}
    {!!visible?.length && <EstateProp kind="orrery" paths={visible.map(item => item.path)} links={visible.flatMap(item => item.imports.map(to => [item.path, to] as [string, string]))} selected={selected} onSelect={choose} />}
    {!!visible?.length && <div className="orrery">{visible.map(item => <button className="orrery-body" key={item.path}
      aria-pressed={item.path === selected} onClick={() => choose(item.path)}>{item.path}</button>)}</div>}
    {node && <article className="dungeon-evidence">
      <h2><code>{node.path}</code></h2>
      <p>{node.imports.length} resolved imports · {node.unresolved} unresolved or out of scope</p>
      <p>Simulated change reach · {reach.length} dependent modules in the sample</p>
      <ul>{reach.map(path => <li key={path}><button onClick={() => choose(path)}>{path}</button></li>)}</ul>
      {current?.graph?.sha && <a href={session.repository.html_url + '/blob/' + current.graph.sha + '/' + node.path.split('/').map(encodeURIComponent).join('/')}
        target="_blank" rel="noreferrer">View module at scanned commit</a>}
    </article>}
  </section>;
}


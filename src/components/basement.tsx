'use client';

import { useEffect, useId, useState } from 'react';
import dynamic from 'next/dynamic';
import type { RepoSession } from '@/lib/repository';

const ArtifactWorld = dynamic(() => import('./artifact-world').then(item => item.ArtifactWorld), { ssr: false });
type Artifact = { name: string; version: string; advisories: { id: string }[] | null; advisoriesPartial?: boolean };
type Result = { artifacts?: Artifact[]; partial?: boolean; message?: string; error?: string };
const fixture: Result = { artifacts: [{ name: 'estate-ledger', version: '1.0.0', advisories: null }] };

export function Basement({ session }: { session: RepoSession }) {
  const evidenceId = useId();
  const [attempt, scan] = useState(0);
  const [result, setResult] = useState<{ attempt: number; value: Result }>();
  const [selected, choose] = useState<number>();
  useEffect(() => {
    if (!attempt || session.source === 'demo') return;
    const controller = new AbortController();
    const params = new URLSearchParams({ source: session.source, url: session.repository.html_url });
    fetch('/api/repository/basement?' + params, { signal: controller.signal }).then(async response => {
      const data: Result = await response.json();
      if (response.ok) return data;
      throw new Error(data.error ?? 'The dependency scan failed.');
    }).then(value => {
      if (!controller.signal.aborted) setResult({ attempt, value });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ attempt, value: { error: error.message } });
    });
    return () => controller.abort();
  }, [session, attempt]);

  const demo = session.source === 'demo';
  const data = demo ? fixture : result?.attempt === attempt ? result.value : undefined;
  const loading = attempt > 0 && !data;
  const artifact = selected === undefined ? undefined : data?.artifacts?.[selected];
  return <section className="dungeon" aria-label="Dependency basement">
    <div className="dungeon-controls">
      <p>{demo ? 'Fictional demo' : 'Live GitHub · npm lockfile and OSV'}</p>
      {!demo && <button className="secondary" type="button" disabled={loading} onClick={() => { choose(undefined); scan(attempt + 1); }}>Scan lockboxes</button>}
    </div>
    {!attempt && !demo && <p>Scan exact versions from the default branch’s root npm lockfile. Package names and versions are checked against OSV.</p>}
    {loading && <p role="status">Reading lockfile and advisory records…</p>}
    {data?.error && <p role="alert">{data.error}</p>}
    {data?.message && <p role="status">{data.message}</p>}
    {data?.partial && <p>Partial coverage. Some dependencies are outside the scan limit or use unsupported references.</p>}
    {data?.artifacts?.length === 0 && <p>No supported exact package versions were found.</p>}
    {!!data?.artifacts?.length && <>
      <div className="dungeon-corridor" aria-label="Package shelves">
        {data.artifacts.map((item, index) => <button key={item.name + '@' + item.version}
          type="button" className="dungeon-cell artifact-cell" aria-expanded={index === selected}
          aria-controls={artifact ? evidenceId : undefined} onClick={() => choose(index === selected ? undefined : index)}>
          {(index === selected || (selected === undefined && index === 0)) &&
            <ArtifactWorld open={index === selected} affected={!!item.advisories?.length} />}
          <span className="dungeon-plaque">{item.name}<small>{item.version} · {item.advisories === null ? 'Unknown' : item.advisories.length ? 'Advisory found' : 'No OSV match'}{item.advisoriesPartial && item.advisories?.length ? ' · Partial results' : ''}</small></span>
        </button>)}
      </div>
      <details><summary>Package index</summary><ul className="entries">{data.artifacts.map((item, index) =>
        <li key={item.name + '@' + item.version}><button type="button" onClick={() => choose(index)}>{item.name}@{item.version}</button></li>)}</ul></details>
    </>}
    {artifact && <article id={evidenceId} className="dungeon-evidence" aria-label="Dependency evidence">
      <h2>{artifact.name} <code>{artifact.version}</code></h2>
      {artifact.advisoriesPartial && <p>OSV results are incomplete for this version. Scan again to retry.</p>}
      {artifact.advisories === null ? <p>Advisory status unknown.</p> : artifact.advisories.length === 0 ?
        <p>OSV returned no advisory match for this exact version.</p> : <ul className="entries">{artifact.advisories.map(item =>
          <li key={item.id}><a href={'https://osv.dev/vulnerability/' + encodeURIComponent(item.id)} target="_blank" rel="noreferrer">{item.id} · OSV advisory and fix information</a></li>)}</ul>}
    </article>}
  </section>;
}


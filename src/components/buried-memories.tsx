'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, LoaderCircle } from 'lucide-react';
import { maxMemoryCommits, type Memory, type MemoryScan } from '@/lib/memories';
import { demoMemories } from '@/lib/demo-memories';
import type { RepoSession } from '@/lib/repository';

function formatDate(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return 'Unknown';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export function BuriedMemories({ session, initialMemory, liveScan, onScan }: {
  session: RepoSession; initialMemory: Memory | null; liveScan: MemoryScan | null; onScan: (scan: MemoryScan) => void;
}) {
  const scan = session.source === 'demo' ? demoMemories : liveScan;
  const [memory, setMemory] = useState<Memory | null>(initialMemory);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(6);
  const request = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const origin = useRef<string | null>(initialMemory?.id ?? null);
  const stones = useRef<HTMLUListElement>(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (memory) heading.current?.focus();
    else if (origin.current) {
      const previous = Array.from(stones.current?.querySelectorAll<HTMLButtonElement>('button[data-memory-id]') ?? [])
        .find(button => button.dataset.memoryId === origin.current);
      previous?.focus();
      origin.current = null;
    }
  }, [memory]);

  async function scanRecentCommits() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError('');
    try {
      const params = new URLSearchParams({ url: session.repository.html_url, source: session.source });
      const response = await fetch('/api/repository/memories?' + params, { signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Commit history is unavailable.');
      if (!controller.signal.aborted) {
        onScan(data as MemoryScan);
        setVisible(6);
      }
    } catch (problem) {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : 'The scan could not finish.');
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  const sourceLabel = session.source === 'demo' ? 'Fictional demo' : 'Live GitHub';
  const identity = sourceLabel + ' · ' + session.repository.full_name;
  if (memory) {
    return <div className="memory-evidence">
      <h2 id="dialog-title" ref={heading} tabIndex={-1}>Spectral memory</h2>
      <p className="record-source">{identity}</p>
      <p className="branch-title"><code>{memory.path}</code></p>
      <dl className="health-evidence">
        <div><dt>Change</dt><dd>File removed</dd></div>
        <div><dt>Commit SHA</dt><dd><code>{memory.sha}</code></dd></div>
        <div><dt>Author</dt><dd>{memory.author || 'Unknown'}</dd></div>
        <div><dt>Authored</dt><dd>{memory.authoredAt && Number.isFinite(Date.parse(memory.authoredAt))
          ? <time dateTime={memory.authoredAt}>{formatDate(memory.authoredAt)}</time> : 'Unknown'}</dd></div>
        <div><dt>Commit subject</dt><dd>{memory.subject || 'Unknown'}</dd></div>
      </dl>
      <p>Feature purpose and removal reason are unknown unless documented in the source history.</p>
      <div className="dialog-actions">
        <button className="secondary" onClick={() => setMemory(null)}>
          <ArrowLeft size={17} aria-hidden="true" /> Back to tombstones
        </button>
        {memory.diffUrl && <a href={memory.diffUrl} target="_blank" rel="noreferrer">View commit diff on GitHub</a>}
        {memory.sourceUrl && <a href={memory.sourceUrl} target="_blank" rel="noreferrer">View file in parent commit</a>}
      </div>
    </div>;
  }

  return <>
    <h2 id="dialog-title">Buried memories</h2>
    <p className="record-source">{identity}</p>
    <p>Coffins in the grounds reveal removals from up to {maxMemoryCommits} recent default-branch commits. You can also use the index below.</p>
    {session.source !== 'demo' && <button className="secondary" disabled={busy} onClick={() => void scanRecentCommits()}>
      {busy ? <LoaderCircle className="spin" size={17} aria-hidden="true" /> : <BookOpen size={17} aria-hidden="true" />}
      {busy ? 'Scanning commit history…' : error ? 'Retry scan' : scan ? 'Scan again' : 'Scan recent commits'}
    </button>}
    {busy && <p role="status">Reading changed-file records from GitHub…</p>}
    {error && <p role="alert" className="notice">Coverage is unknown. {error}</p>}
    {scan && <>
      <p className="survey-coverage">{scan.examined} of {scan.requested} selected commit file lists examined on <code>{scan.branch}</code>
        {scan.hasOlderCommits ? ' · older commits outside the scan' : ''}</p>
      {scan.warning && <p className="notice" role="status">{scan.warning}</p>}
      {(scan.examined < scan.requested || scan.partialDetails > 0) && <p className="notice">
        File coverage is incomplete{scan.partialDetails ? ' · ' + scan.partialDetails + ' commit file lists were capped' : ''}.
      </p>}
      {scan.memories.length === 0 && <p>{scan.examined === 0 && scan.requested > 0
        ? 'File changes are unknown for the selected commits.'
        : 'No file removals were found in the examined commit records.'}</p>}
      {scan.memories.length > 0 && <ul ref={stones} className="tombstones" aria-label="Removed-file tombstones">
        {scan.memories.slice(0, visible).map(item => <li key={item.id}>
          <button className="secondary memory-index-item" aria-label={'Inspect removed file ' + item.path + ' in ' + item.sha}
            data-memory-id={item.id} onClick={() => { origin.current = item.id; setMemory(item); }}>
            <code>{item.path}</code><small>{item.sha.slice(0, 8)}</small>
          </button>
        </li>)}
      </ul>}
      {visible < scan.memories.length && <button className="secondary" onClick={() => setVisible(count => count + 6)}>Show more tombstones</button>}
      {scan.limited && <p className="notice">More removals were observed. This view shows the first {scan.memories.length} records.</p>}
    </>}
  </>;
}

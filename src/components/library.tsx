'use client';

import { EstateProp } from './estate-prop';
import { useState } from 'react';
import type { RepoSession } from '@/lib/repository';

export function Library({ session, busy, inspect, load }: {
  session: RepoSession; busy: boolean; inspect: (sha: string) => void; load: (page: number) => void;
}) {
  const [filter, setFilter] = useState('');
  const [shelf, setShelf] = useState(0);
  const [demoVolume, setDemoVolume] = useState<string>();
  const collection = session.records.commits;
  const filterText = filter.trim().toLowerCase();
  const books = 'entries' in collection ? collection.entries.filter(entry =>
    [entry.key, entry.title, entry.detail].some(field => field?.toLowerCase().includes(filterText))) : [];
  const groupSize = 8;
  const visible = books.slice(shelf * groupSize, (shelf + 1) * groupSize);
  const demo = session.source === 'demo';
  const demoBook = visible.find(entry => entry.key === demoVolume);
  return <section className="dungeon" aria-label="Commit library">
    <div className="dungeon-controls">
      <p>{demo ? 'Fictional demo' : 'Live GitHub'} · Shelf {shelf + 1}</p>
      <button className="secondary" disabled={!shelf} onClick={() => setShelf(shelf - 1)}>Previous shelf</button>
      <button className="secondary" disabled={(shelf + 1) * groupSize >= books.length} onClick={() => setShelf(shelf + 1)}>Next shelf</button>
      {'nextPage' in collection && collection.nextPage &&
        <button className="secondary" disabled={busy} onClick={() => load(collection.nextPage!)}>Load more volumes</button>}
    </div>
    <label className="library-filter">Search loaded commits
      <input value={filter} onChange={event => { setFilter(event.target.value); setShelf(0); }}
        placeholder="Commit SHA, author, or message" />
    </label>
    {'error' in collection && <p role="alert">{collection.error}</p>}
    {!visible.length && !('error' in collection) && <p role="status">{filterText ? 'No matching volumes on the loaded shelves.' : 'No commit volumes are available.'}</p>}
    {!!visible.length && <EstateProp kind="book" paths={visible.map(item => item.key)} onSelect={sha => { if (!busy) demo ? setDemoVolume(sha) : inspect(sha); }} />}
    {!!visible.length && <div className="library-shelf">
      {visible.map(book => <button key={book.key} className="library-volume" disabled={busy}
        onClick={() => demo ? setDemoVolume(book.key) : inspect(book.key)}>
        <span>{book.title}</span><small>{book.detail}</small><code>{book.key.slice(0, 8)}</code>
      </button>)}
    </div>}
    {demoBook && <article className="dungeon-evidence"><h2>{demoBook.title}</h2><p>{demoBook.detail}</p>
      <p><code>{demoBook.key}</code></p><p>This fictional volume has no live diff.</p>
      <button className="secondary" onClick={() => setDemoVolume(undefined)}>Close volume</button>
    </article>}
  </section>;
}


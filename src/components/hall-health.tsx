'use client';

import { Clock3, Frame, Heart } from 'lucide-react';
import type { RepoEntity, RepoSession } from '@/lib/repository';
import { indexLabel, type RepositoryHealth } from '@/lib/health';

export function syncLabel(session: RepoSession) {
  if (session.source === 'demo') return 'Demo snapshot';
  if (!session.syncedAt) return 'Unknown';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(session.syncedAt));
}

function Portrait({ contributor }: { contributor: RepoEntity }) {
  return <span className="portrait-medallion" aria-hidden="true">
    {contributor.title.slice(0, 2).toUpperCase()}
    {contributor.avatarUrl && <img src={contributor.avatarUrl} alt="" width={32} height={32} loading="lazy"
      onError={event => { event.currentTarget.hidden = true; }} />}
  </span>;
}

export function HallObjects({ session, health, busy, openHealth, openClock, openPortrait }: {
  session: RepoSession; health: RepositoryHealth; busy: boolean;
  openHealth: () => void; openClock: () => void; openPortrait: (contributor?: RepoEntity) => void;
}) {
  const contributors = session.records.contributors;
  const portraits = 'entries' in contributors ? contributors.entries.slice(0, 3) : [];
  return <div className="hall-objects" aria-label="Hall objects">
    <button className="secondary hall-object heart-object" disabled={busy} onClick={openHealth}>
      <Heart size={24} aria-hidden="true" />
      <span>Issue index<strong>{indexLabel(health)}</strong></span>
    </button>
    <button className="secondary hall-object" disabled={busy} onClick={openClock}>
      <Clock3 size={24} aria-hidden="true" />
      <span>Repository clock<strong>{syncLabel(session)}</strong></span>
    </button>
    <div className="portrait-gallery">
      <button className="secondary gallery-label" disabled={busy} onClick={() => openPortrait()}>
        <Frame size={18} aria-hidden="true" /> Contributor portraits
      </button>
      {portraits.map(contributor => <button className="portrait-button" type="button" key={contributor.key}
        disabled={busy} aria-label={'View contributor ' + contributor.title} title={contributor.title} onClick={() => openPortrait(contributor)}>
        <Portrait contributor={contributor} />
      </button>)}
    </div>
  </div>;
}

export function HealthEvidence({ health, session }: { health: RepositoryHealth; session: RepoSession }) {
  function format(signal: RepositoryHealth['branches']) {
    if (signal.count === null) return 'Unknown';
    return signal.status === 'partial' ? signal.count + ' loaded · total unknown' : String(signal.count);
  }
  return <>
    <h2 id="dialog-title">Provisional issue index</h2>
    <p className="record-source">{session.source === 'demo' ? 'Fictional demo' : 'Live GitHub snapshot'} · {session.repository.full_name}</p>
    <p className="health-index">{indexLabel(health)}</p>
    <dl className="health-evidence">
      <div><dt>Non-default branches</dt><dd>{format(health.branches)}</dd></div>
      <div><dt>Open pull requests</dt><dd>{format(health.pulls)}</dd></div>
      <div><dt>Count coverage</dt><dd>{health.available} of 2 available · {health.complete} of 2 complete</dd></div>
      <div><dt>Branch inactivity and PR staleness</dt><dd>Unknown</dd></div>
      <div><dt>Dependency alerts and merge conflicts</dt><dd>Unknown</dd></div>
    </dl>
    <p>One point per observed non-default branch and two per observed open pull request, capped at 100. With incomplete coverage, a displayed lower bound reflects only the observed workload. Code quality and security require separate evidence.</p>
  </>;
}

export function ContributorPortrait({ contributor }: { contributor: RepoEntity }) {
  return <>
    <h2 id="dialog-title">Contributor portrait</h2>
    <p className="contributor-name"><Portrait contributor={contributor} /> {contributor.title}</p>
    {contributor.detail && <p>{contributor.detail}</p>}
    {contributor.url && <a href={contributor.url} target="_blank" rel="noreferrer">View profile on GitHub</a>}
  </>;
}

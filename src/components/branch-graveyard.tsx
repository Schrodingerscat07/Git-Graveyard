'use client';

import { useEffect, useState } from 'react';
import { appendBranchSurvey, branchAge, branchStatus, defaultInactivityDays, type BranchActivity, type BranchComparison, type BranchStatus, type BranchSurvey, type RitualSource } from '@/lib/branches';
import { demoBranchComparison, demoBranchSurvey } from '@/lib/demo-branches';
import type { RepoSession } from '@/lib/repository';
import { type GhostEntity, maxVisibleSpecters, hallAmbientCount } from '@/lib/ghosts';
import { HallSpecters } from './spectral-creature';

function context(session: RepoSession) {
  return session.source === 'demo' ? 'Fictional demo' : 'Live GitHub';
}

async function readBranches<T>(url: string, source: RepoSession['source'], params: Record<string, string>, signal: AbortSignal): Promise<T> {
  const query = new URLSearchParams({ url, source, ...params });
  const response = await fetch('/api/repository/branches?' + query, { signal });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? 'GitHub branch evidence is unavailable.');
  return data as T;
}

const groups: { status: BranchStatus; label: string; empty: string }[] = [
  { status: 'stale', label: 'Possibly stale', empty: 'No possibly stale branches found in the loaded pages.' },
  { status: 'recent', label: 'Recent activity', empty: 'No recently active branches on the loaded pages.' },
  { status: 'unknown', label: 'Unknown activity', empty: 'All loaded non-default branch dates are available.' },
  { status: 'default', label: 'Default branch', empty: 'The default branch is outside the loaded pages or unavailable.' }
];

export type BranchSelection = { branch: BranchActivity; survey: BranchSurvey; days: number };

export function BranchGraveyard({ session, ritual, onSelect, activeBranch }: {
  session: RepoSession; ritual?: RitualSource; onSelect: (selection: BranchSelection) => void; activeBranch?: string;
}) {
  const [survey, setSurvey] = useState<BranchSurvey | null>(null);
  const [days, setDays] = useState(defaultInactivityDays);
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(session.source !== 'demo');
  const [error, setError] = useState('');
  const { source, repository } = session;

  useEffect(() => {
    if (source === 'demo') return;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    readBranches<BranchSurvey>(repository.html_url, source, { page: String(page) }, controller.signal).then(next => {
      if (controller.signal.aborted) return;
      setSurvey(previous => {
        if (page === 1 || !previous) return next;
        return appendBranchSurvey(previous, next);
      });
    }).catch(problem => {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : 'Branch activity is unavailable.');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [source, repository.html_url, page, retry]);

  const current = source === 'demo' ? demoBranchSurvey : survey;
  const results = groups.map(group => ({
    ...group, branches: current?.branches.filter(branch =>
      branchStatus(branch, current.defaultBranch, current.asOf, days) === group.status) ?? []
  }));
  const stale = results[0].branches;
  function ghostId(name: string) {
    return [source, repository.id, 'branches', name].join(':');
  }
  const ghosts: GhostEntity[] = stale.slice(0, maxVisibleSpecters - hallAmbientCount).map(branch => ({
    id: ghostId(branch.name), section: 'branches', entry: { key: branch.name, title: branch.name }
  }));
  function select(branch: BranchActivity) {
    if (current) onSelect({ branch, survey: current, days });
  }

  return <>
    <HallSpecters entities={ghosts} ambient={false} selected={activeBranch ? ghostId(activeBranch) : undefined} disabled={false}
      onInspect={entity => {
        const branch = stale.find(item => item.name === entity.entry.key);
        if (branch) select(branch);
      }} />
    <section className="gate-panel graveyard-ledger" aria-label="Branch survey">
      <div className="survey-toolbar">
        <div><strong>Branch survey</strong><p>{context(session)} · {repository.full_name}</p></div>
        <label>Inactivity threshold <select value={days} onChange={event => setDays(Number(event.target.value))}>
          {[30, 60, 90, 180].map(value => <option key={value} value={value}>{value} days</option>)}
        </select></label>
      </div>
      {ritual && <p role="status" className="graveyard-source">Ritual source selected · <code>{ritual.name}</code></p>}
      {error && <p className="notice" role="alert">Branch coverage is unknown for this page. {error}</p>}
      {loading && <p role="status">Reading branch activity…</p>}
      {current && <>
        {current.activityWarning && !error && <p className="notice" role="status">Some branch dates are unknown. {current.activityWarning}</p>}
        <p className="survey-coverage">{current.branches.length} branches loaded{current.nextPage || current.truncated ? ' · partial coverage' : ' · all pages loaded'}</p>
        {current.branches.length === 0 ? <p>No branches were returned by GitHub.</p> : <div className="branch-groups">
          {results.map(group => <details key={group.status} open={group.status === 'stale' && group.branches.length > 0}>
            <summary>{group.label} <small>{group.branches.length}</small></summary>
            {group.branches.length ? <ul className="entries">
              {group.branches.map(branch => <li key={branch.name}>
                <button type="button" onClick={() => select(branch)}><code>{branch.name}</code></button>
                <small>{branchAge(branch.committedAt, current.asOf) === null ? 'Date unknown' : branchAge(branch.committedAt, current.asOf) + ' days since tip'}</small>
              </li>)}
            </ul> : <p>{group.empty}</p>}
          </details>)}
        </div>}
      </>}
      {error && <button className="secondary" onClick={() => setRetry(value => value + 1)}>Retry branch survey</button>}
      {!error && current?.nextPage && <button className="secondary" disabled={loading} onClick={() => setPage(current.nextPage!)}>Load more branches</button>}
      {current?.truncated && <p className="notice">The branch survey reached its page limit. More branches may exist.</p>}
    </section>
  </>;
}

export function BranchEvidence({ session, selection, ritual, onRitual }: {
  session: RepoSession; selection: BranchSelection; ritual?: RitualSource; onRitual: (choice: RitualSource) => void;
}) {
  const { branch, survey, days } = selection;
  const [comparison, setComparison] = useState<BranchComparison | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { source, repository } = session;
  useEffect(() => {
    if (!attempt || source === 'demo') return;
    const controller = new AbortController();
    readBranches<BranchComparison>(repository.html_url, source, { compare: branch.name }, controller.signal).then(result => {
      if (!controller.signal.aborted) setComparison(result);
    }).catch(problem => {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : 'Comparison unavailable.');
    }).finally(() => {
      if (!controller.signal.aborted) setPending(false);
    });
    return () => controller.abort();
  }, [attempt, branch.name, source, repository.html_url]);

  function compare() {
    if (source === 'demo') {
      setComparison(demoBranchComparison);
      return;
    }
    setError('');
    setPending(true);
    setAttempt(value => value + 1);
  }

  const age = branchAge(branch.committedAt, survey.asOf);
  const status = branchStatus(branch, survey.defaultBranch, survey.asOf, days);
  const canCompare = status !== 'default' && Boolean(survey.defaultBranch);
  return <>
    <h2 id="dialog-title">Branch evidence</h2>
    <p className="record-source">{context(session)} · {repository.full_name}</p>
    <p className="branch-title"><code>{branch.name}</code></p>
    <dl className="health-evidence">
      <div><dt>Classification</dt><dd>{groups.find(group => group.status === status)?.label}</dd></div>
      <div><dt>Tip commit date</dt><dd>{age === null || !branch.committedAt ? 'Unknown' : <time dateTime={branch.committedAt}>{new Date(branch.committedAt).toISOString().slice(0, 10)} UTC · {age} days before survey</time>}</dd></div>
      {branch.headSha && <div><dt>Surveyed tip</dt><dd><code>{branch.headSha}</code></dd></div>}
      <div><dt>Inactivity threshold</dt><dd>{days} days</dd></div>
    </dl>
    {status === 'stale' && <p>The branch tip meets the age threshold. Ownership and future intent are unknown.</p>}
    <div className="dialog-actions">
      {canCompare && !comparison && <button className="secondary" disabled={pending} onClick={compare}>{error ? 'Retry comparison' : 'Compare with default branch'}</button>}
      {canCompare && <button className="secondary" aria-pressed={ritual?.name === branch.name} onClick={() =>
        onRitual({ repositoryId: repository.id, mode: source, name: branch.name, sha: comparison?.headSha ?? branch.headSha })}>
        {ritual?.name === branch.name ? 'Ritual source selected' : 'Select as ritual source'}
      </button>}
      {source !== 'demo' && <a href={repository.html_url + '/tree/' + encodeURIComponent(branch.name)} target="_blank" rel="noreferrer">Open branch on GitHub</a>}
    </div>
    {ritual?.name === branch.name && <p role="status">Source saved for the future merge ritual. No simulation has run.</p>}
    {pending && <p role="status">Comparing branch heads…</p>}
    {error && <p className="notice" role="alert">Ahead and behind counts are unknown. {error}</p>}
    {comparison && <section aria-label="Branch comparison">
      <h3>Comparison</h3>
      <p><code>{comparison.head}</code> against <code>{comparison.base}</code> · {comparison.ahead} ahead · {comparison.behind} behind</p>
      {comparison.headSha && comparison.headSha !== branch.headSha && <p>The comparison resolved a newer or different source tip than the survey.</p>}
      <ul className="entries">{comparison.commits.map(commit => <li key={commit.sha}>
        {commit.url ? <a href={commit.url} target="_blank" rel="noreferrer">{commit.title}</a> : <span>{commit.title}</span>}
        <small><code>{commit.sha.slice(0, 8)}</code></small>
      </li>)}</ul>
      {!comparison.commits.length && <p>No commits ahead of the default branch.</p>}
      {comparison.partial && <p>Showing the first {comparison.commits.length} commits returned by GitHub.</p>}
      {comparison.url && <a href={comparison.url} target="_blank" rel="noreferrer">Open comparison on GitHub</a>}
    </section>}
  </>;
}

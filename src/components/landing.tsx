'use client';

import { BookOpen, CircleHelp, DoorOpen, GitBranch, GitFork, KeyRound, Link2, LoaderCircle, Map, Settings, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { preload } from 'react-dom';
import { demo } from '@/lib/demo';
import { labels, parseRepository, sections, type CommitDetail, type Page, type RepoEntity, type Section, type Snapshot, type Source } from '@/lib/repository';
import { useRepository } from './repository-provider';
import { measureHealth } from '@/lib/health';
import { hallEchoes, type GhostEntity } from '@/lib/ghosts';
import { GhostEvidence, HallSpecters } from './spectral-creature';
import { BranchEvidence, BranchGraveyard, type BranchSelection } from './branch-graveyard';
import { BuriedMemories } from './buried-memories';
import { DoorwayEncounter, encounterImage } from './doorway-encounter';
import { GraveyardWorldEntry } from './graveyard-world-entry';
import { demoMemories } from '@/lib/demo-memories';
import type { Memory, MemoryScan } from '@/lib/memories';
import { ContributorPortrait, HallObjects, HealthEvidence, syncLabel } from './hall-health';
import { hallBackdrop, hallPath, findRoom, roomPath } from '@/lib/rooms';
import { Entrance, reducedMotionQuery } from './entrance';
import { MansionBackdrop, MansionDoors, MansionMap } from './mansion-scene';
import { useGateAmbience, usePreferences } from './preferences';
type Session = { connected: boolean; configured: boolean; installUrl?: string };
type AuthorizedItem = { id: number; title: string; url?: string; private?: boolean };
type AccountPage = { items: AuthorizedItem[]; nextPage: number | null };
const noMemories: Memory[] = [];
const noBranches: BranchSelection[] = [];
import { Dungeon } from './dungeon';
import { Basement } from './basement';
import { Library } from './library';
import { Chapel } from './chapel';
import { ClockTower } from './clock-tower';
import { Restoration } from './restoration';
import { EstateGuide } from './estate-guide';
import { EstateProp } from './estate-prop';
import { Observatory } from './observatory';
import { MansionExplorer } from './mansion-explorer-entry';
import { MergeRitual, type RitualResult } from './merge-ritual';

type View = 'guide' | 'record' | 'picker' | 'about' | 'settings' | 'map' | 'health' | 'clock' | 'portrait' | 'ghost' | 'branch' | 'memories';

async function read<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? 'The request could not be completed.');
  return data as T;
}

export function Landing() {
  const { selected, setSelected, ritualSource, setRitualSource } = useRepository();
  const [simulation, setSimulation] = useState<{ repositoryId: number; result: RitualResult }>();
  const [branchSelection, setBranchSelection] = useState<BranchSelection | null>(null);
  const [sceneMemory, setSceneMemory] = useState<Memory | null>(null);
  const [memoryScan, setMemoryScan] = useState<MemoryScan | null>(null);
  const [url, setUrl] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<View>('record');
  const [section, setSection] = useState<Section>('branches');
  const [commitDetail, setCommitDetail] = useState<CommitDetail | null>(null);
  const [portrait, setPortrait] = useState<RepoEntity | null>(null);
  const [ghost, setGhost] = useState<GhostEntity | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [exploring, setExploring] = useState(false);
  const [restoration, setRestoration] = useState<{ id: number; source: Source; resolved: string[] }>();
  const explorerButton = useRef<HTMLButtonElement>(null);
  function closeExplorer() { setExploring(false); requestAnimationFrame(() => explorerButton.current?.focus({ preventScroll: true })); }
  const pathname = usePathname();
  const router = useRouter();
  const room = pathname.startsWith('/mansion/') ? findRoom(pathname.split('/')[2]) : undefined;
  const [entrance, setEntrance] = useState(false);
  const location = room ? 'hall' : entrance ? 'intro' : 'gate';
  const { preferences, update } = usePreferences();
  useGateAmbience(!preferences.muted && !panelOpen && !room);
  const [session, setSession] = useState<Session | null>(null);
  const [accounts, setAccounts] = useState<AccountPage | null>(null);
  const [installation, setInstallation] = useState<AuthorizedItem | null>(null);
  const [dialogError, setDialogError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const hallHeading = useRef<HTMLHeadingElement>(null);
  const refocusGate = useRef(false);
  const arrive = useCallback(() => router.push(hallPath), [router]);

  useEffect(() => {
    dialog.current?.close();
    setEntrance(false);
    setExploring(false);
    if (room) hallHeading.current?.focus({ preventScroll: true });
    if (!room && refocusGate.current) {
      refocusGate.current = false;
      input.current?.focus();
    }
  }, [pathname, room]);

  function beginEntrance(repository: Snapshot) {
    preload(hallBackdrop, { as: 'image' });
    if (!preferences.reducedMotion) preload(encounterImage, { as: 'image' });
    dialog.current?.close();
    setPanelOpen(false);
    setMessage('');
    setCommitDetail(null);
    if (selected?.repository.id !== repository.repository.id || selected.source !== repository.source) {
      setRitualSource(undefined);
      setMemoryScan(null);
    }
    setSceneMemory(null);
    setSelected(repository);
    setSection('branches');
    if (preferences.reducedMotion || matchMedia(reducedMotionQuery).matches) arrive();
    else setEntrance(true);
  }

  function returnToGate() {
    dialog.current?.close();
    if (location === 'gate') input.current?.focus();
    else {
      refocusGate.current = true;
      router.push('/');
    }
  }

  function open(next: View) {
    setView(next);
    setCommitDetail(null);
    setPanelOpen(true);
    setDialogError('');
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  async function loadAccounts(account: AuthorizedItem | null, page = 1) {
    setBusy(true);
    setDialogError('');
    if (page === 1) setAccounts(null);
    setInstallation(account);
    try {
      const query = new URLSearchParams({ page: String(page) });
      if (account) query.set('installation', String(account.id));
      const result = await read<AccountPage>('/api/authorized?' + query);
      setAccounts(previous => page > 1 && previous ? { ...result, items: [...previous.items, ...result.items] } : result);
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : 'Could not load authorized repositories.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const location = new URL(window.location.href);
    const auth = location.searchParams.get('github');
    read<Session>('/api/auth/session', { signal: controller.signal }).then(result => {
      if (auth) {
        location.searchParams.delete('github');
        window.history.replaceState(null, '', location);
      }
      setSession(result);
      if (auth === 'connected' && result.connected) {
        open('picker');
        void loadAccounts(null);
      } else if (auth === 'unconfigured') {
        setMessage('GitHub connection requires a configured GitHub App. Public URLs and the demo are available.');
      } else if (auth === 'failed') {
        setMessage('GitHub authorization failed or was cancelled. Please try again.');
      }
    }).catch(() => {});
    return () => controller.abort();
  }, []);

  async function select(value: string, source: Exclude<Source, 'demo'>) {
    setMessage('');
    setDialogError('');
    if (!parseRepository(value)) {
      setMessage('Enter a GitHub repository URL, such as https://github.com/owner/repository.');
      input.current?.focus();
      return;
    }
    setBusy(true);
    try {
      const query = new URLSearchParams({ url: value, source });
      beginEntrance(await read<Snapshot>('/api/repository?' + query));
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Could not read the repository.';
      if (source === 'connected') setDialogError(detail);
      else setMessage(detail);
    } finally {
      setBusy(false);
    }
  }

  async function loadEntries(page: number, collection = section) {
    if (!selected || selected.source === 'demo') return;
    const snapshot = selected;
    setBusy(true);
    setDialogError('');
    try {
      const params = new URLSearchParams({ url: snapshot.repository.html_url, source: snapshot.source, section: collection, page: String(page) });
      const result = await read<Page>('/api/repository?' + params);
      setSelected(current => {
        if (current !== snapshot) return current;
        const previous = current.records[collection];
        const entries = page > 1 && 'entries' in previous ? [...previous.entries, ...result.entries] : result.entries;
        return { ...current, records: { ...current.records, [collection]: { ...result, entries } } };
      });
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : 'Could not load the collection.');
    } finally {
      setBusy(false);
    }
  }

  async function inspectCommit(sha: string) {
    if (!selected || selected.source === 'demo') return;
    setBusy(true);
    setDialogError('');
    try {
      const query = new URLSearchParams({ url: selected.repository.html_url, source: selected.source, commit: sha });
      setCommitDetail(await read<CommitDetail>('/api/repository?' + query));
      setSection('commits');
      setView('record');
      dialog.current?.scrollTo({ top: 0 });
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : 'Could not load commit details.');
    } finally {
      setBusy(false);
    }
  }

  function showSection(name: Section) {
    setSection(name);
    setDialogError('');
    if (selected && 'deferred' in selected.records[name]) void loadEntries(1, name);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void select(url, 'public');
  }

  function connect() {
    if (session?.connected) {
      open('picker');
      void loadAccounts(null);
    } else {
      window.location.assign('/api/auth/connect');
    }
  }

  async function disconnect() {
    setBusy(true);
    setDialogError('');
    try {
      await read('/api/auth/session', { method: 'DELETE' });
      setSession(previous => previous && { ...previous, connected: false });
      setSelected(previous => previous?.source === 'connected' ? null : previous);
      if (selected?.source === 'connected') setRitualSource(undefined);
      setAccounts(null);
      dialog.current?.close();
    } catch (error) {
      setDialogError(error instanceof Error ? error.message : 'Could not disconnect GitHub.');
    } finally {
      setBusy(false);
    }
  }

  function openPortrait(contributor?: RepoEntity) {
    if (contributor) {
      setPortrait(contributor);
      open('portrait');
    } else {
      setSection('contributors');
      open('record');
    }
  }

  function openGhost(entity: GhostEntity) {
    setGhost(entity);
    open('ghost');
  }

  function openMemory(memory?: Memory) {
    if (!selected) {
      returnToGate();
      return;
    }
    setSceneMemory(memory ?? null);
    open('memories');
  }

  const memories = selected?.source === 'demo' ? demoMemories.memories : memoryScan?.memories ?? noMemories;
  const record = selected?.records[section];
  const health = selected ? measureHealth(selected) : null;

  const dataMode = selected ? selected.source === 'demo' ? 'Demo' : 'Live' : 'No repository selected';

  if (exploring && room) return <MansionExplorer startRoom={room.id} noScares={preferences.noScares} reduced={preferences.reducedMotion}
    restored={!!selected && restoration?.id === selected.repository.id && restoration.source === selected.source && restoration.resolved.length > 0}
    onLeave={closeExplorer} onInspect={id => {
      if (id === room.id) closeExplorer();
      else { setExploring(false); router.push(roomPath(id)); }
    }} />;

  return <main className="landing" data-location={location} data-room={room?.id} data-reduced-motion={preferences.reducedMotion} data-reading={panelOpen}>
    <MansionBackdrop room={room} entrance={location === 'intro'} scareEnabled={!preferences.noScares}
      still={preferences.reducedMotion || panelOpen} health={health} />
    <div className="screen-frame" aria-hidden="true"><i/><i/><i/><i/></div>
    {location !== 'intro' && <header className="topbar">
      <div className="crest" aria-label="Current location and repository">
        <GitBranch size={16} aria-hidden="true" /><span>{room?.name ?? 'Manor Gate'}</span><span className="hud-mode">{dataMode}</span>
        {selected && <span className="hud-repository" title={selected.repository.full_name}>{selected.repository.full_name}</span>}
      </div>
      <div className="hud-actions">
        {room && <button className="about" disabled={busy} onClick={() => open('map')}><Map size={16} /> Map</button>}
        <button className="about" disabled={busy} onClick={() => open('settings')}><Settings size={16} /> Settings</button>
        <button className="about" disabled={busy} onClick={() => open('about')}><CircleHelp size={16} /> About</button>
      </div>
    </header>}
    {location === 'intro' && <Entrance onFinish={arrive} gentle={preferences.noScares} />}
    {room && !preferences.noScares && !preferences.reducedMotion &&
      <DoorwayEncounter key={room.id} paused={busy || panelOpen} />}
    {room?.id === 'hall' && <HallSpecters entities={hallEchoes(selected)} ambient={!preferences.noScares}
      selected={ghost?.id} disabled={busy} paused={panelOpen} reduced={preferences.reducedMotion} onInspect={openGhost} />}
    {room && <section className="threshold hall-threshold" aria-labelledby="hall-title">
      <div className="ornament" aria-hidden="true"><span /><i /><span /></div>
      <h1 id="hall-title" ref={hallHeading} tabIndex={-1}>{room.name}</h1>
      {room.description && <p className="room-description">{room.description}</p>}
      <div className="exploration-launch">
        <button ref={explorerButton} className="primary" onClick={() => setExploring(true)}>Explore in first person</button>
      </div>
      {room.id === 'hall' && selected && health && <EstateProp kind="hall"
        onSelect={id => { if (!busy) { if (id === 'portrait') openPortrait(); else open(id === 'clock' ? 'clock' : 'health'); } }} />}
      {room.id === 'hall' && selected && health && <HallObjects session={selected} health={health} busy={busy}
        openHealth={() => open('health')} openClock={() => open('clock')} openPortrait={openPortrait} />}
      {room.id === 'graveyard' && selected && <BranchGraveyard key={selected.source + ':' + selected.repository.id}
        session={selected} ritual={ritualSource} memories={memories} onMemory={openMemory}
        paused={panelOpen || busy} reduced={preferences.reducedMotion} onSelect={selection => {
          setBranchSelection(selection);
          open('branch');
        }} />}
      {room.id === 'graveyard' && !selected && <GraveyardWorldEntry branches={noBranches} memories={noMemories}
        paused={panelOpen || busy} reduced={preferences.reducedMotion} onMemory={openMemory} onBranch={() => {}} />}
      {room.id === 'dungeon' && selected && <Dungeon key={selected.source + ':' + selected.repository.id} session={selected} />}
      {room.id === 'basement' && selected && <Basement key={selected.source + ':' + selected.repository.id} session={selected} />}
      {room.id === 'library' && selected && <Library key={selected.source + ':' + selected.repository.id} session={selected} busy={busy} inspect={sha => { open('record'); void inspectCommit(sha); }} load={page => void loadEntries(page, 'commits')} />}
      {room.id === 'chapel' && <>
        <Chapel still={preferences.reducedMotion || preferences.noScares || panelOpen}
          simulation={simulation && simulation.repositoryId === selected?.repository.id ? simulation.result : undefined} />
        {selected && <MergeRitual key={selected.source + ':' + selected.repository.id + ':' + ritualSource?.sha}
          session={selected} source={ritualSource} report={result =>
            setSimulation(result ? { repositoryId: selected.repository.id, result } : undefined)} />}
      </>}
      {room.id === 'clock-tower' && selected && <ClockTower key={selected.source + ':' + selected.repository.id} session={selected} />}
      {room.id === 'observatory' && selected && <Observatory key={selected.source + ':' + selected.repository.id} session={selected} />}
      {room.id === 'hall' && selected && <Restoration key={selected.source + ':' + selected.repository.id} session={selected}
        onRestored={resolved => setRestoration({ id: selected.repository.id, source: selected.source, resolved })} />}
      <MansionDoors room={room} />
      <div className="hall-actions">
        {room.id === 'graveyard' && selected && <button className="secondary" disabled={busy} onClick={() => openMemory()}><BookOpen size={18} aria-hidden="true" /> Buried memories</button>}
        <button className="secondary" disabled={busy} onClick={() => open('guide')}>Estate guide</button>
        {selected && <button className="primary" disabled={busy} onClick={() => open('record')}><BookOpen size={18} /> Investigate repository</button>}
        <button className={selected ? 'secondary' : 'primary'} onClick={returnToGate}><DoorOpen size={18} /> {selected ? 'Return to gate' : 'Choose repository at gate'}</button>
      </div>
    </section>}
    {location === 'gate' && <section className="threshold" aria-labelledby="title">
      <div className="ornament" aria-hidden="true"><span /><i /><span /></div>
      <h1 id="title">Git<span>Graveyard</span></h1>
      <p className="tagline">Every repository has its ghosts.</p>
      <div className="gate-panel">
        <form onSubmit={submit} noValidate>
          <label htmlFor="repository">Public GitHub repository</label>
          <div className="form-row">
            <div className="url-field"><Link2 size={17} /><input ref={input} id="repository" type="url" autoComplete="off" spellCheck={false}
              placeholder="https://github.com/owner/repository" value={url} onChange={event => setUrl(event.target.value)} required /></div>
            <button className="primary" disabled={busy} type="submit">{busy && !panelOpen ? <LoaderCircle className="spin" size={17} /> : <KeyRound size={17} />} {busy && !panelOpen ? 'Reading GitHub…' : 'Enter repository'}</button>
          </div>
        </form>
        <div className="divider" aria-hidden="true"><span/>or<span/></div>
        <div className="alternatives">
          <button className="secondary" onClick={connect} disabled={busy}><GitFork size={18} /> {session?.connected ? 'Choose GitHub repository' : 'Connect GitHub'}</button>
          <button className="secondary" disabled={busy} onClick={() => beginEntrance(demo)}><BookOpen size={18} /> Explore demo repository</button>
        </div>
        {message && <p className="notice" role="alert">{message}</p>}
      </div>
      <footer className="threshold-footer">
        {selected ? <button className="reopen" disabled={busy} onClick={arrive}><DoorOpen size={16} /> Return to Entrance Hall</button> :
        <span><KeyRound size={13} /> Read-only GitHub access</span>}
      </footer>
    </section>}
    <dialog ref={dialog} className="ledger" aria-labelledby="dialog-title"
      onClose={() => { setPanelOpen(false); setGhost(null); setBranchSelection(null); }} onCancel={event => { if (busy) event.preventDefault(); }}>
      <button className="close" aria-label="Close" disabled={busy} onClick={() => dialog.current?.close()}><X size={21} /></button>
      {view === 'guide' && room && <EstateGuide room={room.id} session={selected ?? undefined} />}
      {view === 'about' && <><h2 id="dialog-title">About GitGraveyard</h2><p>Choose a GitHub repository to see its branches, commits, contributors, open pull requests, and files. The demo uses a fictional repository.</p><p>The entrance opens into the hall, where you can investigate the selected repository.</p></>}
      {view === 'health' && selected && health && <HealthEvidence session={selected} health={health} />}
      {view === 'clock' && selected && <>
        <h2 id="dialog-title">Repository clock</h2>
        <p className="record-source">{selected.source === 'demo' ? 'Fictional demo' : 'Live GitHub snapshot'} · {selected.repository.full_name}</p>
        <dl className="health-evidence">
          <div><dt>Last sync</dt><dd>{selected.syncedAt ? <time dateTime={selected.syncedAt}>{syncLabel(selected)}</time> : syncLabel(selected)}</dd></div>
          <div><dt>Default branch</dt><dd>{selected.repository.default_branch || 'Unknown'}</dd></div>
        </dl>
        <p>{selected.source === 'demo' ? 'The demo uses a fixed fictional snapshot.' : 'The time records when this application received the repository snapshot. GitHub responses may be cached.'}</p>
      </>}
      {view === 'portrait' && portrait && <ContributorPortrait contributor={portrait} />}
      {view === 'ghost' && ghost && selected && <GhostEvidence entity={ghost} busy={busy}
        context={(selected.source === 'demo' ? 'Fictional demo' : 'Live GitHub snapshot') + ' · ' + selected.repository.full_name}
        onCommit={selected.source !== 'demo' && ghost.section === 'commits' ? () => void inspectCommit(ghost.entry.key) : undefined} />}
      {view === 'branch' && branchSelection && selected && <BranchEvidence key={branchSelection.branch.name}
        session={selected} selection={branchSelection} ritual={ritualSource} onRitual={setRitualSource} />}
      {view === 'memories' && selected && <BuriedMemories
        key={selected.source + ':' + selected.repository.id + ':' + (sceneMemory?.id ?? 'index')}
        session={selected} initialMemory={sceneMemory} liveScan={memoryScan} onScan={setMemoryScan} />}
      {view === 'map' && room && <MansionMap current={room.id} onTravel={() => dialog.current?.close()} />}
      {view === 'settings' && <>
        <h2 id="dialog-title">Settings</h2>
        <div className="settings-list">
          <label><input type="checkbox" checked={preferences.reducedMotion} onChange={event => update('reducedMotion', event.target.checked)} /> Reduce motion</label>
          <label><input type="checkbox" checked={preferences.muted} onChange={event => update('muted', event.target.checked)} /> Mute environmental audio</label>
          <label><input type="checkbox" checked={preferences.noScares} onChange={event => update('noScares', event.target.checked)} /> No jump scares</label>
        </div>
        <p>Atmosphere is paused while a panel is open. System reduced-motion settings also apply.</p>
      </>}
      {view === 'picker' && <>
        <h2 id="dialog-title">{installation ? installation.title : 'Authorized repositories'}</h2>
        {installation && <button className="secondary" disabled={busy} onClick={() => void loadAccounts(null)}>All installations</button>}
        {accounts?.items.length === 0 && <p>{installation ? 'No repositories available in this installation.' : 'Install the GitHub App on a repository to grant read access.'}</p>}
        {!installation && accounts?.items.length === 0 && session?.installUrl && <a className="text-link" href={session.installUrl} target="_blank" rel="noreferrer">Install GitHub App</a>}
        <ul className="entries">{accounts?.items.map(item => <li key={item.id}><button disabled={busy} onClick={() => item.url ? void select(item.url, 'connected') : void loadAccounts(item)}>{item.title}</button>{item.private && <small>Private</small>}</li>)}</ul>
        <div className="dialog-actions">
          {accounts?.nextPage && <button className="secondary" disabled={busy} onClick={() => void loadAccounts(installation, accounts.nextPage!)}>Load more</button>}
          {dialogError && <button className="secondary" disabled={busy} onClick={() => window.location.assign('/api/auth/connect')}>Reconnect GitHub</button>}
          <button className="secondary" disabled={busy} onClick={() => void disconnect()}>Disconnect GitHub</button>
        </div>
      </>}
      {view === 'record' && commitDetail && <>
        <h2 id="dialog-title">Commit details</h2>
        <button className="secondary" onClick={() => setCommitDetail(null)}>Back to commits</button>
        <p className="commit-message">{commitDetail.message}</p>
        <p><code>{commitDetail.sha}</code></p>
        <p>{commitDetail.authoredAt && <time dateTime={commitDetail.authoredAt}>{new Date(commitDetail.authoredAt).toLocaleDateString()} · </time>}{commitDetail.additions} additions · {commitDetail.deletions} deletions</p>
        <ul className="entries file-entries">{commitDetail.changedFiles.map(file => <li key={file.key}><span>{file.title}</span><small>{file.detail}</small>{file.patch && <details className="commit-patch"><summary>Show diff</summary><pre>{file.patch}</pre></details>}</li>)}</ul>
        {commitDetail.partial && <p>More changed files are available on GitHub.</p>}
        {selected && <a href={selected.repository.html_url + '/commit/' + commitDetail.sha} target="_blank" rel="noreferrer">View commit on GitHub</a>}
      </>}
      {view === 'record' && selected && !commitDetail && <>
        <p className="record-source">{selected.source === 'demo' ? 'Fictional demonstration repository' : selected.repository.private ? 'Private GitHub repository' : 'Live GitHub repository'}</p>
        <h2 id="dialog-title">{selected.repository.full_name}</h2>
        {selected.repository.description && <p>{selected.repository.description}</p>}
        <div className="metadata"><span><GitBranch size={15}/> {selected.repository.default_branch}</span>{selected.repository.language && <span>{selected.repository.language}</span>}
          {selected.repository.html_url && <a href={selected.repository.html_url} target="_blank" rel="noreferrer">View on GitHub</a>}</div>
        <nav className="sections" aria-label="Repository collections">{sections.map(name => <button key={name} className={section === name ? 'active' : ''} aria-pressed={section === name} disabled={busy} onClick={() => showSection(name)}>{labels[name]}</button>)}</nav>
        {record && 'entries' in record && <>
          {record.truncated && <p className="notice">This collection is partial. See GitHub for the full repository.</p>}
          {record.entries.length === 0 && <p>No {labels[section].toLowerCase()} found.</p>}
          <ul className={section === 'files' ? 'entries file-entries' : 'entries'}>{record.entries.map(entry => <li key={entry.key}>{section === 'commits' && selected.source !== 'demo' ? <button disabled={busy} onClick={() => void inspectCommit(entry.key)}>{entry.title}</button> : entry.url ? <a href={entry.url} target="_blank" rel="noreferrer">{entry.title}</a> : <span>{entry.title}</span>}{entry.detail && <small>{entry.detail}</small>}</li>)}</ul>
          {record.nextPage && <button className="secondary" disabled={busy} onClick={() => void loadEntries(record.nextPage!)}>Load more</button>}
        </>}
        {record && 'deferred' in record && !busy && <button className="secondary" onClick={() => void loadEntries(1)}>Load files</button>}
        {record && 'error' in record && <><p className="notice" role="alert">{record.error}</p><button className="secondary" disabled={busy} onClick={() => void loadEntries(1)}>Retry collection</button></>}
        <div className="dialog-actions"><button className="secondary" disabled={busy} onClick={returnToGate}>Switch repository</button></div>
      </>}
      {busy && <p className="loading" role="status"><LoaderCircle className="spin" size={17} /> Reading GitHub…</p>}
      {dialogError && <p className="notice" role="alert">{dialogError}</p>}
    </dialog>
  </main>;
}

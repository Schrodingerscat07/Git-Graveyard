'use client';

import { useId, type CSSProperties } from 'react';
import { labels } from '@/lib/repository';
import { hallAmbientCount, maxVisibleSpecters, type GhostEntity } from '@/lib/ghosts';

type CreatureProps = { id: string; slot: number } & (
  { variant: 'ambient' } |
  { variant: 'actionable'; entity: GhostEntity; active: boolean; disabled: boolean; onInspect: (entity: GhostEntity) => void }
);

function SpectralForm() {
  const id = useId();
  return <svg className="spectral-form" viewBox="0 0 112 184" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id + '-cloth'} x1="48" y1="14" x2="70" y2="176" gradientUnits="userSpaceOnUse">
        <stop stopColor="#f2f4eb" stopOpacity=".86" />
        <stop offset=".41" stopColor="#d8e2e0" stopOpacity=".52" />
        <stop offset=".74" stopColor="#abbfca" stopOpacity=".22" />
        <stop offset="1" stopColor="#adbfc8" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={id + '-fold'} x1="43" y1="42" x2="69" y2="165" gradientUnits="userSpaceOnUse">
        <stop stopColor="#2e3f46" stopOpacity=".63" />
        <stop offset="1" stopColor="#354550" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path fill={'url(#' + id + '-cloth)'} d="M52 11c10-2 19 6 21 20l-1 13 13 14c6 7 6 20 9 30l13 36-15-10 4 29-16-12 9 33-14-8-2 26-15-18-13 13 2-26-15 18-5-33-13 11 7-29L5 130l12-28 6-31c3-12 7-20 19-26-5-9-4-20 0-27 3-4 6-6 10-7Z" />
    <path fill={'url(#' + id + '-fold)'} d="M45 38c0-11 4-19 12-19 7 0 13 10 12 16-2 9-7 11-5 17l10 9 9 93-27-88-14 86 1-62-17 34 10-51 14-21c3-6-4-8-5-14Z" />
    <path d="M37 57c-5 9-8 22-10 39m44-40 9 30m-27-21-9 66m17-47 12 53" stroke="#e8f0e9" strokeOpacity=".3" strokeLinecap="round" />
  </svg>;
}

export function SpectralCreature(props: CreatureProps) {
  const style = { '--specter-slot': props.slot } as CSSProperties;
  if (props.variant === 'ambient') {
    return <span className="specter specter-ambient" data-specter-id={props.id} style={style} aria-hidden="true">
      <span className="specter-drift"><SpectralForm /></span>
    </span>;
  }
  const { entity, active, disabled, onInspect } = props;
  return <button type="button" className="specter specter-action" data-specter-id={props.id}
    data-selected={active} style={style} disabled={disabled} aria-haspopup="dialog"
    aria-label={'Inspect echo of ' + entity.entry.title} onClick={() => onInspect(entity)}>
    <span className="specter-drift"><SpectralForm /></span>
    <span className="specter-label">{entity.entry.title}</span>
  </button>;
}

export function HallSpecters({ entities, ambient, selected, disabled, onInspect }: {
  entities: GhostEntity[]; ambient: boolean; selected?: string; disabled: boolean;
  onInspect: (entity: GhostEntity) => void;
}) {
  if (!entities.length && !ambient) return null;
  const ambientCount = ambient ? hallAmbientCount : 0;
  return <div className="hall-specters">
    {ambient && ['stairs', 'gallery'].map((name, slot) => (
      <SpectralCreature key={name} id={'hall:ambient:' + name} variant="ambient" slot={slot} />
    ))}
    {entities.slice(0, maxVisibleSpecters - ambientCount).map((entity, slot) => (
      <SpectralCreature key={entity.id} id={entity.id} variant="actionable" slot={slot}
        active={selected === entity.id} disabled={disabled} entity={entity} onInspect={onInspect} />
    ))}
  </div>;
}

export function GhostEvidence({ entity, context, onCommit, busy }: {
  entity: GhostEntity; context: string; onCommit?: () => void; busy: boolean;
}) {
  const entry = entity.entry;
  return <>
    <h2 id="dialog-title">Repository echo</h2>
    <p className="record-source">{context} · {labels[entity.section]}</p>
    <p className="commit-message">{entry.title}</p>
    {entry.detail && <p>{entry.detail}</p>}
    {entity.section === 'commits' && /^[a-f0-9]{40}$/i.test(entry.key) && <p><code>{entry.key}</code></p>}
    {onCommit && <button className="secondary" disabled={busy} onClick={onCommit}>Open commit details</button>}
    {entry.url && <p><a href={entry.url} target="_blank" rel="noreferrer">Open on GitHub</a></p>}
  </>;
}

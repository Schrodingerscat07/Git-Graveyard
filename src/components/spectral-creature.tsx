'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { apparitionLane } from '@/lib/haunting';
import { GhostModelToggle } from './ghost-model-toggle';
import { labels } from '@/lib/repository';
import { hallAmbientCount, maxVisibleSpecters, type GhostEntity } from '@/lib/ghosts';

type CreatureProps = { id: string; slot: number } & (
  { variant: 'ambient' } |
  { variant: 'actionable'; entity: GhostEntity; active: boolean; disabled: boolean; onInspect: (entity: GhostEntity) => void }
);

function SpectralForm() {
  return <img className="spectral-form" src="/spectres/manor-ghost.webp" alt="" aria-hidden="true" draggable={false} />;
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

export function HallSpecters({ entities, ambient, selected, disabled, paused, reduced, onInspect }: {
  entities: GhostEntity[]; ambient: boolean; selected?: string; disabled: boolean; paused: boolean; reduced: boolean;
  onInspect: (entity: GhostEntity) => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const [lane, setLane] = useState(1);
  useEffect(() => {
    if (paused || reduced) return;
    const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    function schedule() {
      timer = window.setTimeout(() => {
        if (!document.hidden && !systemMotion.matches && !layer.current?.matches(':focus-within, :has(button:hover)')) {
          setLane(previous => apparitionLane(previous, 3));
        }
        schedule();
      }, 6500 + Math.random() * 11500);
    }
    if (!systemMotion.matches) setLane(apparitionLane(-1, 3));
    schedule();
    return () => window.clearTimeout(timer);
  }, [paused, reduced]);

  if (!entities.length && !ambient) return null;
  const ambientCount = ambient ? hallAmbientCount : 0;
  return <div className="hall-specters" ref={layer} data-hall-lane={lane}>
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
    <GhostModelToggle />
  </>;
}

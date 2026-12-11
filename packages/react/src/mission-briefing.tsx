import * as React from 'react'
import { cn } from './lib/utils'

export type ObjectiveStatus = 'done' | 'active' | 'pending' | 'failed'

export interface Objective {
  id?: string
  label: React.ReactNode
  status?: ObjectiveStatus
}

export interface MissionBriefingProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Codename / operation title. */
  title: React.ReactNode
  /** Small header label (default "Mission"). */
  kicker?: React.ReactNode
  objectives?: Objective[]
  /** Show a CLASSIFIED stamp (or custom stamp text). */
  stamp?: boolean | string
  /** Metadata rows (location, date...). */
  meta?: Array<{ label: React.ReactNode; value: React.ReactNode }>
}

const STATUS_TEXT: Record<ObjectiveStatus, string> = {
  done: 'Complete',
  active: 'In progress',
  pending: 'Pending',
  failed: 'Failed',
}

/** Briefing panel with objectives checklist and optional stamp. */
export function MissionBriefing({
  title,
  kicker = 'Mission',
  objectives = [],
  stamp,
  meta,
  className,
  children,
  ...rest
}: MissionBriefingProps) {
  const headingId = React.useId()
  return (
    <section className={cn('mgs-mission', className)} aria-labelledby={headingId} {...rest}>
      <header className="mgs-mission__header">
        <span className="mgs-mission__kicker">{kicker}</span>
        <h3 id={headingId} className="mgs-mission__title">
          {title}
        </h3>
      </header>
      {meta && meta.length > 0 && (
        <dl className="mgs-mission__meta">
          {meta.map((m, i) => (
            <div key={i} className="mgs-mission__meta-row">
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children != null && <div className="mgs-mission__body">{children}</div>}
      {objectives.length > 0 && (
        <ol className="mgs-mission__objectives">
          {objectives.map((o, i) => {
            const status = o.status ?? 'pending'
            return (
              <li key={o.id ?? i} className={cn('mgs-mission__objective', `is-${status}`)}>
                <span className="mgs-mission__check" aria-hidden="true" />
                <span className="mgs-mission__objective-label">{o.label}</span>
                <span className="mgs-sr-only"> — {STATUS_TEXT[status]}</span>
              </li>
            )
          })}
        </ol>
      )}
      {stamp && (
        <span className="mgs-mission__stamp" aria-hidden="true">
          {typeof stamp === 'string' ? stamp : 'Classified'}
        </span>
      )}
    </section>
  )
}

import * as React from 'react'
import { cn } from './lib/utils'

export interface CureStatusProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Injury name shown in the header bar ("Cut", "Burn"...). */
  injury: React.ReactNode
  /** Condition lines listed under the header. */
  conditions?: React.ReactNode[]
  /** Heading of the list (default "Condition :"). */
  conditionLabel?: React.ReactNode
  /** Treatment progress in percent (0..100). */
  cure?: number
  /** Footer caption (default "Cure"). */
  cureLabel?: string
  children?: React.ReactNode
}

/** Injury report panel: header bar, condition lines and a treatment percentage. */
export function CureStatus({
  injury,
  conditions = [],
  conditionLabel = 'Condition :',
  cure = 0,
  cureLabel = 'Cure',
  className,
  children,
  ...rest
}: CureStatusProps) {
  const headingId = React.useId()
  const pct = Math.max(0, Math.min(100, Math.round(cure)))
  return (
    <section className={cn('mgs-cure', pct >= 100 && 'is-cured', className)} aria-labelledby={headingId} {...rest}>
      <h4 className="mgs-cure__header" id={headingId}>
        {injury}
      </h4>
      <div className="mgs-cure__body">
        <div className="mgs-cure__label">{conditionLabel}</div>
        {conditions.length > 0 && (
          <ul className="mgs-cure__conditions">
            {conditions.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        )}
        {children}
      </div>
      <div
        className="mgs-cure__footer"
        role="meter"
        aria-label={cureLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${pct}%`}
      >
        <span className="mgs-cure__fill" style={{ width: `${pct}%` }} aria-hidden="true" />
        <span className="mgs-cure__footer-label">{cureLabel}</span>
        <span className="mgs-cure__footer-value">{pct}%</span>
      </div>
    </section>
  )
}

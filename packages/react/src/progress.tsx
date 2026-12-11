import * as React from 'react'
import { cn } from './lib/utils'

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current value. Omit (or null) for indeterminate. */
  value?: number | null
  max?: number
  /** Chunky segmented HUD bar instead of a smooth fill. */
  segments?: number
  /** Visible label rendered above the bar. */
  label?: React.ReactNode
  /** Show the percentage on the right. */
  showValue?: boolean
  tone?: 'accent' | 'warning' | 'danger' | 'success'
  size?: 'sm' | 'md' | 'lg'
}

export function Progress({
  value = null,
  max = 100,
  segments,
  label,
  showValue,
  tone = 'accent',
  size = 'md',
  className,
  ...rest
}: ProgressProps) {
  const labelId = React.useId()
  const indeterminate = value == null
  const pct = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100))
  const lit = segments ? Math.round((pct / 100) * segments) : 0
  return (
    <div
      className={cn(
        'mgs-progress',
        `mgs-progress--${size}`,
        `mgs-progress--${tone}`,
        indeterminate && 'is-indeterminate',
        className,
      )}
      {...rest}
    >
      {(label || showValue) && (
        <div className="mgs-progress__meta">
          {label && (
            <span className="mgs-progress__label" id={labelId}>
              {label}
            </span>
          )}
          {showValue && !indeterminate && <span className="mgs-progress__value">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-labelledby={label ? labelId : undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : Math.min(max, Math.max(0, value))}
        aria-busy={indeterminate || undefined}
        className={cn('mgs-progress__track', !!segments && 'mgs-progress__track--segmented')}
      >
        {segments ? (
          Array.from({ length: segments }, (_, i) => (
            <span key={i} className={cn('mgs-progress__segment', (indeterminate ? false : i < lit) && 'is-lit')} />
          ))
        ) : (
          <span className="mgs-progress__fill" style={indeterminate ? undefined : { width: `${pct}%` }} />
        )}
      </div>
    </div>
  )
}

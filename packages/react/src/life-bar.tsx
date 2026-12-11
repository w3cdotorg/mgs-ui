import * as React from 'react'
import { cn } from './lib/utils'

export type LifeBarVariant = 'life' | 'o2' | 'stamina'

export interface LifeBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  /** Gauge flavour: LIFE (default), O2 or STAMINA. */
  variant?: LifeBarVariant
  /** Label (default derived from variant). */
  label?: React.ReactNode
  /** Under this ratio the bar turns red and pulses (default 0.25, life only). */
  lowThreshold?: number
  /** Show "value/max" next to the bar. */
  showValue?: boolean
  /** Shows the previous value as a fading "damage" ghost. */
  ghost?: boolean
}

const LABELS: Record<LifeBarVariant, string> = { life: 'Life', o2: 'O2', stamina: 'Stamina' }

/** The classic HUD gauge: LIFE, O2 or STAMINA. */
export function LifeBar({
  value,
  max = 100,
  variant = 'life',
  label,
  lowThreshold = 0.25,
  showValue,
  ghost = true,
  className,
  ...rest
}: LifeBarProps) {
  const labelId = React.useId()
  const clamped = Math.min(max, Math.max(0, value))
  const ratio = max > 0 ? clamped / max : 0
  const low = variant === 'life' && ratio < lowThreshold
  const [ghostValue, setGhostValue] = React.useState(clamped)
  React.useEffect(() => {
    if (clamped >= ghostValue) {
      setGhostValue(clamped)
      return
    }
    const t = setTimeout(() => setGhostValue(clamped), 450)
    return () => clearTimeout(t)
  }, [clamped, ghostValue])

  return (
    <div className={cn('mgs-life-bar', `mgs-life-bar--${variant}`, low && 'is-low', className)} {...rest}>
      <span className="mgs-life-bar__label" id={labelId}>
        {label ?? LABELS[variant]}
      </span>
      <div
        role="meter"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={`${Math.round(clamped)} of ${max}${low ? ', critical' : ''}`}
        className="mgs-life-bar__track"
      >
        {ghost && <span className="mgs-life-bar__ghost" style={{ width: `${(Math.max(ghostValue, clamped) / max) * 100}%` }} />}
        <span className="mgs-life-bar__fill" style={{ width: `${ratio * 100}%` }} />
      </div>
      {showValue && (
        <span className="mgs-life-bar__value">
          {Math.round(clamped)}/{max}
        </span>
      )}
    </div>
  )
}

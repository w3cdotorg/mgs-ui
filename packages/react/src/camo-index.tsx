import * as React from 'react'
import { cn } from './lib/utils'

/**
 * Original camouflage swatches built from CSS gradients (usable as a `background` value).
 * Not sampled from any game texture.
 */
export const CAMO_PATTERNS = {
  oliveDrab: 'linear-gradient(135deg, #4b5234, #3a4129)',
  woodland:
    'radial-gradient(60% 45% at 20% 30%, #2f3a1f 0 60%, transparent 62%), radial-gradient(45% 55% at 75% 25%, #5b4a2c 0 60%, transparent 62%), radial-gradient(55% 40% at 60% 80%, #1d2414 0 60%, transparent 62%), radial-gradient(40% 40% at 15% 85%, #6c7144 0 60%, transparent 62%), #4a5631',
  tigerStripe:
    'repeating-linear-gradient(168deg, transparent 0 7px, #1c1f12 7px 10px, transparent 10px 15px, #2d331b 15px 19px), linear-gradient(90deg, #6f6a45, #575b38)',
  leaf: 'radial-gradient(30% 30% at 25% 30%, #9fbf4a 0 60%, transparent 62%), radial-gradient(28% 32% at 70% 20%, #3f6a22 0 60%, transparent 62%), radial-gradient(34% 28% at 55% 70%, #cfe07a 0 60%, transparent 62%), radial-gradient(26% 30% at 15% 80%, #2c4a1a 0 60%, transparent 62%), #5e8a2e',
  desert:
    'radial-gradient(22% 26% at 30% 30%, #6b4a2a 0 60%, transparent 62%), radial-gradient(18% 20% at 72% 62%, #6b4a2a 0 60%, transparent 62%), radial-gradient(40% 36% at 65% 22%, #e6d9ae 0 60%, transparent 62%), radial-gradient(36% 40% at 22% 78%, #c9b27a 0 60%, transparent 62%), #d8c796',
  splinter:
    'linear-gradient(115deg, transparent 0 30%, #8b8f96 30% 44%, transparent 44% 100%), linear-gradient(65deg, transparent 0 55%, #5d6168 55% 72%, transparent 72% 100%), linear-gradient(155deg, #a9adb3 0 22%, transparent 22% 100%), #74787f',
} as const

export type CamoPatternName = keyof typeof CAMO_PATTERNS

export interface CamoIndexProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Camouflage index in percent. Negative values are flagged in red. */
  value: number
  /** Uniform pattern name (first line). */
  uniform?: React.ReactNode
  /** Face paint name (second line). */
  face?: React.ReactNode
  /** Swatch: a CSS `background` value (e.g. `CAMO_PATTERNS.woodland`) or any node. */
  swatch?: string | React.ReactNode
  /** Accessible name (default "Camouflage index"). */
  label?: string
}

/** Camouflage index readout: pattern names, swatch and a percentage. */
export function CamoIndex({
  value,
  uniform,
  face,
  swatch = CAMO_PATTERNS.woodland,
  label = 'Camouflage index',
  className,
  ...rest
}: CamoIndexProps) {
  const rounded = Math.round(value)
  const negative = rounded < 0
  const names = [uniform, face].filter((n) => n != null)
  return (
    <div
      className={cn('mgs-camo-index', negative && 'is-negative', className)}
      role="group"
      aria-label={`${label}: ${rounded}%`}
      {...rest}
    >
      {names.length > 0 && (
        <div className="mgs-camo-index__names">
          {uniform != null && <span>{uniform}</span>}
          {face != null && <span>{face}</span>}
        </div>
      )}
      <div
        className="mgs-camo-index__swatch"
        style={typeof swatch === 'string' ? { background: swatch } : undefined}
        aria-hidden="true"
      >
        {typeof swatch === 'string' ? null : swatch}
      </div>
      <div className="mgs-camo-index__value">
        {negative && (
          <span className="mgs-camo-index__arrow" aria-hidden="true">
            ▼
          </span>
        )}
        <span className="mgs-camo-index__number">{negative ? `-${Math.abs(rounded)}` : rounded}</span>
        <span className="mgs-camo-index__unit">%</span>
      </div>
    </div>
  )
}

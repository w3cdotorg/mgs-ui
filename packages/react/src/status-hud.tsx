import * as React from 'react'
import { cn } from './lib/utils'
import { ItemSlot, type InventoryItem } from './item-selector'

export interface StatusHUDProps extends React.HTMLAttributes<HTMLDivElement> {
  life: number
  maxLife?: number
  /** Optional second gauge (O2 / stamina), 0..max. */
  secondary?: number
  secondaryMax?: number
  secondaryLabel?: string
  /** Callsign shown above the gauge. */
  name?: React.ReactNode
  weapon?: InventoryItem | null
  item?: InventoryItem | null
  /** Corner placement when used as an overlay (adds absolute positioning). */
  corner?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

function HudGauge({
  label,
  value,
  max,
  kind,
}: {
  label: string
  value: number
  max: number
  kind: 'life' | 'secondary'
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const low = kind === 'life' && pct <= 25
  return (
    <div className={cn('mgs-status-hud__gauge', `mgs-status-hud__gauge--${kind}`, low && 'is-low')}>
      <span className="mgs-status-hud__gauge-label">{label}</span>
      <div
        className="mgs-status-hud__track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      >
        <div className="mgs-status-hud__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

/** Composite game HUD: life gauge (+ optional O2/stamina), weapon and item slots. */
export function StatusHUD({
  life,
  maxLife = 100,
  secondary,
  secondaryMax = 100,
  secondaryLabel = 'O2',
  name = 'Life',
  weapon,
  item,
  corner,
  className,
  ...rest
}: StatusHUDProps) {
  return (
    <div className={cn('mgs-status-hud', corner && `mgs-status-hud--${corner}`, className)} {...rest}>
      <div className="mgs-status-hud__gauges">
        <HudGauge label={typeof name === 'string' ? name : 'Life'} value={life} max={maxLife} kind="life" />
        {secondary != null && <HudGauge label={secondaryLabel} value={secondary} max={secondaryMax} kind="secondary" />}
      </div>
      <div className="mgs-status-hud__slots">
        <div className="mgs-status-hud__slot">
          <span className="mgs-status-hud__slot-label">Weapon</span>
          <ItemSlot item={weapon} showName size="sm" />
        </div>
        <div className="mgs-status-hud__slot">
          <span className="mgs-status-hud__slot-label">Item</span>
          <ItemSlot item={item} showName size="sm" />
        </div>
      </div>
    </div>
  )
}

import * as React from 'react'
import { cn } from './lib/utils'
import { ItemSlot, type InventoryItem } from './item-selector'
import { LifeBar } from './life-bar'

export interface StatusHUDProps extends React.HTMLAttributes<HTMLDivElement> {
  life: number
  maxLife?: number
  /** Optional second gauge (O2 / stamina), 0..max. */
  secondary?: number
  secondaryMax?: number
  secondaryLabel?: string
  /** Flavour of the second gauge (default 'o2'). 'stamina' stacks a segmented bar under LIFE. */
  secondaryVariant?: 'o2' | 'stamina'
  /** Gauge caption: "Life" by default, or a callsign. */
  name?: React.ReactNode
  /** Equipped weapon. `null` shows the empty box, `undefined` hides the slot. */
  weapon?: InventoryItem | null
  /** Equipped item. `null` shows the empty box, `undefined` hides the slot. */
  item?: InventoryItem | null
  /** Corner placement when used as an overlay (adds absolute positioning). */
  corner?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

/** Composite game HUD: LIFE gauge (+ optional O2 / stamina) with the equipped item and weapon boxes. */
export function StatusHUD({
  life,
  maxLife = 100,
  secondary,
  secondaryMax = 100,
  secondaryLabel,
  secondaryVariant = 'o2',
  name = 'Life',
  weapon,
  item,
  corner,
  className,
  ...rest
}: StatusHUDProps) {
  const label2 = secondaryLabel ?? (secondaryVariant === 'stamina' ? 'Stamina' : 'O2')
  return (
    <div className={cn('mgs-status-hud', corner && `mgs-status-hud--${corner}`, className)} {...rest}>
      <div className="mgs-status-hud__gauges">
        <LifeBar value={life} max={maxLife} label={name} />
        {secondary != null && (
          <LifeBar
            value={secondary}
            max={secondaryMax}
            variant={secondaryVariant}
            label={label2}
            hideLabel={secondaryVariant === 'stamina'}
            ghost={false}
          />
        )}
      </div>
      {(item !== undefined || weapon !== undefined) && (
        <div className="mgs-status-hud__slots">
          {item !== undefined && (
            <div className="mgs-status-hud__slot" role="group" aria-label="Item">
              <ItemSlot item={item} emptyLabel="No item" size="sm" />
            </div>
          )}
          {weapon !== undefined && (
            <div className="mgs-status-hud__slot" role="group" aria-label="Weapon">
              <ItemSlot item={weapon} emptyLabel="No weapon" size="sm" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

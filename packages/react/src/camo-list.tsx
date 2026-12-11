import * as React from 'react'
import { cn, nextIndex, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface CamoEntry {
  id: string
  name: React.ReactNode
  /** Camouflage bonus for the current terrain, e.g. 20 or -5. */
  value: number
  /** Swatch: a CSS `background` value or any node. */
  swatch?: string | React.ReactNode
  /** Recently acquired marker. */
  isNew?: boolean
  description?: React.ReactNode
}

export interface CamoListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  items: CamoEntry[]
  /** Highlighted entry id. */
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Currently worn entry (gets the check mark). */
  equipped?: string
  /** Enter / double-click on the highlighted row. */
  onEquip?: (entry: CamoEntry) => void
  /** Show the description panel for the highlighted entry (default true when any entry has one). */
  showDescription?: boolean
  label?: string
}

/** Signed two-digit bonus: +20, -05, 00. */
export function formatCamoValue(value: number): string {
  const n = Math.round(value)
  const digits = String(Math.abs(n)).padStart(2, '0')
  return n > 0 ? `+${digits}` : n < 0 ? `-${digits}` : digits
}

/** Camouflage picker: swatch, name and signed bonus per row, with a description panel. */
export function CamoList({
  items,
  value,
  defaultValue,
  onValueChange,
  equipped,
  onEquip,
  showDescription,
  label = 'Camouflage',
  className,
  ...rest
}: CamoListProps) {
  const { play } = useSound()
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? items[0]?.id ?? '',
    onChange: onValueChange,
  })
  const index = Math.max(
    0,
    items.findIndex((i) => i.id === selected),
  )
  const refs = React.useRef<Array<HTMLDivElement | null>>([])
  const current = items[index]
  const withDesc = showDescription ?? items.some((i) => i.description != null)

  const equip = (entry: CamoEntry) => {
    play('confirm')
    onEquip?.(entry)
  }

  return (
    <div className={cn('mgs-camo-list', className)} {...rest}>
      <div
        role="listbox"
        aria-label={label}
        tabIndex={-1}
        className="mgs-camo-list__rows"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            if (current) equip(current)
            return
          }
          const n = nextIndex(e.key, index, items.length)
          if (n >= 0) {
            e.preventDefault()
            setSelected(items[n].id)
            play('cursor')
            refs.current[n]?.focus()
          }
        }}
      >
        {items.map((item, i) => {
          const active = i === index
          const worn = item.id === equipped
          return (
            // Keys are handled once on the listbox (roving focus), not per option.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <div
              key={item.id}
              ref={(el) => {
                refs.current[i] = el
              }}
              role="option"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              className={cn('mgs-camo-list__row', active && 'is-active', worn && 'is-equipped', item.isNew && 'is-new')}
              data-mgs-sound="cursor"
              onClick={() => setSelected(item.id)}
              onDoubleClick={() => equip(item)}
            >
              <span
                className="mgs-camo-list__swatch"
                style={typeof item.swatch === 'string' ? { background: item.swatch } : undefined}
                aria-hidden="true"
              >
                {typeof item.swatch === 'string' ? null : item.swatch}
              </span>
              <span className="mgs-camo-list__name">
                {item.name}
                {item.isNew && <span className="mgs-sr-only"> (new)</span>}
              </span>
              <span className={cn('mgs-camo-list__value', item.value < 0 && 'is-negative')}>
                {formatCamoValue(item.value)}
              </span>
              <span className="mgs-camo-list__check">
                {worn && (
                  <>
                    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                      <path d="M2 9l4 4 8-10" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    <span className="mgs-sr-only">equipped</span>
                  </>
                )}
              </span>
            </div>
          )
        })}
      </div>
      {withDesc && current && (
        <div className="mgs-camo-list__description" aria-live="polite">
          <div className="mgs-camo-list__description-name">{current.name}</div>
          {current.description != null && <p className="mgs-camo-list__description-text">{current.description}</p>}
        </div>
      )}
    </div>
  )
}

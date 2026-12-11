import * as React from 'react'
import { cn, nextIndex, useControllableState } from './lib/utils'
import { useSound } from './sound'
import { MgsIcons } from './icons'

export interface InventoryItem {
  id: string
  name: string
  icon?: React.ReactNode
  /** Current count (ammo, rations...). */
  count?: number
  /** Max count; shows "count / max" style when set. */
  max?: number
  /** Replaces the computed count text, e.g. "LV.6". */
  countLabel?: React.ReactNode
  /** Draw an ammo tick strip under the icon (uses count / max). */
  ticks?: boolean
  equipped?: boolean
  disabled?: boolean
}

export interface ItemSlotProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  item?: InventoryItem | null
  /** Enlarged, highlighted slot. */
  selected?: boolean
  /** Show the name inside the box, bottom-right (default true). */
  showName?: boolean
  /** Name used for the empty slot (default "None"). */
  emptyLabel?: string
  size?: 'sm' | 'md' | 'lg'
}

/** A single equipment slot. `item` null/undefined renders the NONE slot. */
export const ItemSlot = React.forwardRef<HTMLDivElement, ItemSlotProps>(function ItemSlot(
  { item, selected, showName = true, emptyLabel = 'None', size = 'md', className, ...rest },
  ref,
) {
  const empty = !item
  const name = item?.name ?? emptyLabel
  const countText =
    item?.countLabel ??
    (item?.count != null ? (item.max != null ? `${item.count}/${item.max}` : `${item.count}`) : null)
  const tickTotal = item?.ticks && item.max != null ? Math.min(item.max, 30) : 0
  const tickOn = tickTotal && item?.count != null && item.max ? Math.round((item.count / item.max) * tickTotal) : 0
  const low = item?.count != null && item.max != null && item.count <= Math.ceil(item.max * 0.2)
  return (
    <div
      ref={ref}
      className={cn(
        'mgs-item-slot',
        `mgs-item-slot--${size}`,
        selected && 'is-selected',
        empty && 'is-empty',
        item?.equipped && 'is-equipped',
        item?.disabled && 'is-disabled',
        tickTotal > 0 && 'mgs-item-slot--ticks',
        className,
      )}
      {...rest}
    >
      <div className="mgs-item-slot__box">
        {countText != null && <span className={cn('mgs-item-slot__count', low && 'is-low')}>{countText}</span>}
        <span className="mgs-item-slot__icon">{empty ? <MgsIcons.None /> : (item.icon ?? <MgsIcons.Box />)}</span>
        {tickTotal > 0 && (
          <span className="mgs-item-slot__ticks" aria-hidden="true">
            {Array.from({ length: tickTotal }, (_, i) => (
              <i key={i} className={i < tickOn ? 'is-on' : undefined} />
            ))}
          </span>
        )}
        {item?.equipped && <span className="mgs-item-slot__eq">EQ</span>}
        {showName && <span className="mgs-item-slot__name">{name}</span>}
      </div>
    </div>
  )
})

export interface ItemSelectorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  items: InventoryItem[]
  /** Selected item id; null = NONE slot. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (id: string | null) => void
  /** Called on Enter / click on the selected slot. */
  onEquip?: (id: string | null) => void
  orientation?: 'horizontal' | 'vertical'
  /**
   * `strip` (default): a single row / column. `corner`: an L shape like an in-game item
   * menu — the first `columnCount` items stack upwards, the rest run along the bottom.
   */
  layout?: 'strip' | 'corner'
  /** Items in the vertical arm of the corner layout (default: half of them). */
  columnCount?: number
  /** Prepend a NONE slot (default true). */
  allowNone?: boolean
  label?: string
}

/** Equipment / weapon quick-select (strip or L-shaped corner menu) with arrow-key cycling. */
export function ItemSelector({
  items,
  value,
  defaultValue,
  onValueChange,
  onEquip,
  orientation = 'horizontal',
  layout = 'strip',
  columnCount,
  allowNone = true,
  label = 'Equipment',
  className,
  ...rest
}: ItemSelectorProps) {
  const { play } = useSound()
  const slots: Array<InventoryItem | null> = allowNone ? [null, ...items] : items
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue: defaultValue !== undefined ? defaultValue : allowNone ? null : (items[0]?.id ?? null),
    onChange: onValueChange,
  })
  const index = Math.max(
    0,
    slots.findIndex((s) => (s?.id ?? null) === selected),
  )
  const refs = React.useRef<Array<HTMLDivElement | null>>([])

  const corner = layout === 'corner'
  const arm = corner ? Math.max(0, Math.min(slots.length - 1, columnCount ?? Math.floor(slots.length / 2))) : 0

  const move = (i: number) => {
    const target = slots[i]
    setSelected(target?.id ?? null)
    play('cursor')
    refs.current[i]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      const item = slots[index]
      if (item?.disabled) {
        play('error')
        return
      }
      play('confirm')
      onEquip?.(item?.id ?? null)
      return
    }
    const n = nextIndex(e.key, index, slots.length, { orientation: corner ? 'both' : orientation })
    if (n >= 0) {
      e.preventDefault()
      move(n)
    }
  }

  return (
    <div
      role="listbox"
      aria-label={label}
      tabIndex={-1}
      aria-orientation={corner ? undefined : orientation}
      className={cn(
        'mgs-item-selector',
        corner ? 'mgs-item-selector--corner' : `mgs-item-selector--${orientation}`,
        className,
      )}
      onKeyDown={onKeyDown}
      {...rest}
    >
      {slots.map((item, i) => {
        const isSel = i === index
        return (
          <ItemSlot
            key={item?.id ?? '__none'}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="option"
            aria-selected={isSel}
            aria-disabled={item?.disabled || undefined}
            aria-label={`${item?.name ?? 'None'}${item?.count != null ? `, ${item.count}` : ''}${item?.equipped ? ', equipped' : ''}`}
            tabIndex={isSel ? 0 : -1}
            item={item}
            selected={isSel}
            size={isSel && !corner ? 'lg' : 'md'}
            style={
              corner
                ? i < arm
                  ? { gridColumn: 1, gridRow: i + 1 }
                  : { gridColumn: i - arm + 1, gridRow: arm + 1 }
                : undefined
            }
            data-mgs-sound="cursor"
            onClick={() => {
              if (isSel) {
                if (item?.disabled) return play('error')
                play('confirm')
                onEquip?.(item?.id ?? null)
              } else move(i)
            }}
          />
        )
      })}
    </div>
  )
}

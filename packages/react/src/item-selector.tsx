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
  equipped?: boolean
  disabled?: boolean
}

export interface ItemSlotProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  item?: InventoryItem | null
  /** Enlarged, highlighted slot. */
  selected?: boolean
  /** Show the name label under the slot (default: when selected). */
  showName?: boolean
  size?: 'sm' | 'md' | 'lg'
}

/** A single equipment slot. `item` null/undefined renders the NONE slot. */
export const ItemSlot = React.forwardRef<HTMLDivElement, ItemSlotProps>(function ItemSlot(
  { item, selected, showName, size = 'md', className, ...rest },
  ref,
) {
  const empty = !item
  const name = item?.name ?? 'None'
  const countText =
    item?.count != null ? (item.max != null ? `${item.count}/${item.max}` : `x ${item.count}`) : null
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
        className,
      )}
      {...rest}
    >
      <div className="mgs-item-slot__box">
        <span className="mgs-item-slot__icon">{empty ? <MgsIcons.None /> : item.icon ?? <MgsIcons.Box />}</span>
        {countText && <span className={cn('mgs-item-slot__count', low && 'is-low')}>{countText}</span>}
        {item?.equipped && <span className="mgs-item-slot__eq">EQ</span>}
      </div>
      {(showName ?? selected) && <div className="mgs-item-slot__name">{name}</div>}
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
  /** Prepend a NONE slot (default true). */
  allowNone?: boolean
  label?: string
}

/** Equipment / weapon quick-select strip with arrow-key cycling. */
export function ItemSelector({
  items,
  value,
  defaultValue,
  onValueChange,
  onEquip,
  orientation = 'horizontal',
  allowNone = true,
  label = 'Equipment',
  className,
  ...rest
}: ItemSelectorProps) {
  const { play } = useSound()
  const slots: Array<InventoryItem | null> = allowNone ? [null, ...items] : items
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue: defaultValue !== undefined ? defaultValue : (allowNone ? null : items[0]?.id ?? null),
    onChange: onValueChange,
  })
  const index = Math.max(0, slots.findIndex((s) => (s?.id ?? null) === selected))
  const refs = React.useRef<Array<HTMLDivElement | null>>([])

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
    const n = nextIndex(e.key, index, slots.length, { orientation })
    if (n >= 0) {
      e.preventDefault()
      move(n)
    }
  }

  return (
    <div
      role="listbox"
      aria-label={label}
      aria-orientation={orientation}
      className={cn('mgs-item-selector', `mgs-item-selector--${orientation}`, className)}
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
            size={isSel ? 'lg' : 'md'}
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

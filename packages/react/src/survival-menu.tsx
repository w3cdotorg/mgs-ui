import * as React from 'react'
import { cn, nextIndex, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface SurvivalMenuItem {
  id: string
  label: React.ReactNode
  /** Shown in the description band while this row is highlighted. */
  description?: React.ReactNode
  disabled?: boolean
}

export interface SurvivalMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect' | 'defaultValue'> {
  items: SurvivalMenuItem[]
  /** Highlighted row id. */
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Enter / click on the highlighted row. */
  onSelect?: (item: SurvivalMenuItem) => void
  /** Show the highlighted row's description under the list (default true when any item has one). */
  showDescription?: boolean
  label?: string
}

/** Field menu: bullet + uppercase rows, the highlighted row drawn as a cream bar. */
export function SurvivalMenu({
  items,
  value,
  defaultValue,
  onValueChange,
  onSelect,
  showDescription,
  label = 'Survival viewer',
  className,
  ...rest
}: SurvivalMenuProps) {
  const { play } = useSound()
  const descId = React.useId()
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? items.find((i) => !i.disabled)?.id ?? '',
    onChange: onValueChange,
  })
  const index = Math.max(
    0,
    items.findIndex((i) => i.id === selected),
  )
  const refs = React.useRef<Array<HTMLButtonElement | null>>([])
  const current = items[index]
  const withDesc = showDescription ?? items.some((i) => i.description != null)

  const activate = (item: SurvivalMenuItem) => {
    if (item.disabled) return play('error')
    play('confirm')
    onSelect?.(item)
  }

  return (
    <div className={cn('mgs-survival-menu', className)} {...rest}>
      <div
        role="menu"
        aria-label={label}
        tabIndex={-1}
        aria-orientation="vertical"
        className="mgs-survival-menu__list"
        onKeyDown={(e) => {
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
          return (
            <button
              key={item.id}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="menuitem"
              tabIndex={active ? 0 : -1}
              aria-disabled={item.disabled || undefined}
              aria-describedby={active && withDesc && item.description != null ? descId : undefined}
              className={cn('mgs-survival-menu__row', active && 'is-active', item.disabled && 'is-disabled')}
              data-mgs-sound="cursor"
              onFocus={() => setSelected(item.id)}
              onPointerEnter={() => setSelected(item.id)}
              onClick={() => activate(item)}
            >
              <span className="mgs-survival-menu__bullet" aria-hidden="true" />
              <span className="mgs-survival-menu__label">{item.label}</span>
            </button>
          )
        })}
      </div>
      {withDesc && (
        <div className="mgs-survival-menu__description" id={descId}>
          {current?.description}
        </div>
      )}
    </div>
  )
}

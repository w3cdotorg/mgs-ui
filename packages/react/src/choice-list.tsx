import * as React from 'react'
import { cn, nextIndex, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface ChoiceOption {
  id: string
  label: React.ReactNode
  disabled?: boolean
}

export interface ChoiceListProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'onSelect' | 'defaultValue' | 'onChange'
> {
  options: ChoiceOption[]
  /** Highlighted option (controlled). */
  value?: string
  /** Highlighted option at first render; defaults to the first enabled option. */
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Enter, Space or click on an option. */
  onSelect?: (id: string) => void
  /** Layout and arrow-key axis. "both" lays out in a row and accepts every arrow key. */
  orientation?: 'vertical' | 'horizontal' | 'both'
}

/**
 * A short list of actions where one is highlighted, as in the "SAVE / DO NOT SAVE" prompt of a
 * radio call or the "CONTINUE / EXIT" line of a game-over screen. Arrow keys move the highlight,
 * Enter or Space picks it.
 */
export const ChoiceList = React.forwardRef<HTMLDivElement, ChoiceListProps>(function ChoiceList(
  { options, value, defaultValue, onValueChange, onSelect, orientation = 'vertical', className, onKeyDown, ...rest },
  ref,
) {
  const { play } = useSound()
  const firstEnabled = options.find((o) => !o.disabled)?.id ?? ''
  const [active, setActive] = useControllableState({
    value,
    defaultValue: defaultValue ?? firstEnabled,
    onChange: onValueChange,
  })
  const itemRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const enabled = options.filter((o) => !o.disabled)

  const move = (id: string, focus = true) => {
    setActive(id)
    if (focus) itemRefs.current.get(id)?.focus()
  }
  const select = (id: string) => {
    play('confirm')
    onSelect?.(id)
  }

  return (
    <div
      ref={ref}
      role="menu"
      aria-orientation={orientation === 'vertical' ? 'vertical' : 'horizontal'}
      className={cn(
        'mgs-choice-list',
        `mgs-choice-list--${orientation === 'vertical' ? 'vertical' : 'horizontal'}`,
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        const index = enabled.findIndex((o) => o.id === active)
        const next = nextIndex(event.key, index, enabled.length, { orientation })
        if (next !== -1 && enabled[next]) {
          event.preventDefault()
          play('cursor')
          move(enabled[next].id)
        }
      }}
      {...rest}
    >
      {options.map((option) => {
        const isActive = option.id === active
        return (
          <button
            key={option.id}
            ref={(node) => {
              if (node) itemRefs.current.set(option.id, node)
              else itemRefs.current.delete(option.id)
            }}
            type="button"
            role="menuitem"
            tabIndex={isActive ? 0 : -1}
            disabled={option.disabled}
            className={cn('mgs-choice-list__item', isActive && 'is-active')}
            onFocus={() => !option.disabled && setActive(option.id)}
            onPointerEnter={() => !option.disabled && setActive(option.id)}
            onClick={() => select(option.id)}
          >
            <span className="mgs-choice-list__bullet" aria-hidden="true" />
            <span className="mgs-choice-list__label">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
})

import * as React from 'react'
import { cn, Portal, useControllableState, useFloating, useOutsideClick } from './lib/utils'
import { useFloatingRef } from './overlay-shared'
import { useSound } from './sound'

export interface ComboboxOption {
  value: string
  label: string
  disabled?: boolean
  /** Secondary text shown at the right of the option. */
  hint?: React.ReactNode
}

export interface ComboboxProps {
  options: ComboboxOption[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  placeholder?: string
  /** Shown when the filter matches nothing. */
  emptyText?: React.ReactNode
  disabled?: boolean
  /** Custom filter (default: case-insensitive "contains" on the label). */
  filter?: (option: ComboboxOption, query: string) => boolean
  id?: string
  className?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}

const defaultFilter = (o: ComboboxOption, q: string) => o.label.toLowerCase().includes(q.trim().toLowerCase())

/** Filterable single-select: type to narrow the list, arrows to move, Enter to pick. */
export function Combobox({
  options,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  placeholder = 'Search…',
  emptyText = 'No match',
  disabled,
  filter = defaultFilter,
  id,
  className,
  ...aria
}: ComboboxProps) {
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  })
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [active, setActive] = React.useState(0)
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const listRef = React.useRef<HTMLUListElement | null>(null)
  const baseId = React.useId()
  const listId = `${baseId}-list`
  const { play } = useSound()
  const { style, update } = useFloating(wrapRef, listRef, open, { matchWidth: true, offset: 4 })
  const listCallbackRef = useFloatingRef(listRef, update)

  const filtered = React.useMemo(
    () => (query ? options.filter((o) => filter(o, query)) : options),
    [options, query, filter],
  )
  const selected = options.find((o) => o.value === value)
  const optionId = (i: number) => `${baseId}-opt-${i}`

  const close = () => {
    setOpen(false)
    setQuery('')
  }
  useOutsideClick([wrapRef, listRef], close, open)

  React.useEffect(() => {
    if (open) document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, open])

  const openList = () => {
    if (open || disabled) return
    const idx = filtered.findIndex((o) => o.value === value)
    setActive(Math.max(0, idx))
    setOpen(true)
    play('open')
  }
  const pick = (option: ComboboxOption | undefined) => {
    if (!option || option.disabled) return
    setValue(option.value)
    play('confirm')
    close()
  }
  const move = (dir: 1 | -1) => {
    if (filtered.length === 0) return
    let i = active
    for (let n = 0; n < filtered.length; n++) {
      i = (i + dir + filtered.length) % filtered.length
      if (!filtered[i].disabled) break
    }
    setActive(i)
  }

  return (
    <div
      ref={wrapRef}
      className={cn('mgs-combobox', open && 'mgs-combobox--open', className)}
      data-disabled={disabled || undefined}
    >
      <span className="mgs-combobox__prompt" aria-hidden="true">
        &gt;
      </span>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && filtered[active] ? optionId(active) : undefined}
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        className="mgs-combobox__input"
        placeholder={open ? (selected?.label ?? placeholder) : placeholder}
        value={open ? query : (selected?.label ?? '')}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          if (!open) {
            setOpen(true)
          }
        }}
        onClick={openList}
        onKeyDown={(e) => {
          // Typing while closed starts a fresh query instead of appending to the selected label.
          if (!open && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) openList()
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            if (!open) openList()
            else move(1)
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            if (!open) openList()
            else move(-1)
          } else if (e.key === 'Enter' && open) {
            e.preventDefault()
            pick(filtered[active])
          } else if (e.key === 'Escape' && open) {
            e.preventDefault()
            e.stopPropagation()
            close()
          } else if (e.key === 'Tab' && open) {
            close()
          }
        }}
        {...aria}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={open ? 'Close list' : 'Open list'}
        className="mgs-combobox__toggle"
        disabled={disabled}
        onClick={() => {
          if (open) close()
          else {
            openList()
            inputRef.current?.focus()
          }
        }}
      >
        <span className="mgs-select__chevron" aria-hidden="true" />
      </button>
      {open ? (
        <Portal anchor={wrapRef}>
          <ul ref={listCallbackRef} id={listId} role="listbox" className="mgs-menu mgs-combobox__list" style={style}>
            {filtered.length === 0 && <li className="mgs-combobox__empty">{emptyText}</li>}
            {filtered.map((o, i) => (
              <li
                key={o.value}
                id={optionId(i)}
                role="option"
                aria-selected={o.value === value}
                aria-disabled={o.disabled || undefined}
                data-highlighted={i === active || undefined}
                className="mgs-menu__item mgs-combobox__option"
                onPointerMove={() => {
                  if (!o.disabled && i !== active) {
                    setActive(i)
                    play('cursor')
                  }
                }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(o)}
              >
                <span>{o.label}</span>
                {o.hint != null && <span className="mgs-menu__shortcut">{o.hint}</span>}
              </li>
            ))}
          </ul>
        </Portal>
      ) : (
        <ul id={listId} role="listbox" hidden />
      )}
    </div>
  )
}

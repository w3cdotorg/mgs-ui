import * as React from 'react'
import { cn, nextIndex } from './lib/utils'
import { useSound } from './sound'

const OPTION_SELECTOR = '[role="option"]:not([aria-disabled="true"])'

interface CommandCtxValue {
  search: string
  setSearch: (s: string) => void
  active: string | null
  setActive: (id: string | null) => void
  listId: string
  count: number
  filter: (value: string, search: string, keywords?: string[]) => boolean
}
const CommandCtx = React.createContext<CommandCtxValue | null>(null)
function useCommand() {
  const ctx = React.useContext(CommandCtx)
  if (!ctx) throw new Error('Command parts must be used inside <Command>')
  return ctx
}

const defaultFilter = (value: string, search: string, keywords: string[] = []) => {
  const q = search.trim().toLowerCase()
  if (!q) return true
  return [value, ...keywords].some((s) => s.toLowerCase().includes(q))
}

export interface CommandProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible label of the palette. */
  label?: string
  /** Custom matcher (default: case-insensitive "contains" on value + keywords). */
  filter?: (value: string, search: string, keywords?: string[]) => boolean
}

/** Inline command palette: a search input filtering a keyboard-navigable list. */
export const Command = React.forwardRef<HTMLDivElement, CommandProps>(function Command(
  { label = 'Command menu', filter = defaultFilter, className, children, onKeyDown, ...rest },
  ref,
) {
  const [search, setSearch] = React.useState('')
  const [active, setActive] = React.useState<string | null>(null)
  const [count, setCount] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const listId = React.useId()

  const options = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>(OPTION_SELECTOR) ?? [])

  // Keep the visible count and the active option in sync with what is rendered.
  React.useLayoutEffect(() => {
    const opts = options()
    const total = rootRef.current?.querySelectorAll('[role="option"]').length ?? 0
    if (total !== count) setCount(total)
    if (!opts.some((o) => o.id === active)) setActive(opts[0]?.id ?? null)
  })
  // New search: highlight the first match.
  React.useLayoutEffect(() => {
    setActive(options()[0]?.id ?? null)
  }, [search])

  const ctx = React.useMemo(
    () => ({ search, setSearch, active, setActive, listId, count, filter }),
    [search, active, listId, count, filter],
  )

  return (
    <CommandCtx.Provider value={ctx}>
      <div
        ref={(node) => {
          rootRef.current = node
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        aria-label={label}
        className={cn('mgs-command', className)}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented) return
          const opts = options()
          const idx = opts.findIndex((o) => o.id === active)
          if (
            ['ArrowDown', 'ArrowUp'].includes(e.key) ||
            (e.key === 'Home' && e.ctrlKey) ||
            (e.key === 'End' && e.ctrlKey)
          ) {
            e.preventDefault()
            const next = nextIndex(e.key, idx, opts.length)
            const el = opts[next]
            if (el) {
              setActive(el.id)
              el.scrollIntoView({ block: 'nearest' })
            }
          } else if (e.key === 'Enter') {
            const el = opts[idx]
            if (el) {
              e.preventDefault()
              el.click()
            }
          }
        }}
        {...rest}
      >
        {children}
      </div>
    </CommandCtx.Provider>
  )
})

export const CommandInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function CommandInput({ className, onChange, ...rest }, ref) {
    const { search, setSearch, active, listId } = useCommand()
    return (
      <div className="mgs-command__input-wrap">
        <span className="mgs-command__prompt" aria-hidden="true">
          &gt;
        </span>
        <input
          ref={ref}
          type="text"
          role="combobox"
          aria-expanded={true}
          aria-controls={listId}
          aria-activedescendant={active ?? undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          className={cn('mgs-command__input', className)}
          value={search}
          onChange={(e) => {
            onChange?.(e)
            setSearch(e.target.value)
          }}
          {...rest}
        />
        <span className="mgs-command__caret" aria-hidden="true" />
      </div>
    )
  },
)

export const CommandList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function CommandList(
  { className, ...rest },
  ref,
) {
  const { listId } = useCommand()
  return <div ref={ref} id={listId} role="listbox" className={cn('mgs-command__list', className)} {...rest} />
})

export function CommandEmpty({ className, children = 'No results.', ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const { count } = useCommand()
  if (count > 0) return null
  return (
    <div role="presentation" className={cn('mgs-command__empty', className)} {...rest}>
      {children}
    </div>
  )
}

export interface CommandGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  heading?: React.ReactNode
}

export function CommandGroup({ heading, className, children, ...rest }: CommandGroupProps) {
  // Subscribe to the search so the group re-checks its visibility when its items filter out.
  useCommand()
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = React.useState(true)
  const headingId = React.useId()
  React.useLayoutEffect(() => {
    const has = ref.current?.querySelector('[role="option"]') != null
    if (has !== visible) setVisible(has)
  })
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={heading != null ? headingId : undefined}
      hidden={!visible}
      className={cn('mgs-command__group', className)}
      {...rest}
    >
      {heading != null && (
        <div id={headingId} className="mgs-menu__label">
          {heading}
        </div>
      )}
      {children}
    </div>
  )
}

export interface CommandItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Text used for filtering (defaults to the children when they are a string). */
  value?: string
  keywords?: string[]
  disabled?: boolean
  onSelect?: (value: string) => void
}

export const CommandItem = React.forwardRef<HTMLDivElement, CommandItemProps>(function CommandItem(
  { value, keywords, disabled, onSelect, className, children, onClick, ...rest },
  ref,
) {
  const { search, active, setActive, filter } = useCommand()
  const { play } = useSound()
  const id = React.useId()
  const text = value ?? (typeof children === 'string' ? children : '')
  if (!filter(text, search, keywords)) return null
  return (
    <div
      ref={ref}
      id={id}
      role="option"
      aria-selected={active === id}
      aria-disabled={disabled || undefined}
      data-highlighted={active === id || undefined}
      className={cn('mgs-menu__item', 'mgs-command__item', className)}
      onPointerMove={() => {
        if (!disabled && active !== id) {
          setActive(id)
          play('cursor')
        }
      }}
      onClick={(e) => {
        onClick?.(e)
        if (disabled) return
        play('confirm')
        onSelect?.(text)
      }}
      {...rest}
    >
      {children}
    </div>
  )
})

export function CommandSeparator({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const { search } = useCommand()
  if (search) return null
  return <div aria-hidden="true" className={cn('mgs-menu__separator', className)} {...rest} />
}

export function CommandShortcut({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('mgs-menu__shortcut', className)} {...rest} />
}

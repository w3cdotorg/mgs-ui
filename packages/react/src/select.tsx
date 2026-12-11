import * as React from 'react'
import {
  cn,
  composeRefs,
  Portal,
  useControllableState,
  useFloating,
  useOutsideClick,
  type Align,
  type Side,
} from './lib/utils'
import { handleRovingKey, useFloatingRef } from './overlay-shared'
import { useSound } from './sound'

const OPTION_SELECTOR = '[role="option"]:not([aria-disabled="true"])'

interface SelectCtxValue {
  value: string | undefined
  select: (value: string) => void
  open: boolean
  setOpen: (open: boolean) => void
  disabled: boolean
  triggerRef: React.RefObject<HTMLButtonElement | null>
  contentId: string
  items: React.MutableRefObject<Map<string, React.ReactNode>>
  /** Time of the last selection; swallows the synthetic click a Space keyup fires on the trigger. */
  lastSelect: React.MutableRefObject<number>
}
const SelectCtx = React.createContext<SelectCtxValue | null>(null)
function useSelect() {
  const ctx = React.useContext(SelectCtx)
  if (!ctx) throw new Error('Select parts must be used inside <Select>')
  return ctx
}
/** true while items are mounted only to register their labels (menu closed). */
const CollectCtx = React.createContext(false)

export interface SelectProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  /** Name for a hidden input, to take part in native form submission. */
  name?: string
  children: React.ReactNode
}

export function Select({
  value: valueProp,
  defaultValue,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  name,
  children,
}: SelectProps) {
  const [value, setValue] = useControllableState<string | undefined>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((v: string | undefined) => void) | undefined,
  })
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange })
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const items = React.useRef(new Map<string, React.ReactNode>())
  const contentId = React.useId()
  const lastSelect = React.useRef(0)
  const [version, force] = React.useReducer((x: number) => x + 1, 0)
  // Items register during layout; re-render once so SelectValue can show the label.
  React.useLayoutEffect(() => force(), [])

  const select = React.useCallback(
    (next: string) => {
      lastSelect.current = Date.now()
      setValue(next)
      setOpen(false)
      triggerRef.current?.focus()
    },
    [setValue, setOpen],
  )
  const ctx = React.useMemo(
    () => ({ value, select, open, setOpen, disabled, triggerRef, contentId, items, lastSelect }),
    // version: re-render consumers (SelectValue) once items have registered.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [value, select, open, setOpen, disabled, contentId, version],
  )
  return (
    <SelectCtx.Provider value={ctx}>
      {children}
      {name && <input type="hidden" name={name} value={value ?? ''} />}
    </SelectCtx.Provider>
  )
}

export interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(function SelectTrigger(
  { className, children, onClick, onKeyDown, ...rest },
  ref,
) {
  const { open, setOpen, disabled, triggerRef, contentId, lastSelect } = useSelect()
  const { play } = useSound()
  const openMenu = () => {
    if (disabled) return
    play('open')
    setOpen(true)
  }
  return (
    <button
      ref={composeRefs(triggerRef, ref)}
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      disabled={disabled}
      data-state={open ? 'open' : 'closed'}
      data-mgs-sound="cursor"
      className={cn('mgs-select__trigger', className)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (e.detail === 0 && Date.now() - lastSelect.current < 400) return
        if (open) setOpen(false)
        else openMenu()
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
          e.preventDefault()
          openMenu()
        }
      }}
      {...rest}
    >
      <span className="mgs-select__trigger-text">{children}</span>
      <span className="mgs-select__chevron" aria-hidden="true" />
    </button>
  )
})

export interface SelectValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  placeholder?: React.ReactNode
}

/** Shows the selected item's content, or the placeholder. */
export function SelectValue({ placeholder, className, ...rest }: SelectValueProps) {
  const { value, items } = useSelect()
  const label = value !== undefined ? items.current.get(value) : undefined
  return (
    <span
      className={cn('mgs-select__value', label === undefined && 'mgs-select__value--placeholder', className)}
      {...rest}
    >
      {label ?? placeholder}
    </span>
  )
}

export interface SelectContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: Side
  align?: Align
  sideOffset?: number
}

export const SelectContent = React.forwardRef<HTMLDivElement, SelectContentProps>(function SelectContent(
  { side = 'bottom', align = 'start', sideOffset = 4, className, style, children, onKeyDown, ...rest },
  ref,
) {
  const { open, setOpen, triggerRef, contentId } = useSelect()
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const {
    style: floating,
    side: placed,
    update,
  } = useFloating(triggerRef, contentRef, open, {
    side,
    align,
    offset: sideOffset,
    matchWidth: true,
  })
  useOutsideClick([contentRef, triggerRef], () => setOpen(false), open)
  const floatingRef = useFloatingRef(contentRef, update, ref)

  React.useEffect(() => {
    if (!open) return
    const id = requestAnimationFrame(() => {
      const root = contentRef.current
      const target =
        root?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') ??
        root?.querySelector<HTMLElement>(OPTION_SELECTOR)
      ;(target ?? root)?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest' })
    })
    return () => cancelAnimationFrame(id)
  }, [open])

  if (!open) {
    return (
      <CollectCtx.Provider value={true}>
        <div hidden aria-hidden="true">
          {children}
        </div>
      </CollectCtx.Provider>
    )
  }

  return (
    <Portal anchor={triggerRef}>
      <div
        ref={floatingRef}
        id={contentId}
        role="listbox"
        tabIndex={-1}
        data-side={placed}
        className={cn('mgs-menu', 'mgs-select__content', className)}
        style={{ ...floating, ...style }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented) return
          if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            setOpen(false)
            triggerRef.current?.focus()
          } else if (e.key === 'Tab') {
            e.preventDefault()
            setOpen(false)
            triggerRef.current?.focus()
          } else if (e.key === 'Enter' || e.key === ' ') {
            const active = document.activeElement as HTMLElement | null
            if (active?.getAttribute('role') === 'option') {
              e.preventDefault()
              active.click()
            }
          } else {
            handleRovingKey(e, contentRef.current, OPTION_SELECTOR)
          }
        }}
        {...rest}
      >
        {children}
      </div>
    </Portal>
  )
})

export interface SelectItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  disabled?: boolean
}

export const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem(
  { value, disabled, className, children, onClick, ...rest },
  ref,
) {
  const ctx = useSelect()
  const collecting = React.useContext(CollectCtx)
  const { play } = useSound()
  React.useLayoutEffect(() => {
    ctx.items.current.set(value, children)
  })
  if (collecting) return null
  const selected = ctx.value === value
  return (
    <div
      ref={ref}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      data-mgs-sound="cursor"
      className={cn('mgs-menu__item', 'mgs-select__item', className)}
      onClick={(e) => {
        onClick?.(e)
        if (disabled || e.defaultPrevented) return
        play('confirm')
        ctx.select(value)
      }}
      onPointerMove={(e) => {
        if (!disabled && document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true })
      }}
      {...rest}
    >
      <span className="mgs-select__item-text">{children}</span>
      <span className="mgs-select__indicator" aria-hidden="true" />
    </div>
  )
})

export function SelectGroup({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const collecting = React.useContext(CollectCtx)
  if (collecting) return <>{rest.children}</>
  return <div role="group" className={cn('mgs-select__group', className)} {...rest} />
}

export function SelectLabel({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const collecting = React.useContext(CollectCtx)
  if (collecting) return null
  return <div className={cn('mgs-menu__label', className)} {...rest} />
}

export function SelectSeparator({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const collecting = React.useContext(CollectCtx)
  if (collecting) return null
  return <div aria-hidden="true" className={cn('mgs-menu__separator', className)} {...rest} />
}

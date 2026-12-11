import * as React from 'react'
import { cn, composeRefs, useControllableState } from './lib/utils'
import {
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuShortcut,
  MenuSurface,
  type MenuContentProps,
} from './overlay-shared'
import { useSound } from './sound'

interface MenubarCtxValue {
  openValue: string | null
  setOpenValue: (value: string | null) => void
  focusValue: string | null
  setFocusValue: (value: string) => void
  barRef: React.RefObject<HTMLDivElement | null>
  /** Ordered menu values, by DOM order of their triggers. */
  getValues: () => string[]
}
const MenubarCtx = React.createContext<MenubarCtxValue | null>(null)
function useMenubar() {
  const ctx = React.useContext(MenubarCtx)
  if (!ctx) throw new Error('Menubar parts must be used inside <Menubar>')
  return ctx
}

interface MenubarMenuCtxValue {
  value: string
  triggerRef: React.RefObject<HTMLButtonElement | null>
}
const MenubarMenuCtx = React.createContext<MenubarMenuCtxValue | null>(null)
function useMenubarMenu() {
  const ctx = React.useContext(MenubarMenuCtx)
  if (!ctx) throw new Error('MenubarTrigger/MenubarContent must be used inside <MenubarMenu>')
  return ctx
}

export interface MenubarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  /** Value of the open menu (controlled). */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
}

export const Menubar = React.forwardRef<HTMLDivElement, MenubarProps>(function Menubar(
  { value, defaultValue = null, onValueChange, className, ...rest },
  ref,
) {
  const [openValue, setOpenValue] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const [focusValue, setFocusValue] = React.useState<string | null>(null)
  const barRef = React.useRef<HTMLDivElement | null>(null)
  const getValues = React.useCallback(
    () =>
      Array.from(barRef.current?.querySelectorAll<HTMLElement>('[data-menubar-value]') ?? []).map(
        (el) => el.dataset.menubarValue!,
      ),
    [],
  )
  React.useLayoutEffect(() => {
    const first = getValues()[0]
    if (focusValue === null && first) setFocusValue(first)
  }, [focusValue, getValues])

  const ctx = React.useMemo(
    () => ({ openValue, setOpenValue, focusValue, setFocusValue, barRef, getValues }),
    [openValue, setOpenValue, focusValue, getValues],
  )
  return (
    <MenubarCtx.Provider value={ctx}>
      <div
        ref={composeRefs(barRef, ref)}
        role="menubar"
        aria-orientation="horizontal"
        className={cn('mgs-menubar', className)}
        {...rest}
      />
    </MenubarCtx.Provider>
  )
})

export function MenubarMenu({ value, children }: { value?: string; children: React.ReactNode }) {
  const generated = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const ctx = React.useMemo(() => ({ value: value ?? generated, triggerRef }), [value, generated])
  return <MenubarMenuCtx.Provider value={ctx}>{children}</MenubarMenuCtx.Provider>
}

function focusTrigger(bar: HTMLElement | null, value: string) {
  bar?.querySelector<HTMLElement>(`[data-menubar-value="${CSS.escape(value)}"]`)?.focus()
}

export const MenubarTrigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function MenubarTrigger({ className, onClick, onKeyDown, onPointerEnter, onFocus, ...rest }, ref) {
    const bar = useMenubar()
    const { value, triggerRef } = useMenubarMenu()
    const { play } = useSound()
    const open = bar.openValue === value
    const move = (dir: 1 | -1) => {
      const values = bar.getValues()
      const idx = values.indexOf(value)
      const next = values[(idx + dir + values.length) % values.length]
      focusTrigger(bar.barRef.current, next)
      if (bar.openValue !== null) bar.setOpenValue(next)
    }
    return (
      <button
        ref={composeRefs(triggerRef, ref)}
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={open}
        data-menubar-value={value}
        data-state={open ? 'open' : 'closed'}
        tabIndex={bar.focusValue === value ? 0 : -1}
        className={cn('mgs-menubar__trigger', className)}
        data-mgs-sound="cursor"
        onFocus={(e) => {
          onFocus?.(e)
          bar.setFocusValue(value)
        }}
        onClick={(e) => {
          onClick?.(e)
          if (!open) play('open')
          bar.setOpenValue(open ? null : value)
        }}
        onPointerEnter={(e) => {
          onPointerEnter?.(e)
          if (bar.openValue !== null && !open) bar.setOpenValue(value)
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.key === 'ArrowRight') {
            e.preventDefault()
            move(1)
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault()
            move(-1)
          } else if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            play('open')
            bar.setOpenValue(value)
          }
        }}
        {...rest}
      />
    )
  },
)

export const MenubarContent = React.forwardRef<HTMLDivElement, MenuContentProps>(function MenubarContent(props, ref) {
  const bar = useMenubar()
  const { value, triggerRef } = useMenubarMenu()
  return (
    <MenuSurface
      ref={ref}
      open={bar.openValue === value}
      onClose={() => bar.setOpenValue(null)}
      anchorRef={triggerRef}
      insideRefs={[bar.barRef]}
      onExtraKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        e.preventDefault()
        const values = bar.getValues()
        const idx = values.indexOf(value)
        const next = values[(idx + (e.key === 'ArrowRight' ? 1 : -1) + values.length) % values.length]
        bar.setFocusValue(next)
        bar.setOpenValue(next)
      }}
      {...props}
    />
  )
})

export const MenubarItem = MenuItem
export const MenubarCheckboxItem = MenuCheckboxItem
export const MenubarLabel = MenuLabel
export const MenubarSeparator = MenuSeparator
export const MenubarShortcut = MenuShortcut
export const MenubarGroup = MenuGroup

import * as React from 'react'
import { cn, composeRefs, nextIndex, Portal, useFloating, useOutsideClick, type Align, type Side } from './lib/utils'
import { useSound } from './sound'

/* ------------------------------------------------------------------ */
/* Slot: merge props onto the single child element (asChild pattern)   */
/* ------------------------------------------------------------------ */

type AnyProps = Record<string, any>

export const Slot = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement> & AnyProps>(function Slot(
  { children, ...props },
  ref,
) {
  if (!React.isValidElement(children)) return null
  const child = children as React.ReactElement<AnyProps>
  const childProps = child.props as AnyProps
  const merged: AnyProps = { ...props, ...childProps }
  for (const key of Object.keys(props)) {
    const ours = (props as AnyProps)[key]
    const theirs = childProps[key]
    if (/^on[A-Z]/.test(key) && typeof ours === 'function' && typeof theirs === 'function') {
      merged[key] = (...args: unknown[]) => {
        theirs(...args)
        ours(...args)
      }
    }
  }
  merged.className = cn((props as AnyProps).className, childProps.className)
  merged.style = { ...(props as AnyProps).style, ...childProps.style }
  merged.ref = composeRefs(ref as React.Ref<HTMLElement>, childProps.ref)
  return React.cloneElement(child, merged)
})

export interface TriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Render the single child element as the trigger instead of a <button>. */
  asChild?: boolean
}

/** A <button type="button"> or, with asChild, the child element. */
export const TriggerButton = React.forwardRef<HTMLButtonElement, TriggerProps>(function TriggerButton(
  { asChild, ...props },
  ref,
) {
  if (asChild) return <Slot ref={ref as React.Ref<HTMLElement>} {...props} />
  return <button type="button" ref={ref} {...props} />
})

/**
 * Memoized callback ref for a floating element: stores the node and re-runs
 * positioning as soon as it is attached (Portal mounts its children one commit
 * after the open state flips, after useFloating's own layout effect).
 */
export function useFloatingRef<T extends HTMLElement>(
  contentRef: React.MutableRefObject<T | null>,
  update: () => void,
  forwarded?: React.Ref<T>,
): React.RefCallback<T> {
  return React.useMemo(() => {
    const assign = composeRefs(contentRef, forwarded)
    return (node: T | null) => {
      assign(node)
      if (node) update()
    }
  }, [contentRef, update, forwarded])
}

/* ------------------------------------------------------------------ */
/* Roving-focus helpers                                                */
/* ------------------------------------------------------------------ */

export const MENU_ITEM_SELECTOR =
  '[role="menuitem"]:not([aria-disabled="true"]),[role="menuitemcheckbox"]:not([aria-disabled="true"]),[role="menuitemradio"]:not([aria-disabled="true"])'

/** Move focus among `selector` items inside `container` for arrow/Home/End/typeahead keys. Returns true when handled. */
export function handleRovingKey(event: React.KeyboardEvent, container: HTMLElement | null, selector: string): boolean {
  if (!container) return false
  const items = Array.from(container.querySelectorAll<HTMLElement>(selector))
  if (items.length === 0) return false
  const current = items.indexOf(document.activeElement as HTMLElement)
  if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
    event.preventDefault()
    let idx = nextIndex(event.key, current, items.length)
    if (current === -1 && event.key === 'ArrowDown') idx = 0
    if (current === -1 && event.key === 'ArrowUp') idx = items.length - 1
    items[idx]?.focus({ preventScroll: false })
    return true
  }
  // Typeahead on printable characters.
  if (event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const char = event.key.toLowerCase()
    const ordered = [...items.slice(current + 1), ...items.slice(0, current + 1)]
    const match = ordered.find((el) => (el.textContent ?? '').trim().toLowerCase().startsWith(char))
    if (match) {
      match.focus()
      return true
    }
  }
  return false
}

/* ------------------------------------------------------------------ */
/* Shared menu surface + items (DropdownMenu, ContextMenu, Menubar)    */
/* ------------------------------------------------------------------ */

export type MenuCloseReason = 'escape' | 'outside' | 'select' | 'tab'

interface MenuCtxValue {
  close: (reason: MenuCloseReason) => void
}
const MenuCtx = React.createContext<MenuCtxValue>({ close: () => {} })

export interface MenuContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: Side
  align?: Align
  sideOffset?: number
}

interface MenuSurfaceProps extends MenuContentProps {
  open: boolean
  onClose: (reason: MenuCloseReason) => void
  /** Element the menu is positioned against. */
  anchorRef?: React.RefObject<HTMLElement | null>
  /** Viewport point the menu is positioned at (context menus). */
  point?: { x: number; y: number } | null
  /** Element that gets focus back after keyboard close / select. */
  returnFocusRef?: React.RefObject<HTMLElement | null>
  /** Elements counted as "inside" for outside-click detection. */
  insideRefs?: Array<React.RefObject<HTMLElement | null>>
  /** Extra key handling (menubar left/right). Called before default handling. */
  onExtraKeyDown?: (event: React.KeyboardEvent<HTMLDivElement>) => void
}

export const MenuSurface = React.forwardRef<HTMLDivElement, MenuSurfaceProps>(function MenuSurface(
  {
    open,
    onClose,
    anchorRef,
    point,
    returnFocusRef,
    insideRefs = [],
    onExtraKeyDown,
    side = 'bottom',
    align = 'start',
    sideOffset = 6,
    className,
    children,
    onKeyDown,
    style: styleProp,
    ...rest
  },
  ref,
) {
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const pointRef = React.useRef<HTMLSpanElement | null>(null)
  const anchor = point ? pointRef : (anchorRef ?? pointRef)
  const {
    style,
    side: placed,
    update,
  } = useFloating(anchor, contentRef, open, {
    side: point ? 'bottom' : side,
    align: point ? 'start' : align,
    offset: point ? 2 : sideOffset,
  })

  const close = React.useCallback(
    (reason: MenuCloseReason) => {
      onClose(reason)
      if (reason !== 'outside') (returnFocusRef ?? anchorRef)?.current?.focus()
    },
    [onClose, returnFocusRef, anchorRef],
  )

  useOutsideClick([contentRef, ...insideRefs], () => close('outside'), open)

  // Focus the first item once the menu is placed.
  React.useEffect(() => {
    if (!open) return
    const id = requestAnimationFrame(() => {
      const first = contentRef.current?.querySelector<HTMLElement>(MENU_ITEM_SELECTOR)
      ;(first ?? contentRef.current)?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(id)
  }, [open])

  const ctx = React.useMemo(() => ({ close }), [close])
  const floatingRef = useFloatingRef(contentRef, update, ref)
  if (!open) return null

  return (
    <Portal anchor={anchorRef}>
      {point && (
        <span
          ref={pointRef}
          aria-hidden="true"
          style={{ position: 'fixed', left: point.x, top: point.y, width: 0, height: 0 }}
        />
      )}
      <MenuCtx.Provider value={ctx}>
        <div
          ref={floatingRef}
          role="menu"
          tabIndex={-1}
          data-side={placed}
          className={cn('mgs-menu', className)}
          style={{ ...style, ...styleProp }}
          {...rest}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            onExtraKeyDown?.(event)
            if (event.defaultPrevented) return
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              close('escape')
              return
            }
            if (event.key === 'Tab') {
              event.preventDefault()
              close('tab')
              return
            }
            handleRovingKey(event, contentRef.current, MENU_ITEM_SELECTOR)
          }}
        >
          {children}
        </div>
      </MenuCtx.Provider>
    </Portal>
  )
})

export interface MenuItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Called on click / Enter / Space. Call event.preventDefault() to keep the menu open. */
  onSelect?: (event: Event) => void
  disabled?: boolean
  /** Indent to align with checkbox items. */
  inset?: boolean
  /** Red "dangerous action" styling. */
  destructive?: boolean
}

function useActivate(disabled: boolean | undefined, onSelect: ((e: Event) => void) | undefined, after?: () => void) {
  const { close } = React.useContext(MenuCtx)
  const { play } = useSound()
  return () => {
    if (disabled) return
    const ev = new Event('mgs.select', { cancelable: true })
    onSelect?.(ev)
    after?.()
    play('confirm')
    if (!ev.defaultPrevented) close('select')
  }
}

function itemHandlers(activate: () => void, disabled?: boolean) {
  return {
    onClick: activate,
    onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        activate()
      }
    },
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return
      if (document.activeElement !== event.currentTarget) event.currentTarget.focus({ preventScroll: true })
    },
  }
}

export const MenuItem = React.forwardRef<HTMLDivElement, MenuItemProps>(function MenuItem(
  { onSelect, disabled, inset, destructive, className, children, ...rest },
  ref,
) {
  const activate = useActivate(disabled, onSelect)
  return (
    <div
      ref={ref}
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-mgs-sound="cursor"
      className={cn(
        'mgs-menu__item',
        inset && 'mgs-menu__item--inset',
        destructive && 'mgs-menu__item--destructive',
        className,
      )}
      {...rest}
      {...itemHandlers(activate, disabled)}
    >
      {children}
    </div>
  )
})

export interface MenuCheckboxItemProps extends MenuItemProps {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export const MenuCheckboxItem = React.forwardRef<HTMLDivElement, MenuCheckboxItemProps>(function MenuCheckboxItem(
  { checked = false, onCheckedChange, onSelect, disabled, className, children, ...rest },
  ref,
) {
  const activate = useActivate(disabled, onSelect, () => onCheckedChange?.(!checked))
  return (
    <div
      ref={ref}
      role="menuitemcheckbox"
      aria-checked={checked}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-mgs-sound="cursor"
      className={cn('mgs-menu__item', 'mgs-menu__item--inset', className)}
      {...rest}
      {...itemHandlers(activate, disabled)}
    >
      <span className="mgs-menu__check" aria-hidden="true" data-checked={checked || undefined} />
      {children}
    </div>
  )
})

export function MenuLabel({ className, inset, ...rest }: React.HTMLAttributes<HTMLDivElement> & { inset?: boolean }) {
  return <div className={cn('mgs-menu__label', inset && 'mgs-menu__label--inset', className)} {...rest} />
}

export function MenuSeparator({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div role="separator" className={cn('mgs-menu__separator', className)} {...rest} />
}

export function MenuShortcut({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('mgs-menu__shortcut', className)} {...rest} />
}

export function MenuGroup(props: React.HTMLAttributes<HTMLDivElement>) {
  return <div role="group" {...props} />
}

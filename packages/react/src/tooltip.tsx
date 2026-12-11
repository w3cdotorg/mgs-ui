import * as React from 'react'
import { cn, composeRefs, Portal, useEscape, useFloating, type Align, type Side } from './lib/utils'
import { Slot, useFloatingRef } from './overlay-shared'

interface TooltipCtxValue {
  open: boolean
  show: (immediate?: boolean) => void
  hide: () => void
  triggerRef: React.RefObject<HTMLElement | null>
  contentId: string
}
const TooltipCtx = React.createContext<TooltipCtxValue | null>(null)
function useTooltip() {
  const ctx = React.useContext(TooltipCtx)
  if (!ctx) throw new Error('Tooltip parts must be used inside <Tooltip>')
  return ctx
}

export interface TooltipProps {
  /** Hover delay before showing, in ms (default 400). Focus shows it immediately. */
  delayDuration?: number
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function Tooltip({ delayDuration = 400, open: openProp, onOpenChange, children }: TooltipProps) {
  const [inner, setInner] = React.useState(false)
  const open = openProp ?? inner
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentId = React.useId()
  const set = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange],
  )
  const show = React.useCallback(
    (immediate?: boolean) => {
      clearTimeout(timer.current)
      if (immediate) set(true)
      else timer.current = setTimeout(() => set(true), delayDuration)
    },
    [delayDuration, set],
  )
  const hide = React.useCallback(() => {
    clearTimeout(timer.current)
    set(false)
  }, [set])
  React.useEffect(() => () => clearTimeout(timer.current), [])
  useEscape(hide, open)
  const ctx = React.useMemo(() => ({ open, show, hide, triggerRef, contentId }), [open, show, hide, contentId])
  return <TooltipCtx.Provider value={ctx}>{children}</TooltipCtx.Provider>
}

export interface TooltipTriggerProps extends React.HTMLAttributes<HTMLElement> {
  /** Use the child element as the trigger (default: true — tooltips usually wrap a button). */
  asChild?: boolean
}

export const TooltipTrigger = React.forwardRef<HTMLElement, TooltipTriggerProps>(function TooltipTrigger(
  { asChild = true, children, ...rest },
  ref,
) {
  const { open, show, hide, triggerRef, contentId } = useTooltip()
  const props = {
    ref: composeRefs(triggerRef, ref),
    'aria-describedby': open ? contentId : undefined,
    'data-state': open ? 'open' : 'closed',
    onPointerEnter: () => show(),
    onPointerLeave: hide,
    onFocus: () => show(true),
    onBlur: hide,
    onPointerDown: hide,
    ...rest,
  }
  if (asChild && React.isValidElement(children)) return <Slot {...props}>{children}</Slot>
  return (
    <span tabIndex={0} className="mgs-tooltip__trigger" {...props}>
      {children}
    </span>
  )
})

export interface TooltipContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: Side
  align?: Align
  sideOffset?: number
}

export const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(function TooltipContent(
  { side = 'top', align = 'center', sideOffset = 6, className, style, ...rest },
  ref,
) {
  const { open, triggerRef, contentId } = useTooltip()
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const {
    style: floating,
    side: placed,
    update,
  } = useFloating(triggerRef, contentRef, open, { side, align, offset: sideOffset })
  const floatingRef = useFloatingRef(contentRef, update, ref)
  if (!open) return null
  return (
    <Portal anchor={triggerRef}>
      <div
        ref={floatingRef}
        id={contentId}
        role="tooltip"
        data-side={placed}
        className={cn('mgs-tooltip', className)}
        style={{ ...floating, ...style }}
        {...rest}
      />
    </Portal>
  )
})

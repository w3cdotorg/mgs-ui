import * as React from 'react'
import { cn, composeRefs, Portal, useEscape, useFloating, type Align, type Side } from './lib/utils'
import { Panel } from './panel'
import { Slot, useFloatingRef } from './overlay-shared'

interface HoverCardCtxValue {
  open: boolean
  scheduleOpen: () => void
  scheduleClose: () => void
  cancel: () => void
  triggerRef: React.RefObject<HTMLElement | null>
  contentId: string
}
const HoverCardCtx = React.createContext<HoverCardCtxValue | null>(null)
function useHoverCard() {
  const ctx = React.useContext(HoverCardCtx)
  if (!ctx) throw new Error('HoverCard parts must be used inside <HoverCard>')
  return ctx
}

export interface HoverCardProps {
  openDelay?: number
  closeDelay?: number
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

/** Rich preview shown on hover or focus; stays open while the pointer is over it. */
export function HoverCard({ openDelay = 500, closeDelay = 250, onOpenChange, children }: HoverCardProps) {
  const [open, setOpenState] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const contentId = React.useId()
  const setOpen = React.useCallback(
    (next: boolean) => {
      setOpenState(next)
      onOpenChange?.(next)
    },
    [onOpenChange],
  )
  const cancel = React.useCallback(() => clearTimeout(timer.current), [])
  const scheduleOpen = React.useCallback(() => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(true), openDelay)
  }, [openDelay, setOpen])
  const scheduleClose = React.useCallback(() => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(false), closeDelay)
  }, [closeDelay, setOpen])
  React.useEffect(() => () => clearTimeout(timer.current), [])
  useEscape(() => setOpen(false), open)
  const ctx = React.useMemo(
    () => ({ open, scheduleOpen, scheduleClose, cancel, triggerRef, contentId }),
    [open, scheduleOpen, scheduleClose, cancel, contentId],
  )
  return <HoverCardCtx.Provider value={ctx}>{children}</HoverCardCtx.Provider>
}

export const HoverCardTrigger = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement> & { asChild?: boolean }>(
  function HoverCardTrigger({ asChild = true, children, ...rest }, ref) {
    const { open, scheduleOpen, scheduleClose, triggerRef, contentId } = useHoverCard()
    const props = {
      ref: composeRefs(triggerRef, ref),
      'aria-describedby': open ? contentId : undefined,
      'data-state': open ? 'open' : 'closed',
      onPointerEnter: scheduleOpen,
      onPointerLeave: scheduleClose,
      onFocus: scheduleOpen,
      onBlur: scheduleClose,
      ...rest,
    }
    if (asChild && React.isValidElement(children)) return <Slot {...props}>{children}</Slot>
    return (
      <span tabIndex={0} className="mgs-hover-card__trigger" {...props}>
        {children}
      </span>
    )
  },
)

export interface HoverCardContentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  side?: Side
  align?: Align
  sideOffset?: number
  title?: React.ReactNode
}

export const HoverCardContent = React.forwardRef<HTMLDivElement, HoverCardContentProps>(function HoverCardContent(
  { side = 'bottom', align = 'center', sideOffset = 8, title, className, style, ...rest },
  ref,
) {
  const { open, scheduleClose, cancel, triggerRef, contentId } = useHoverCard()
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const { style: floating, side: placed, update } = useFloating(triggerRef, contentRef, open, { side, align, offset: sideOffset })
  const floatingRef = useFloatingRef(contentRef, update, ref)
  if (!open) return null
  return (
    <Portal anchor={triggerRef}>
      <Panel
        ref={floatingRef}
        id={contentId}
        role="dialog"
        compact
        raised
        title={title}
        data-side={placed}
        className={cn('mgs-hover-card', className)}
        style={{ ...floating, ...style }}
        onPointerEnter={cancel}
        onPointerLeave={scheduleClose}
        {...rest}
      />
    </Portal>
  )
})

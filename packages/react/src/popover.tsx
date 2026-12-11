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
import { Panel } from './panel'
import { TriggerButton, useFloatingRef, type TriggerProps } from './overlay-shared'
import { useSound } from './sound'

interface PopoverCtxValue {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
  contentId: string
}
const PopoverCtx = React.createContext<PopoverCtxValue | null>(null)
function usePopover() {
  const ctx = React.useContext(PopoverCtx)
  if (!ctx) throw new Error('Popover parts must be used inside <Popover>')
  return ctx
}

export interface PopoverProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function Popover({ open: openProp, defaultOpen = false, onOpenChange, children }: PopoverProps) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange })
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const contentId = React.useId()
  const ctx = React.useMemo(() => ({ open, setOpen, triggerRef, contentId }), [open, setOpen, contentId])
  return <PopoverCtx.Provider value={ctx}>{children}</PopoverCtx.Provider>
}

export const PopoverTrigger = React.forwardRef<HTMLButtonElement, TriggerProps>(function PopoverTrigger(
  { onClick, ...rest },
  ref,
) {
  const { open, setOpen, triggerRef, contentId } = usePopover()
  const { play } = useSound()
  return (
    <TriggerButton
      ref={composeRefs(triggerRef, ref)}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      data-state={open ? 'open' : 'closed'}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        play(open ? 'close' : 'open')
        setOpen(!open)
      }}
      {...rest}
    />
  )
})

export interface PopoverContentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  side?: Side
  align?: Align
  sideOffset?: number
  /** Optional title strip. */
  title?: React.ReactNode
}

export const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent(
  { side = 'bottom', align = 'center', sideOffset = 8, title, className, style, children, onKeyDown, ...rest },
  ref,
) {
  const { open, setOpen, triggerRef, contentId } = usePopover()
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const {
    style: floating,
    side: placed,
    update,
  } = useFloating(triggerRef, contentRef, open, { side, align, offset: sideOffset })
  useOutsideClick([contentRef, triggerRef], () => setOpen(false), open)
  const floatingRef = useFloatingRef(contentRef, update, ref)

  React.useEffect(() => {
    if (!open) return
    const id = requestAnimationFrame(() => contentRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(id)
  }, [open])

  if (!open) return null
  return (
    <Portal anchor={triggerRef}>
      <Panel
        ref={floatingRef}
        id={contentId}
        role="dialog"
        tabIndex={-1}
        compact
        raised
        title={title}
        data-side={placed}
        className={cn('mgs-popover', className)}
        style={{ ...floating, ...style }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.key === 'Escape' && !e.defaultPrevented) {
            e.stopPropagation()
            setOpen(false)
            triggerRef.current?.focus()
          }
        }}
        {...rest}
      >
        {children}
      </Panel>
    </Portal>
  )
})

export const PopoverClose = React.forwardRef<HTMLButtonElement, TriggerProps>(function PopoverClose(
  { onClick, ...rest },
  ref,
) {
  const { setOpen, triggerRef } = usePopover()
  return (
    <TriggerButton
      ref={ref}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        setOpen(false)
        triggerRef.current?.focus()
      }}
      {...rest}
    />
  )
})

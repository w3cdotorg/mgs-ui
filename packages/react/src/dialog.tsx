import * as React from 'react'
import { cn, composeRefs, Portal, useControllableState, useEscape, useFocusTrap } from './lib/utils'
import { Panel } from './panel'
import { TriggerButton, type TriggerProps } from './overlay-shared'
import { useSound } from './sound'

export type DialogKind = 'dialog' | 'alertdialog'

interface DialogCtxValue {
  open: boolean
  setOpen: (open: boolean) => void
  kind: DialogKind
  titleId: string
  descriptionId: string
  contentId: string
  triggerRef: React.RefObject<HTMLButtonElement | null>
}
const DialogCtx = React.createContext<DialogCtxValue | null>(null)
export function useDialogContext() {
  const ctx = React.useContext(DialogCtx)
  if (!ctx) throw new Error('Dialog parts must be used inside <Dialog>, <AlertDialog> or <Drawer>')
  return ctx
}

export interface DialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

/** Internal root shared by Dialog, AlertDialog and Drawer. */
export function DialogRoot({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  kind,
  children,
}: DialogProps & { kind: DialogKind }) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange })
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const base = React.useId()
  const { play } = useSound()
  const prev = React.useRef(open)
  React.useEffect(() => {
    if (open && !prev.current) play(kind === 'alertdialog' ? 'alert' : 'open')
    if (!open && prev.current) play('close')
    prev.current = open
  }, [open, kind, play])
  const ctx = React.useMemo(
    () => ({
      open,
      setOpen,
      kind,
      titleId: `${base}-title`,
      descriptionId: `${base}-desc`,
      contentId: `${base}-content`,
      triggerRef,
    }),
    [open, setOpen, kind, base],
  )
  return <DialogCtx.Provider value={ctx}>{children}</DialogCtx.Provider>
}

export function Dialog(props: DialogProps) {
  return <DialogRoot kind="dialog" {...props} />
}

export const DialogTrigger = React.forwardRef<HTMLButtonElement, TriggerProps>(function DialogTrigger(
  { onClick, ...rest },
  ref,
) {
  const { open, setOpen, triggerRef, contentId, kind } = useDialogContext()
  return (
    <TriggerButton
      ref={composeRefs(triggerRef, ref)}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      data-state={open ? 'open' : 'closed'}
      data-kind={kind}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) setOpen(true)
      }}
      {...rest}
    />
  )
})

export type DrawerSide = 'left' | 'right' | 'top' | 'bottom'

export interface DialogContentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Show the ✕ close button in the corner (default: true for dialogs and drawers, false for alert dialogs). */
  showClose?: boolean
  /** Close when the backdrop is clicked (default: true, never for alert dialogs). */
  dismissible?: boolean
  /** Optional header strip label, like a Panel title. */
  title?: React.ReactNode
  /** @internal layout used by Drawer. */
  variant?: 'dialog' | 'drawer'
  /** @internal Drawer side. */
  side?: DrawerSide
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { showClose, dismissible, title, variant = 'dialog', side = 'right', className, children, ...rest },
  ref,
) {
  const { open, setOpen, kind, titleId, descriptionId, contentId, triggerRef } = useDialogContext()
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const isAlert = kind === 'alertdialog'
  const canDismiss = !isAlert && dismissible !== false
  // The portal mounts one commit after `open`; trap focus once the node exists.
  const [mountedNode, setMountedNode] = React.useState<HTMLDivElement | null>(null)
  const nodeRef = React.useMemo(() => composeRefs<HTMLDivElement>(contentRef, ref, setMountedNode), [ref])
  useFocusTrap(contentRef, open && mountedNode !== null)
  useEscape(() => setOpen(false), open)

  React.useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prev
    }
  }, [open])

  if (!open) return null
  const withClose = showClose ?? !isAlert
  return (
    <Portal anchor={triggerRef}>
      <div
        className={cn('mgs-dialog__overlay', variant === 'drawer' && 'mgs-drawer__overlay')}
        data-state="open"
        onPointerDown={(e) => {
          if (canDismiss && e.target === e.currentTarget) setOpen(false)
        }}
      >
        <Panel
          ref={nodeRef}
          id={contentId}
          role={kind}
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          tabIndex={-1}
          glow={!isAlert}
          danger={isAlert}
          title={title}
          data-side={variant === 'drawer' ? side : undefined}
          className={cn(
            variant === 'drawer' ? ['mgs-drawer', `mgs-drawer--${side}`].join(' ') : 'mgs-dialog',
            isAlert && 'mgs-dialog--alert',
            className,
          )}
          {...rest}
        >
          {children}
          {withClose && (
            <button
              type="button"
              className="mgs-dialog__close"
              aria-label="Close"
              data-mgs-sound="cursor"
              onClick={() => setOpen(false)}
            >
              <span aria-hidden="true">✕</span>
            </button>
          )}
        </Panel>
      </div>
    </Portal>
  )
})

export function DialogHeader({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mgs-dialog__header', className)} {...rest} />
}

export function DialogFooter({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mgs-dialog__footer', className)} {...rest} />
}

export const DialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  function DialogTitle({ className, ...rest }, ref) {
    const { titleId } = useDialogContext()
    return <h2 ref={ref} id={titleId} className={cn('mgs-dialog__title', className)} {...rest} />
  },
)

export const DialogDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  function DialogDescription({ className, ...rest }, ref) {
    const { descriptionId } = useDialogContext()
    return <p ref={ref} id={descriptionId} className={cn('mgs-dialog__description', className)} {...rest} />
  },
)

/** Closes the dialog. Renders a .mgs-button, or its child with asChild. */
export const DialogClose = React.forwardRef<HTMLButtonElement, TriggerProps>(function DialogClose(
  { onClick, className, asChild, ...rest },
  ref,
) {
  const { setOpen } = useDialogContext()
  return (
    <TriggerButton
      ref={ref}
      asChild={asChild}
      className={cn(!asChild && 'mgs-button', className)}
      data-mgs-sound="cursor"
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) setOpen(false)
      }}
      {...rest}
    />
  )
})

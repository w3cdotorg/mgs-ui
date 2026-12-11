import * as React from 'react'
import { cn } from './lib/utils'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  useDialogContext,
  type DialogContentProps,
  type DialogProps,
} from './dialog'
import type { TriggerProps } from './overlay-shared'

export type AlertDialogProps = DialogProps

/** Modal confirmation that must be answered: no backdrop dismiss, focus trapped, Escape cancels. */
export function AlertDialog(props: AlertDialogProps) {
  return <DialogRoot kind="alertdialog" {...props} />
}

export const AlertDialogTrigger = DialogTrigger
export const AlertDialogContent = React.forwardRef<HTMLDivElement, Omit<DialogContentProps, 'variant' | 'side'>>(
  function AlertDialogContent(props, ref) {
    return <DialogContent ref={ref} {...props} />
  },
)
export const AlertDialogHeader = DialogHeader
export const AlertDialogFooter = DialogFooter
export const AlertDialogTitle = DialogTitle
export const AlertDialogDescription = DialogDescription

export interface AlertDialogActionProps extends TriggerProps {
  /** Red destructive styling. */
  destructive?: boolean
}

/** Confirms: runs onClick, then closes (unless the event is prevented). */
export const AlertDialogAction = React.forwardRef<HTMLButtonElement, AlertDialogActionProps>(function AlertDialogAction(
  { destructive, className, ...rest },
  ref,
) {
  useDialogContext()
  return (
    <DialogClose
      ref={ref}
      className={cn('mgs-dialog__action', destructive && 'mgs-dialog__action--destructive', className)}
      {...rest}
    />
  )
})

/** Cancels and closes. */
export const AlertDialogCancel = React.forwardRef<HTMLButtonElement, TriggerProps>(function AlertDialogCancel(
  { className, ...rest },
  ref,
) {
  return <DialogClose ref={ref} className={cn('mgs-dialog__cancel', className)} {...rest} />
})

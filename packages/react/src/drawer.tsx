import * as React from 'react'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps,
  type DialogProps,
  type DrawerSide,
} from './dialog'

export type DrawerProps = DialogProps
export type { DrawerSide }

/** A dialog that slides in from a screen edge. */
export function Drawer(props: DrawerProps) {
  return <DialogRoot kind="dialog" {...props} />
}

export interface DrawerContentProps extends Omit<DialogContentProps, 'variant'> {
  side?: DrawerSide
}

export const DrawerContent = React.forwardRef<HTMLDivElement, DrawerContentProps>(function DrawerContent(
  { side = 'right', ...rest },
  ref,
) {
  return <DialogContent ref={ref} variant="drawer" side={side} {...rest} />
})

export const DrawerTrigger = DialogTrigger
export const DrawerHeader = DialogHeader
export const DrawerFooter = DialogFooter
export const DrawerTitle = DialogTitle
export const DrawerDescription = DialogDescription
export const DrawerClose = DialogClose

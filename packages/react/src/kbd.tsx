import * as React from 'react'
import { cn } from './lib/utils'

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {}

/** Keyboard / controller button hint. */
export function Kbd({ className, ...rest }: KbdProps) {
  return <kbd className={cn('mgs-kbd', className)} {...rest} />
}

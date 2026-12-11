import * as React from 'react'
import { cn } from './lib/utils'

export type BadgeVariant = 'default' | 'accent' | 'outline' | 'success' | 'warning' | 'danger' | 'info'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  /** Small status dot before the label. */
  dot?: boolean
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = 'default', dot, className, children, ...rest },
  ref,
) {
  return (
    <span ref={ref} className={cn('mgs-badge', `mgs-badge--${variant}`, className)} {...rest}>
      {dot && <span className="mgs-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  )
})

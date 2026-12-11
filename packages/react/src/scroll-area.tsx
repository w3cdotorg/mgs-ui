import * as React from 'react'
import { cn } from './lib/utils'

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max height of the viewport (number = px). */
  maxHeight?: number | string
  /** Scroll direction (default vertical). */
  orientation?: 'vertical' | 'horizontal' | 'both'
  /** Accessible name; when given the viewport becomes a focusable region. */
  label?: string
}

/** Themed scroll container with HUD-style scrollbars and edge fades. */
export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { maxHeight, orientation = 'vertical', label, className, style, children, ...rest },
  ref,
) {
  return (
    <div className={cn('mgs-scroll-area', className)} {...rest}>
      <div
        ref={ref}
        className={cn('mgs-scroll-area__viewport', `mgs-scroll-area__viewport--${orientation}`)}
        style={{ maxHeight, ...style }}
        tabIndex={0}
        role={label ? 'region' : undefined}
        aria-label={label}
      >
        {children}
      </div>
    </div>
  )
})

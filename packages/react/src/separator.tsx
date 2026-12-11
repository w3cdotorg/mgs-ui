import * as React from 'react'
import { cn } from './lib/utils'

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  /** Text shown in the middle of a horizontal separator. */
  label?: React.ReactNode
  /** Purely visual (no separator role). Default true. */
  decorative?: boolean
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(function Separator(
  { orientation = 'horizontal', label, decorative = true, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : orientation}
      className={cn(
        'mgs-separator',
        `mgs-separator--${orientation}`,
        label != null && 'mgs-separator--labelled',
        className,
      )}
      {...rest}
    >
      {label != null && orientation === 'horizontal' && <span className="mgs-separator__label">{label}</span>}
    </div>
  )
})

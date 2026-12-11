import * as React from 'react'
import { cn } from './lib/utils'

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Show a required marker. */
  required?: boolean
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { required, className, children, ...rest },
  ref,
) {
  return (
    <label ref={ref} className={cn('mgs-label-text', className)} {...rest}>
      {children}
      {required && (
        <span className="mgs-label-text__required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  )
})

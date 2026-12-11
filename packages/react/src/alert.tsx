import * as React from 'react'
import { cn } from './lib/utils'

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger'

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant
  /** Custom leading icon; defaults to a variant glyph. Pass null to hide. */
  icon?: React.ReactNode
}

const GLYPH: Record<AlertVariant, string> = { info: 'i', success: '✓', warning: '!', danger: '!!' }

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { variant = 'info', icon, className, children, role, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role={role ?? (variant === 'danger' || variant === 'warning' ? 'alert' : 'status')}
      className={cn('mgs-alert', `mgs-alert--${variant}`, className)}
      {...rest}
    >
      {icon !== null && (
        <span className="mgs-alert__icon" aria-hidden="true">
          {icon ?? GLYPH[variant]}
        </span>
      )}
      <div className="mgs-alert__body">{children}</div>
    </div>
  )
})

export const AlertTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function AlertTitle({ className, ...rest }, ref) {
    return <div ref={ref} className={cn('mgs-alert__title', className)} {...rest} />
  },
)

export const AlertDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function AlertDescription({ className, ...rest }, ref) {
    return <div ref={ref} className={cn('mgs-alert__description', className)} {...rest} />
  },
)

import * as React from 'react'
import { cn } from './lib/utils'

export type SpinnerVariant = 'bars' | 'radar'

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: SpinnerVariant
  size?: 'sm' | 'md' | 'lg'
  /** Accessible label (default "Loading"). */
  label?: string
}

export function Spinner({ variant = 'bars', size = 'md', label = 'Loading', className, ...rest }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn('mgs-spinner', `mgs-spinner--${variant}`, `mgs-spinner--${size}`, className)}
      {...rest}
    >
      {variant === 'bars' ? (
        <span className="mgs-spinner__bars" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </span>
      ) : (
        <span className="mgs-spinner__radar" aria-hidden="true">
          <span className="mgs-spinner__sweep" />
          <span className="mgs-spinner__blip" />
        </span>
      )}
    </span>
  )
}

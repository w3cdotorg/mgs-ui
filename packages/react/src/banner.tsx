import * as React from 'react'
import { cn } from './lib/utils'

export type BannerVariant = 'default' | 'danger' | 'warning' | 'info'

export interface BannerProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BannerVariant
  /** Scroll the text like a ticker (disabled under reduced motion). */
  marquee?: boolean
  /** Marquee loop duration in seconds (default 12). */
  duration?: number
}

/** Status ticker line, e.g. "INTRUDER DETECTED". */
export function Banner({
  variant = 'default',
  marquee = false,
  duration = 12,
  className,
  style,
  children,
  ...rest
}: BannerProps) {
  return (
    <div
      role="status"
      className={cn('mgs-banner', `mgs-banner--${variant}`, marquee && 'mgs-banner--marquee', className)}
      style={{ ...style, ['--mgs-banner-duration' as string]: `${duration}s` }}
      {...rest}
    >
      {marquee ? (
        <div className="mgs-banner__track">
          <span className="mgs-banner__text">{children}</span>
          <span className="mgs-banner__text" aria-hidden="true">
            {children}
          </span>
        </div>
      ) : (
        <span className="mgs-banner__text">{children}</span>
      )}
    </div>
  )
}

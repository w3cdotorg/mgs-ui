import * as React from 'react'
import { cn } from './lib/utils'

export interface PauseOverlayProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Rendered only while true (default true). */
  open?: boolean
  /** Big caption (default "Pause"). */
  title?: React.ReactNode
  /** Area name shown as "- Location -". */
  location?: React.ReactNode
  /** Cover the viewport instead of the nearest positioned ancestor. */
  fullscreen?: boolean
  /** Extra content under the location (hints, buttons...). */
  children?: React.ReactNode
}

/** Dimmed pause screen: wide-caps title and the current location. */
export function PauseOverlay({
  open = true,
  title = 'Pause',
  location,
  fullscreen,
  className,
  children,
  ...rest
}: PauseOverlayProps) {
  if (!open) return null
  return (
    <div
      className={cn('mgs-pause', fullscreen && 'mgs-pause--fullscreen', className)}
      role="status"
      aria-live="polite"
      {...rest}
    >
      <div className="mgs-pause__title">{title}</div>
      {location != null && (
        <div className="mgs-pause__location">
          <span aria-hidden="true">- </span>
          {location}
          <span aria-hidden="true"> -</span>
        </div>
      )}
      {children != null && <div className="mgs-pause__extra">{children}</div>}
    </div>
  )
}

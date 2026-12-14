import * as React from 'react'
import { cn, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface MissionLogProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'onChange'> {
  /** Header title (default "Mission log"). */
  title?: React.ReactNode
  /** One entry per page. */
  pages: React.ReactNode[]
  /** Current page, starting at 0 (controlled). */
  page?: number
  defaultPage?: number
  onPageChange?: (page: number) => void
  /** Shows an exit button when provided. */
  onExit?: () => void
  exitLabel?: React.ReactNode
}

/**
 * Paged text reader: a header, a tinted reading panel and a footer with the page count, previous
 * / next buttons and an exit. Left / Right and PageUp / PageDown turn the pages.
 */
export const MissionLog = React.forwardRef<HTMLDivElement, MissionLogProps>(function MissionLog(
  {
    title = 'Mission log',
    pages,
    page,
    defaultPage = 0,
    onPageChange,
    onExit,
    exitLabel = 'Exit',
    className,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const { play } = useSound()
  const titleId = React.useId()
  const count = pages.length
  const [current, setCurrent] = useControllableState({ value: page, defaultValue: defaultPage, onChange: onPageChange })
  const index = Math.min(Math.max(0, current), Math.max(0, count - 1))
  const go = (next: number) => {
    const clamped = Math.min(Math.max(0, next), count - 1)
    if (clamped === index) return
    play('cursor')
    setCurrent(clamped)
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titleId}
      className={cn('mgs-mission-log', className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === 'ArrowRight' || event.key === 'PageDown') {
          event.preventDefault()
          go(index + 1)
        } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
          event.preventDefault()
          go(index - 1)
        }
      }}
      {...rest}
    >
      <div className="mgs-mission-log__header">
        <h2 className="mgs-mission-log__title" id={titleId}>
          {title}
        </h2>
      </div>
      {/* Scrollable when a page is long, so it must be reachable by keyboard. */}
      <div className="mgs-mission-log__page" tabIndex={0} role="region" aria-labelledby={titleId} aria-live="polite">
        {pages[index]}
      </div>
      <div className="mgs-mission-log__footer">
        <span className="mgs-mission-log__count" aria-label={`Page ${index + 1} of ${count}`}>
          {index + 1} / {count}
        </span>
        <button
          type="button"
          className="mgs-mission-log__nav mgs-mission-log__nav--prev"
          aria-label="Previous page"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        />
        <button
          type="button"
          className="mgs-mission-log__nav mgs-mission-log__nav--next"
          aria-label="Next page"
          disabled={index >= count - 1}
          onClick={() => go(index + 1)}
        />
        {onExit && (
          <button
            type="button"
            className="mgs-mission-log__exit"
            onClick={() => {
              play('cancel')
              onExit()
            }}
          >
            {exitLabel}
          </button>
        )}
      </div>
    </div>
  )
})

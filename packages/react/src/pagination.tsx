import * as React from 'react'
import { cn } from './lib/utils'
import { useSound } from './sound'

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Current page, 1-based. */
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  /** Pages shown on each side of the current one (default 1). */
  siblings?: number
}

type PageItem = number | 'gap-start' | 'gap-end'

export function getPageItems(page: number, pageCount: number, siblings = 1): PageItem[] {
  const total = siblings * 2 + 5
  if (pageCount <= total) return Array.from({ length: pageCount }, (_, i) => i + 1)
  const start = Math.max(2, page - siblings)
  const end = Math.min(pageCount - 1, page + siblings)
  const items: PageItem[] = [1]
  if (start > 2) items.push('gap-start')
  for (let p = start; p <= end; p++) items.push(p)
  if (end < pageCount - 1) items.push('gap-end')
  items.push(pageCount)
  return items
}

export function Pagination({ page, pageCount, onPageChange, siblings = 1, className, ...rest }: PaginationProps) {
  const { play } = useSound()
  const go = (p: number) => {
    const next = Math.min(pageCount, Math.max(1, p))
    if (next === page) return
    play('cursor')
    onPageChange(next)
  }
  return (
    <nav aria-label="Pagination" className={cn('mgs-pagination', className)} {...rest}>
      <ul className="mgs-pagination__list">
        <li>
          <button
            type="button"
            className="mgs-pagination__item mgs-pagination__nav"
            onClick={() => go(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            data-mgs-sound="cursor"
          >
            ◀ <span className="mgs-pagination__nav-text">Prev</span>
          </button>
        </li>
        {getPageItems(page, pageCount, siblings).map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                className="mgs-pagination__item"
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                onClick={() => go(item)}
                data-mgs-sound="cursor"
              >
                {String(item).padStart(2, '0')}
              </button>
            </li>
          ) : (
            <li key={item} className="mgs-pagination__gap" aria-hidden="true">
              ··
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            className="mgs-pagination__item mgs-pagination__nav"
            onClick={() => go(page + 1)}
            disabled={page >= pageCount}
            aria-label="Next page"
            data-mgs-sound="cursor"
          >
            <span className="mgs-pagination__nav-text">Next</span> ▶
          </button>
        </li>
      </ul>
    </nav>
  )
}

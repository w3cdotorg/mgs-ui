import * as React from 'react'
import { cn } from './lib/utils'

export interface BreadcrumbItem {
  label: React.ReactNode
  href?: string
  onClick?: () => void
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[]
  /** Separator between items (default "›"). */
  separator?: React.ReactNode
}

/** Location trail. The last item is the current page. */
export function Breadcrumb({ items, separator = '›', className, ...rest }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('mgs-breadcrumb', className)} {...rest}>
      <ol className="mgs-breadcrumb__list">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={i} className="mgs-breadcrumb__item">
              {last ? (
                <span className="mgs-breadcrumb__current" aria-current="page">
                  {item.label}
                </span>
              ) : item.href ? (
                <a className="mgs-breadcrumb__link" href={item.href} onClick={item.onClick} data-mgs-sound="cursor">
                  {item.label}
                </a>
              ) : (
                <button type="button" className="mgs-breadcrumb__link" onClick={item.onClick} data-mgs-sound="cursor">
                  {item.label}
                </button>
              )}
              {!last && (
                <span className="mgs-breadcrumb__separator" aria-hidden="true">
                  {separator}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

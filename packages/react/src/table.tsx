import * as React from 'react'
import { cn } from './lib/utils'

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Tighter rows. */
  compact?: boolean
  /** Alternate row shading. */
  striped?: boolean
}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(function Table(
  { compact, striped, className, ...rest },
  ref,
) {
  return (
    <div className="mgs-table-wrap">
      <table
        ref={ref}
        className={cn('mgs-table', compact && 'mgs-table--compact', striped && 'mgs-table--striped', className)}
        {...rest}
      />
    </div>
  )
})

export function TableHeader({ className, ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn('mgs-table__header', className)} {...rest} />
}
export function TableBody({ className, ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('mgs-table__body', className)} {...rest} />
}
export function TableFooter({ className, ...rest }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tfoot className={cn('mgs-table__footer', className)} {...rest} />
}
export function TableRow({ className, ...rest }: React.HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn('mgs-table__row', className)} {...rest} />
}
export function TableHead({ className, ...rest }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return <th scope="col" className={cn('mgs-table__head', className)} {...rest} />
}
export function TableCell({ className, ...rest }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('mgs-table__cell', className)} {...rest} />
}
export function TableCaption({ className, ...rest }: React.HTMLAttributes<HTMLTableCaptionElement>) {
  return <caption className={cn('mgs-table__caption', className)} {...rest} />
}

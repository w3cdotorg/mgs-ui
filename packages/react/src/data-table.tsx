import * as React from 'react'
import { cn } from './lib/utils'
import { useSound } from './sound'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from './table'

export interface DataTableColumn<T> {
  key: string
  header: React.ReactNode
  /** Value used for sorting (default: row[key]). */
  accessor?: (row: T) => string | number | boolean | null | undefined
  /** Custom cell rendering (default: accessor value). */
  cell?: (row: T) => React.ReactNode
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  width?: number | string
}

export type SortDirection = 'asc' | 'desc'
export interface SortState {
  key: string
  direction: SortDirection
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  /** Stable row id (default: index). */
  getRowId?: (row: T, index: number) => string
  caption?: React.ReactNode
  /** Initial sort. */
  defaultSort?: SortState
  sort?: SortState | null
  onSortChange?: (sort: SortState | null) => void
  /** Enables row selection checkboxes. */
  selectable?: boolean
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (ids: string[]) => void
  emptyMessage?: React.ReactNode
  compact?: boolean
  striped?: boolean
  className?: string
}

function defaultValue<T>(row: T, key: string) {
  return (row as Record<string, unknown>)[key] as string | number | boolean | null | undefined
}

export function DataTable<T>({
  columns,
  rows,
  getRowId = (_r, i) => String(i),
  caption,
  defaultSort,
  sort: sortProp,
  onSortChange,
  selectable,
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  emptyMessage = 'No data',
  compact,
  striped = true,
  className,
}: DataTableProps<T>) {
  const { play } = useSound()
  const [innerSort, setInnerSort] = React.useState<SortState | null>(defaultSort ?? null)
  const sort = sortProp !== undefined ? sortProp : innerSort
  const [innerSelected, setInnerSelected] = React.useState<string[]>(defaultSelected)
  const selected = selectedProp ?? innerSelected

  const setSort = (next: SortState | null) => {
    if (sortProp === undefined) setInnerSort(next)
    onSortChange?.(next)
  }
  const setSelected = (next: string[]) => {
    if (selectedProp === undefined) setInnerSelected(next)
    onSelectedChange?.(next)
  }

  const sorted = React.useMemo(() => {
    const withIds = rows.map((row, i) => ({ row, id: getRowId(row, i) }))
    if (!sort) return withIds
    const col = columns.find((c) => c.key === sort.key)
    if (!col) return withIds
    const get = col.accessor ?? ((r: T) => defaultValue(r, col.key))
    const dir = sort.direction === 'asc' ? 1 : -1
    return [...withIds].sort((a, b) => {
      const va = get(a.row)
      const vb = get(b.row)
      if (va == null && vb == null) return 0
      if (va == null) return 1
      if (vb == null) return -1
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
      return String(va).localeCompare(String(vb), undefined, { numeric: true }) * dir
    })
  }, [rows, sort, columns, getRowId])

  const cycleSort = (key: string) => {
    play('cursor')
    if (!sort || sort.key !== key) setSort({ key, direction: 'asc' })
    else if (sort.direction === 'asc') setSort({ key, direction: 'desc' })
    else setSort(null)
  }

  const allIds = sorted.map((r) => r.id)
  const allSelected = allIds.length > 0 && allIds.every((id) => selected.includes(id))
  const someSelected = !allSelected && allIds.some((id) => selected.includes(id))
  const toggleRow = (id: string) => {
    play(selected.includes(id) ? 'toggleOff' : 'toggleOn')
    setSelected(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])
  }

  return (
    <Table compact={compact} striped={striped} className={cn('mgs-data-table', className)}>
      {caption && <TableCaption>{caption}</TableCaption>}
      <TableHeader>
        <TableRow>
          {selectable && (
            <TableHead className="mgs-data-table__select">
              <input
                type="checkbox"
                className="mgs-data-table__checkbox"
                aria-label="Select all rows"
                checked={allSelected}
                ref={(el) => {
                  if (el) el.indeterminate = someSelected
                }}
                onChange={() => setSelected(allSelected ? [] : allIds)}
              />
            </TableHead>
          )}
          {columns.map((col) => {
            const active = sort?.key === col.key
            const ariaSort = active
              ? sort!.direction === 'asc'
                ? 'ascending'
                : 'descending'
              : col.sortable
                ? 'none'
                : undefined
            return (
              <TableHead key={col.key} aria-sort={ariaSort} style={{ width: col.width, textAlign: col.align }}>
                {col.sortable ? (
                  <button
                    type="button"
                    className="mgs-data-table__sort"
                    onClick={() => cycleSort(col.key)}
                    data-mgs-sound="cursor"
                  >
                    {col.header}
                    <span
                      className={cn('mgs-data-table__sort-icon', active && `is-${sort!.direction}`)}
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  col.header
                )}
              </TableHead>
            )
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length + (selectable ? 1 : 0)} className="mgs-data-table__empty">
              {emptyMessage}
            </TableCell>
          </TableRow>
        ) : (
          sorted.map(({ row, id }) => {
            const isSelected = selected.includes(id)
            return (
              <TableRow
                key={id}
                aria-selected={selectable ? isSelected : undefined}
                data-state={isSelected ? 'selected' : undefined}
              >
                {selectable && (
                  <TableCell className="mgs-data-table__select">
                    <input
                      type="checkbox"
                      className="mgs-data-table__checkbox"
                      aria-label={`Select row ${id}`}
                      checked={isSelected}
                      onChange={() => toggleRow(id)}
                    />
                  </TableCell>
                )}
                {columns.map((col) => (
                  <TableCell key={col.key} style={{ textAlign: col.align }}>
                    {col.cell
                      ? col.cell(row)
                      : String((col.accessor ?? ((r: T) => defaultValue(r, col.key)))(row) ?? '')}
                  </TableCell>
                ))}
              </TableRow>
            )
          })
        )}
      </TableBody>
    </Table>
  )
}

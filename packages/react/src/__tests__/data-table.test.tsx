import * as React from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  DataTable,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type DataTableColumn,
  type SortState,
} from '../index'

interface Unit {
  id: string
  callsign: string
  role: string
  ready: number | null
}
const ROWS: Unit[] = [
  { id: 'k', callsign: 'Kestrel', role: 'Recon', ready: 92 },
  { id: 'j', callsign: 'Juniper', role: 'Medic', ready: 8 },
  { id: 'w', callsign: 'Wren', role: 'Pilot', ready: null },
  { id: 'b', callsign: 'Basalt', role: 'Demolition', ready: 64 },
]
const COLUMNS: DataTableColumn<Unit>[] = [
  { key: 'callsign', header: 'Callsign', sortable: true },
  { key: 'role', header: 'Role' },
  {
    key: 'ready',
    header: 'Ready',
    sortable: true,
    align: 'right',
    cell: (r) => (r.ready == null ? 'n/a' : `${r.ready}%`),
  },
]

function Fixture(props: Partial<React.ComponentProps<typeof DataTable<Unit>>>) {
  return <DataTable columns={COLUMNS} rows={ROWS} getRowId={(r) => r.id} caption="Unit roster" {...props} />
}
const bodyRows = () => screen.getAllByRole('row').slice(1)
const firstCells = (offset = 0) => bodyRows().map((r) => within(r).getAllByRole('cell')[offset].textContent)
const header = (name: string) => screen.getByRole('columnheader', { name })

describe('Table primitives', () => {
  it('builds a semantic table', () => {
    const ref = React.createRef<HTMLTableElement>()
    render(
      <Table ref={ref} compact striped>
        <TableCaption>Supply inventory</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead>Qty</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ration</TableCell>
            <TableCell>3</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>1 item</TableCell>
          </TableRow>
        </TableFooter>
      </Table>,
    )
    const table = screen.getByRole('table', { name: 'Supply inventory' })
    expect(ref.current).toBe(table)
    expect(screen.getAllByRole('columnheader').map((h) => h.getAttribute('scope'))).toEqual(['col', 'col'])
    expect(screen.getAllByRole('row')).toHaveLength(3)
    expect(screen.getByRole('cell', { name: '1 item' })).toHaveAttribute('colspan', '2')
  })
})

describe('DataTable: rendering', () => {
  it('renders a captioned table with headers and rows in source order', () => {
    render(<Fixture />)
    expect(screen.getByRole('table', { name: 'Unit roster' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Callsign', 'Role', 'Ready'])
    expect(firstCells()).toEqual(['Kestrel', 'Juniper', 'Wren', 'Basalt'])
  })

  it('uses custom cell renderers and stringifies plain values', () => {
    render(<Fixture />)
    expect(firstCells(2)).toEqual(['92%', '8%', 'n/a', '64%'])
    expect(firstCells(1)).toEqual(['Recon', 'Medic', 'Pilot', 'Demolition'])
  })

  it('shows the empty message across every column', () => {
    render(<Fixture rows={[]} emptyMessage="No units deployed" selectable />)
    const cell = screen.getByRole('cell', { name: 'No units deployed' })
    expect(cell).toHaveAttribute('colspan', '4')
    expect(screen.getByRole('checkbox', { name: 'Select all rows' })).not.toBeChecked()
  })

  it('falls back to the row index as id', async () => {
    const onSelectedChange = vi.fn()
    render(<DataTable columns={COLUMNS} rows={ROWS} selectable onSelectedChange={onSelectedChange} />)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 2' }))
    expect(onSelectedChange).toHaveBeenCalledExactlyOnceWith(['2'])
  })
})

describe('DataTable: sorting', () => {
  it('marks sortable headers with aria-sort="none" and leaves others unset', () => {
    render(<Fixture />)
    expect(header('Callsign')).toHaveAttribute('aria-sort', 'none')
    expect(header('Role')).not.toHaveAttribute('aria-sort')
    expect(within(header('Role')).queryByRole('button')).toBeNull()
  })

  it('cycles ascending → descending → unsorted', async () => {
    const onSortChange = vi.fn()
    render(<Fixture onSortChange={onSortChange} />)
    const button = within(header('Callsign')).getByRole('button')
    await userEvent.click(button)
    expect(header('Callsign')).toHaveAttribute('aria-sort', 'ascending')
    expect(firstCells()).toEqual(['Basalt', 'Juniper', 'Kestrel', 'Wren'])
    await userEvent.click(button)
    expect(header('Callsign')).toHaveAttribute('aria-sort', 'descending')
    expect(firstCells()).toEqual(['Wren', 'Kestrel', 'Juniper', 'Basalt'])
    await userEvent.click(button)
    expect(header('Callsign')).toHaveAttribute('aria-sort', 'none')
    expect(firstCells()).toEqual(['Kestrel', 'Juniper', 'Wren', 'Basalt'])
    expect(onSortChange.mock.calls.map((c) => c[0])).toEqual([
      { key: 'callsign', direction: 'asc' },
      { key: 'callsign', direction: 'desc' },
      null,
    ])
  })

  it('sorts numbers numerically and keeps empty values last in both directions', async () => {
    render(<Fixture />)
    const button = within(header('Ready')).getByRole('button')
    await userEvent.click(button)
    expect(firstCells()).toEqual(['Juniper', 'Basalt', 'Kestrel', 'Wren'])
    await userEvent.click(button)
    expect(firstCells()).toEqual(['Kestrel', 'Basalt', 'Juniper', 'Wren'])
  })

  it('restarts ascending when another column is sorted', async () => {
    render(<Fixture defaultSort={{ key: 'callsign', direction: 'desc' }} />)
    expect(header('Callsign')).toHaveAttribute('aria-sort', 'descending')
    await userEvent.click(within(header('Ready')).getByRole('button'))
    expect(header('Ready')).toHaveAttribute('aria-sort', 'ascending')
    expect(header('Callsign')).toHaveAttribute('aria-sort', 'none')
  })

  it('sorts with a custom accessor and natural string order', async () => {
    const rows = [{ slot: 'Slot 10' }, { slot: 'Slot 2' }, { slot: 'slot 1' }]
    render(
      <DataTable
        rows={rows}
        columns={[{ key: 'slot', header: 'Slot', sortable: true, accessor: (r) => r.slot.toLowerCase() }]}
        defaultSort={{ key: 'slot', direction: 'asc' }}
      />,
    )
    expect(firstCells()).toEqual(['slot 1', 'slot 2', 'slot 10'])
  })

  it('is fully controlled', async () => {
    const onSortChange = vi.fn()
    const sort: SortState = { key: 'ready', direction: 'desc' }
    const { rerender } = render(<Fixture sort={sort} onSortChange={onSortChange} />)
    expect(firstCells()).toEqual(['Kestrel', 'Basalt', 'Juniper', 'Wren'])
    await userEvent.click(within(header('Ready')).getByRole('button'))
    expect(onSortChange).toHaveBeenCalledExactlyOnceWith(null)
    expect(header('Ready')).toHaveAttribute('aria-sort', 'descending')
    rerender(<Fixture sort={null} onSortChange={onSortChange} />)
    expect(firstCells()).toEqual(['Kestrel', 'Juniper', 'Wren', 'Basalt'])
  })

  it('ignores a sort on an unknown column', () => {
    render(<Fixture defaultSort={{ key: 'nope', direction: 'asc' }} />)
    expect(firstCells()).toEqual(['Kestrel', 'Juniper', 'Wren', 'Basalt'])
  })

  it('sorts from the keyboard', async () => {
    render(<Fixture />)
    within(header('Callsign')).getByRole('button').focus()
    await userEvent.keyboard('{Enter}')
    expect(header('Callsign')).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.keyboard(' ')
    expect(header('Callsign')).toHaveAttribute('aria-sort', 'descending')
  })
})

describe('DataTable: selection', () => {
  const all = () => screen.getByRole('checkbox', { name: 'Select all rows' }) as HTMLInputElement
  const rowBox = (id: string) => screen.getByRole('checkbox', { name: `Select row ${id}` })

  it('has no checkboxes unless selectable', () => {
    render(<Fixture />)
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
    expect(bodyRows()[0]).not.toHaveAttribute('aria-selected')
  })

  it('selects and deselects single rows', async () => {
    const onSelectedChange = vi.fn()
    render(<Fixture selectable onSelectedChange={onSelectedChange} />)
    await userEvent.click(rowBox('j'))
    expect(rowBox('j')).toBeChecked()
    expect(bodyRows()[1]).toHaveAttribute('aria-selected', 'true')
    expect(bodyRows()[0]).toHaveAttribute('aria-selected', 'false')
    await userEvent.click(rowBox('k'))
    expect(onSelectedChange).toHaveBeenLastCalledWith(['j', 'k'])
    await userEvent.click(rowBox('j'))
    expect(onSelectedChange).toHaveBeenLastCalledWith(['k'])
  })

  it('reflects none / some / all on the header checkbox', async () => {
    render(<Fixture selectable />)
    expect(all().checked).toBe(false)
    expect(all().indeterminate).toBe(false)
    await userEvent.click(rowBox('k'))
    expect(all().checked).toBe(false)
    expect(all().indeterminate).toBe(true)
    for (const id of ['j', 'w', 'b']) await userEvent.click(rowBox(id))
    expect(all().checked).toBe(true)
    expect(all().indeterminate).toBe(false)
  })

  it('selects everything, then clears, from the header checkbox', async () => {
    const onSelectedChange = vi.fn()
    render(<Fixture selectable defaultSelected={['w']} onSelectedChange={onSelectedChange} />)
    await userEvent.click(all())
    expect(onSelectedChange).toHaveBeenLastCalledWith(['k', 'j', 'w', 'b'])
    expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(5)
    await userEvent.click(all())
    expect(onSelectedChange).toHaveBeenLastCalledWith([])
    expect(screen.queryAllByRole('checkbox', { checked: true })).toHaveLength(0)
  })

  it('toggles a row with Space', async () => {
    render(<Fixture selectable />)
    rowBox('b').focus()
    await userEvent.keyboard(' ')
    expect(rowBox('b')).toBeChecked()
  })

  it('is fully controlled', async () => {
    const onSelectedChange = vi.fn()
    const { rerender } = render(<Fixture selectable selected={['k']} onSelectedChange={onSelectedChange} />)
    await userEvent.click(rowBox('j'))
    expect(onSelectedChange).toHaveBeenCalledExactlyOnceWith(['k', 'j'])
    expect(rowBox('j')).not.toBeChecked()
    rerender(<Fixture selectable selected={['k', 'j']} onSelectedChange={onSelectedChange} />)
    expect(rowBox('j')).toBeChecked()
  })

  it('keeps the selection attached to rows when the order changes', async () => {
    render(<Fixture selectable defaultSelected={['w']} />)
    await userEvent.click(within(header('Callsign')).getByRole('button'))
    expect(firstCells(1)).toEqual(['Basalt', 'Juniper', 'Kestrel', 'Wren'])
    expect(bodyRows().map((r) => r.getAttribute('aria-selected'))).toEqual(['false', 'false', 'false', 'true'])
  })
})

import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Breadcrumb,
  Calendar,
  Chart,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DataTable,
  DatePicker,
  LifeBar,
  Pagination,
  Progress,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  getPageItems,
} from '../index'

describe('Tabs', () => {
  it('activates with arrow keys and links panels', async () => {
    const user = userEvent.setup()
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
        </TabsList>
        <TabsPanel value="a">Panel A</TabsPanel>
        <TabsPanel value="b">Panel B</TabsPanel>
      </Tabs>,
    )
    const a = screen.getByRole('tab', { name: 'A' })
    expect(a).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel A')
    a.focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'B' })).toHaveFocus()
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel B')
  })
})

describe('Accordion & Collapsible', () => {
  it('opens one item at a time in single mode', async () => {
    const user = userEvent.setup()
    render(
      <Accordion defaultValue="x">
        <AccordionItem value="x">
          <AccordionTrigger>X</AccordionTrigger>
          <AccordionContent>Content X</AccordionContent>
        </AccordionItem>
        <AccordionItem value="y">
          <AccordionTrigger>Y</AccordionTrigger>
          <AccordionContent>Content Y</AccordionContent>
        </AccordionItem>
      </Accordion>,
    )
    expect(screen.getByText('Content X')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Y' }))
    expect(screen.queryByText('Content X')).toBeNull()
    expect(screen.getByRole('button', { name: 'Y' })).toHaveAttribute('aria-expanded', 'true')
    await user.click(screen.getByRole('button', { name: 'Y' }))
    expect(screen.queryByText('Content Y')).toBeNull()
  })
  it('toggles a collapsible', async () => {
    const user = userEvent.setup()
    render(
      <Collapsible>
        <CollapsibleTrigger>More</CollapsibleTrigger>
        <CollapsibleContent>Hidden</CollapsibleContent>
      </Collapsible>,
    )
    expect(screen.queryByText('Hidden')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'More' }))
    expect(screen.getByText('Hidden')).toBeInTheDocument()
  })
})

describe('Pagination & Breadcrumb', () => {
  it('computes page items with gaps', () => {
    expect(getPageItems(6, 12)).toEqual([1, 'gap-start', 5, 6, 7, 'gap-end', 12])
    expect(getPageItems(1, 4)).toEqual([1, 2, 3, 4])
  })
  it('calls onPageChange', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={1} pageCount={5} onPageChange={onPageChange} />)
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })
  it('marks the last breadcrumb as current', () => {
    render(<Breadcrumb items={[{ label: 'Base', href: '#' }, { label: 'Storage' }]} />)
    expect(screen.getByText('Storage')).toHaveAttribute('aria-current', 'page')
  })
})

describe('DataTable', () => {
  const rows = [
    { name: 'Bravo', n: 2 },
    { name: 'Alpha', n: 3 },
    { name: 'Charlie', n: 1 },
  ]
  it('sorts and selects', async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    render(
      <DataTable
        columns={[
          { key: 'name', header: 'Name', sortable: true },
          { key: 'n', header: 'N', sortable: true },
        ]}
        rows={rows}
        getRowId={(r) => r.name}
        selectable
        onSelectedChange={onSelectedChange}
      />,
    )
    const firstCell = () => screen.getAllByRole('row')[1].querySelectorAll('td')[1].textContent
    expect(firstCell()).toBe('Bravo')
    await user.click(screen.getByRole('button', { name: 'N' }))
    expect(screen.getAllByRole('columnheader')[2]).toHaveAttribute('aria-sort', 'ascending')
    expect(firstCell()).toBe('Charlie')
    await user.click(screen.getByRole('button', { name: 'N' }))
    expect(firstCell()).toBe('Alpha')
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }))
    expect(onSelectedChange).toHaveBeenLastCalledWith(['Alpha', 'Bravo', 'Charlie'])
  })
})

describe('Calendar & DatePicker', () => {
  it('navigates with arrows and selects with Enter', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Calendar defaultMonth={new Date(2026, 0, 15)} onSelect={onSelect} />)
    const day = screen.getByRole('button', { name: /January 15, 2026/ })
    expect(day).toHaveAttribute('tabindex', '0')
    day.focus()
    await user.keyboard('{ArrowRight}{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    const picked: Date = onSelect.mock.calls[0][0]
    expect(picked.getDate()).toBe(23)
    expect(screen.getByRole('button', { name: /January 23, 2026/ })).toHaveFocus()
  })
  it('respects min', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Calendar defaultMonth={new Date(2026, 0, 15)} min={new Date(2026, 0, 10)} onSelect={onSelect} />)
    await user.click(screen.getByRole('button', { name: /January 5, 2026/ }))
    expect(onSelect).not.toHaveBeenCalled()
  })
  it('opens a calendar popover and closes on selection', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker defaultValue={new Date(2026, 2, 3)} onValueChange={onValueChange} aria-label="Date" />)
    const trigger = screen.getByRole('button', { name: 'Date' })
    await user.click(trigger)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /March 10, 2026/ }))
    expect(onValueChange).toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.click(trigger)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('Gauges', () => {
  it('renders progress values and indeterminate state', () => {
    render(
      <>
        <Progress value={40} label="Load" />
        <Progress label="Busy" />
      </>,
    )
    const bars = screen.getAllByRole('progressbar')
    expect(bars[0]).toHaveAttribute('aria-valuenow', '40')
    expect(bars[1]).not.toHaveAttribute('aria-valuenow')
  })
  it('flags low life', () => {
    const { container } = render(<LifeBar value={10} />)
    expect(container.firstChild).toHaveClass('is-low')
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '10 of 100, critical')
  })
})

describe('Chart, Resizable, ScrollArea', () => {
  it('renders an accessible chart with a data table', () => {
    render(<Chart title="Sightings" labels={['N', 'E']} series={[{ name: 'Day', values: [1, 2] }]} />)
    expect(screen.getByRole('img', { name: 'Sightings' })).toBeInTheDocument()
    expect(screen.getByRole('table')).toHaveTextContent('Day')
  })
  it('resizes with the keyboard', () => {
    render(
      <ResizablePanelGroup>
        <ResizablePanel defaultSize={50}>A</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>B</ResizablePanel>
      </ResizablePanelGroup>,
    )
    const sep = screen.getByRole('separator')
    expect(sep).toHaveAttribute('aria-valuenow', '50')
    fireEvent.keyDown(sep, { key: 'ArrowRight' })
    expect(sep).toHaveAttribute('aria-valuenow', '52')
  })
  it('labels a scroll area region', () => {
    render(<ScrollArea label="Log">text</ScrollArea>)
    expect(screen.getByRole('region', { name: 'Log' })).toBeInTheDocument()
  })
})

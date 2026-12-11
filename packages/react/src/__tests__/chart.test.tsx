import { fireEvent, render, screen, within } from '@testing-library/react'
import { Chart } from '../index'

const LABELS = ['North', 'East', 'Dock']
const SERIES = [
  { name: 'Day', values: [4, 7, 3] },
  { name: 'Night', values: [2, 5] },
]

describe('Chart', () => {
  it.each(['bar', 'line', 'sparkline'] as const)('exposes the %s chart as a named image', (type) => {
    render(<Chart type={type} title="Patrols per sector" labels={LABELS} series={SERIES} />)
    expect(screen.getByRole('img', { name: 'Patrols per sector' })).toBeInTheDocument()
  })

  it('adds the description to the accessible name of the image', () => {
    render(<Chart title="Patrols" description="Guards counted per sector" labels={LABELS} series={SERIES} />)
    const img = screen.getByRole('img', { name: /Patrols/ })
    const ids = img.getAttribute('aria-labelledby')!.split(' ')
    expect(ids).toHaveLength(2)
    expect(document.getElementById(ids[1])).toHaveTextContent('Guards counted per sector')
  })

  it('mirrors the data in a table for assistive tech', () => {
    render(<Chart title="Patrols per sector" labels={LABELS} series={SERIES} />)
    const table = screen.getByRole('table', { name: 'Patrols per sector' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual(['Label', 'Day', 'Night'])
    expect(
      within(table)
        .getAllByRole('rowheader')
        .map((h) => h.textContent),
    ).toEqual(LABELS)
    const rows = within(table).getAllByRole('row').slice(1)
    expect(
      rows.map((r) =>
        within(r)
          .getAllByRole('cell')
          .map((c) => c.textContent),
      ),
    ).toEqual([
      ['4', '2'],
      ['7', '5'],
      ['3', ''],
    ])
  })

  it('formats values in the table', () => {
    render(
      <Chart
        title="Noise"
        labels={['00', '04']}
        series={[{ name: 'Level', values: [0.25, 0.5] }]}
        format={(v) => `${v * 100}%`}
      />,
    )
    expect(screen.getAllByRole('cell').map((c) => c.textContent)).toEqual(['25%', '50%'])
  })

  it('numbers rows when labels are missing', () => {
    render(<Chart type="sparkline" title="Noise" series={[{ name: 'Level', values: [1, 2, 3] }]} />)
    expect(screen.getAllByRole('rowheader').map((h) => h.textContent)).toEqual(['1', '2', '3'])
  })

  it('renders without data', () => {
    render(<Chart title="Empty" series={[]} />)
    expect(screen.getByRole('img', { name: 'Empty' })).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(1)
  })

  it('shows a legend by default only when there are several series', () => {
    const { rerender } = render(<Chart title="Patrols" labels={LABELS} series={SERIES} />)
    expect(
      within(screen.getByRole('list'))
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['Day', 'Night'])
    rerender(<Chart title="Patrols" labels={LABELS} series={SERIES.slice(0, 1)} />)
    expect(screen.queryByRole('list')).toBeNull()
  })

  it('lets showLegend force the legend on or off', () => {
    const { rerender } = render(<Chart title="Patrols" labels={LABELS} series={SERIES} showLegend={false} />)
    expect(screen.queryByRole('list')).toBeNull()
    rerender(<Chart title="Patrols" labels={LABELS} series={SERIES.slice(0, 1)} showLegend />)
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Day'])
  })

  it('shows a decorative tooltip for the hovered group and hides it on leave', () => {
    const { container } = render(
      <Chart title="Patrols" labels={LABELS} series={SERIES} format={(v) => `${v} guards`} />,
    )
    const svg = screen.getByRole('img')
    const bars = Array.from(svg.querySelectorAll('rect'))
    expect(bars.length).toBeGreaterThan(0)
    // Hover each bar until the tooltip of the first group shows up.
    let found = false
    for (const bar of bars) {
      fireEvent.mouseEnter(bar)
      if (container.textContent?.includes('Day: 4 guards')) {
        found = true
        break
      }
    }
    expect(found).toBe(true)
    const tip = screen.getByText(/Day: 4 guards/).closest('[aria-hidden="true"]')
    expect(tip).not.toBeNull()
    expect(tip).toHaveTextContent('North')
    expect(tip).toHaveTextContent('Night: 2 guards')
    fireEvent.mouseLeave(svg)
    expect(screen.queryByText(/Day: 4 guards/)).toBeNull()
  })

  it('passes extra props to the root element', () => {
    render(<Chart title="Patrols" series={SERIES} data-testid="chart" />)
    expect(screen.getByTestId('chart')).toContainElement(screen.getByRole('img'))
  })
})

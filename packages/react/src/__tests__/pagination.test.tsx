import * as React from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Breadcrumb, Pagination, getPageItems } from '../index'

describe('getPageItems', () => {
  it('lists every page when they all fit', () => {
    expect(getPageItems(1, 0)).toEqual([])
    expect(getPageItems(1, 1)).toEqual([1])
    expect(getPageItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('adds a trailing gap near the start', () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 'gap-end', 10])
    expect(getPageItems(2, 10)).toEqual([1, 2, 3, 'gap-end', 10])
  })

  it('adds both gaps in the middle', () => {
    expect(getPageItems(5, 10)).toEqual([1, 'gap-start', 4, 5, 6, 'gap-end', 10])
  })

  it('adds a leading gap near the end', () => {
    expect(getPageItems(10, 10)).toEqual([1, 'gap-start', 9, 10])
    expect(getPageItems(9, 10)).toEqual([1, 'gap-start', 8, 9, 10])
  })

  it('widens the window with more siblings', () => {
    expect(getPageItems(10, 20, 2)).toEqual([1, 'gap-start', 8, 9, 10, 11, 12, 'gap-end', 20])
    expect(getPageItems(5, 9, 2)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(getPageItems(5, 10, 0)).toEqual([1, 'gap-start', 5, 'gap-end', 10])
  })

  it('always starts at 1, ends at the last page and never repeats a page', () => {
    for (let count = 1; count <= 30; count++) {
      for (let page = 1; page <= count; page++) {
        const items = getPageItems(page, count)
        const numbers = items.filter((i): i is number => typeof i === 'number')
        expect(numbers[0]).toBe(1)
        expect(numbers.at(-1)).toBe(count)
        expect(numbers).toContain(page)
        expect(new Set(numbers).size).toBe(numbers.length)
        expect([...numbers].sort((a, b) => a - b)).toEqual(numbers)
      }
    }
  })
})

describe('Pagination', () => {
  it('is a navigation landmark marking the current page', () => {
    render(<Pagination page={3} pageCount={5} onPageChange={() => {}} />)
    const nav = screen.getByRole('navigation', { name: 'Pagination' })
    const current = within(nav).getByRole('button', { name: 'Page 3' })
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('button', { name: 'Page 2' })).not.toHaveAttribute('aria-current')
    expect(current).toHaveTextContent('03')
  })

  it('goes to a page, the previous and the next one', async () => {
    const onPageChange = vi.fn()
    render(<Pagination page={3} pageCount={5} onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Page 5' }))
    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPageChange.mock.calls.map((c) => c[0])).toEqual([5, 2, 4])
  })

  it('does not fire when the current page is clicked', async () => {
    const onPageChange = vi.fn()
    render(<Pagination page={3} pageCount={5} onPageChange={onPageChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Page 3' }))
    expect(onPageChange).not.toHaveBeenCalled()
  })

  it('disables Previous on the first page and Next on the last', () => {
    const { rerender } = render(<Pagination page={1} pageCount={5} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled()
    rerender(<Pagination page={5} pageCount={5} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  it('disables both ends for a single page', () => {
    render(<Pagination page={1} pageCount={1} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  it('hides gaps from assistive tech for long ranges', () => {
    render(<Pagination page={10} pageCount={20} onPageChange={() => {}} />)
    const pages = screen.getAllByRole('button', { name: /^Page / }).map((b) => b.getAttribute('aria-label'))
    expect(pages).toEqual(['Page 1', 'Page 9', 'Page 10', 'Page 11', 'Page 20'])
    expect(screen.getAllByRole('listitem')).toHaveLength(7)
  })

  it('honours siblings and works as a controlled component', async () => {
    function Demo() {
      const [page, setPage] = React.useState(1)
      return <Pagination page={page} pageCount={12} siblings={2} onPageChange={setPage} />
    }
    render(<Demo />)
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Page 5' })).toBeInTheDocument()
  })
})

describe('Breadcrumb', () => {
  const items = [{ label: 'Base', href: '#base' }, { label: 'Dock', onClick: vi.fn() }, { label: 'Cargo lift' }]

  it('is a navigation landmark with an ordered trail', () => {
    render(<Breadcrumb items={items} />)
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(within(nav).getAllByRole('listitem')).toHaveLength(3)
  })

  it('renders links, buttons and the current page', async () => {
    render(<Breadcrumb items={items} />)
    expect(screen.getByRole('link', { name: 'Base' })).toHaveAttribute('href', '#base')
    await userEvent.click(screen.getByRole('button', { name: 'Dock' }))
    expect(items[1].onClick).toHaveBeenCalledOnce()
    const current = screen.getByText('Cargo lift')
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(current.closest('a,button')).toBeNull()
  })

  it('treats the last item as current even if it has an href', () => {
    render(
      <Breadcrumb
        items={[
          { label: 'Base', href: '#base' },
          { label: 'Dock', href: '#dock' },
        ]}
      />,
    )
    expect(screen.queryByRole('link', { name: 'Dock' })).toBeNull()
    expect(screen.getByText('Dock')).toHaveAttribute('aria-current', 'page')
  })

  it('hides separators from assistive tech and accepts a custom one', () => {
    render(<Breadcrumb items={items} separator="/" />)
    const seps = screen.getAllByText('/')
    expect(seps).toHaveLength(2)
    for (const sep of seps) expect(sep).toHaveAttribute('aria-hidden', 'true')
  })

  it('renders an empty trail without crashing', () => {
    render(<Breadcrumb items={[]} />)
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })
})

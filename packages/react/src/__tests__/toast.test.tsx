import { act, fireEvent, render, screen } from '@testing-library/react'
import { Toaster, toast, useToast } from '../index'

const play = vi.hoisted(() => vi.fn())
vi.mock('../sound', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../sound')>()
  return {
    ...actual,
    useSound: () => ({ enabled: true, setEnabled: () => {}, volume: 0.4, setVolume: () => {}, play }),
  }
})

beforeEach(() => {
  vi.useFakeTimers()
  play.mockClear()
})
afterEach(() => {
  act(() => toast.dismiss())
  vi.useRealTimers()
})
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const show = (...args: Parameters<typeof toast>) => {
  let id = ''
  act(() => {
    id = toast(...args)
  })
  return id
}

describe('toast()', () => {
  it('renders a notifications region with no toasts initially', () => {
    render(<Toaster />)
    expect(screen.getByRole('region', { name: 'Notifications' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('shows a string as the title in a polite status', () => {
    render(<Toaster />)
    show('Game saved')
    const item = screen.getByRole('status')
    expect(item).toHaveTextContent('Game saved')
    expect(item).toHaveAttribute('aria-live', 'polite')
    expect(item).toHaveAttribute('aria-atomic', 'true')
  })

  it('accepts a React node or an options object', () => {
    render(<Toaster />)
    show(<strong>Bold move</strong>)
    show({ title: 'Checkpoint', description: 'Sector 4 reached' })
    expect(screen.getByText('Bold move').tagName).toBe('STRONG')
    expect(screen.getByText('Checkpoint')).toBeInTheDocument()
    expect(screen.getByText('Sector 4 reached')).toBeInTheDocument()
  })

  it('returns generated ids and honours a custom id', () => {
    render(<Toaster />)
    const a = show('A')
    const b = show('B')
    const c = show({ id: 'custom', title: 'C' })
    expect(a).not.toBe(b)
    expect(c).toBe('custom')
  })

  it('updates in place when the same id is reused', () => {
    render(<Toaster />)
    show({ id: 'upload', title: 'Uploading 10%', duration: Infinity })
    show({ id: 'upload', title: 'Uploading 90%', duration: Infinity })
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent('Uploading 90%')
  })

  it.each([
    ['success', 'status', 'polite'],
    ['info', 'status', 'polite'],
    ['warning', 'status', 'polite'],
    ['danger', 'alert', 'assertive'],
  ] as const)('toast.%s uses role=%s / aria-live=%s', (variant, role, live) => {
    render(<Toaster />)
    act(() => {
      toast[variant]('Heads up', { description: 'Details' })
    })
    const item = screen.getByRole(role)
    expect(item).toHaveTextContent('Heads up')
    expect(item).toHaveTextContent('Details')
    expect(item).toHaveAttribute('aria-live', live)
  })

  it('auto-dismisses after 4 seconds by default', () => {
    render(<Toaster />)
    show('Short lived')
    advance(3999)
    expect(screen.getByRole('status')).toBeInTheDocument()
    advance(1)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('honours a custom duration and keeps Infinity toasts', () => {
    render(<Toaster />)
    show({ title: 'Quick', duration: 500 })
    show({ title: 'Sticky', duration: Infinity })
    advance(500)
    expect(screen.queryByText('Quick')).toBeNull()
    advance(60_000)
    expect(screen.getByText('Sticky')).toBeInTheDocument()
  })

  it('pauses the timer while hovered and restarts it afterwards', () => {
    render(<Toaster />)
    show({ title: 'Read me', duration: 1000 })
    const item = screen.getByRole('status')
    advance(900)
    fireEvent.pointerEnter(item)
    advance(5000)
    expect(screen.getByRole('status')).toBeInTheDocument()
    fireEvent.pointerLeave(item)
    advance(999)
    expect(screen.getByRole('status')).toBeInTheDocument()
    advance(1)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('pauses while focus is inside', () => {
    render(<Toaster />)
    show({ title: 'Focusable', duration: 1000 })
    act(() => screen.getByRole('button', { name: 'Dismiss' }).focus())
    advance(5000)
    expect(screen.getByRole('status')).toBeInTheDocument()
    act(() => screen.getByRole('button', { name: 'Dismiss' }).blur())
    advance(1000)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('dismisses with the close button', () => {
    render(<Toaster />)
    show({ title: 'Close me', duration: Infinity })
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('runs the action then dismisses', () => {
    const onClick = vi.fn()
    render(<Toaster />)
    show({ title: 'Item dropped', duration: Infinity, action: { label: 'Undo', onClick } })
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('toast.dismiss(id) removes one toast, toast.dismiss() removes all', () => {
    render(<Toaster />)
    const a = show({ title: 'A', duration: Infinity })
    show({ title: 'B', duration: Infinity })
    show({ title: 'C', duration: Infinity })
    act(() => toast.dismiss(a))
    expect(screen.getAllByRole('status').map((el) => el.textContent)).toEqual([
      expect.stringContaining('B'),
      expect.stringContaining('C'),
    ])
    act(() => toast.dismiss())
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('shows at most `max` toasts, newest last', () => {
    render(<Toaster max={2} />)
    for (const title of ['One', 'Two', 'Three']) show({ title, duration: Infinity })
    const items = screen.getAllByRole('status')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Two')
    expect(items[1]).toHaveTextContent('Three')
    act(() => toast.dismiss())
  })

  it('plays one sound per new toast, with the error sound for danger', () => {
    render(<Toaster />)
    show({ title: 'A', duration: Infinity })
    expect(play).toHaveBeenCalledExactlyOnceWith('toast')
    act(() => {
      toast.danger('Spotted', { duration: Infinity })
    })
    expect(play).toHaveBeenLastCalledWith('error')
    expect(play).toHaveBeenCalledTimes(2)
  })

  it('keeps decorative glyphs out of the accessibility tree', () => {
    render(<Toaster />)
    show({ title: 'A', duration: Infinity })
    const item = screen.getByRole('status')
    for (const el of Array.from(item.querySelectorAll('[aria-hidden="true"]'))) {
      expect(el.querySelector('button')).toBeNull()
    }
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument()
  })

  it('exposes the store through useToast', () => {
    function Counter() {
      const { toasts, toast: push, dismiss } = useToast()
      return (
        <>
          <output>{toasts.length}</output>
          <button onClick={() => push({ title: 'Hooked', duration: Infinity })}>Push</button>
          <button onClick={() => dismiss()}>Clear</button>
        </>
      )
    }
    render(<Counter />)
    const count = () => screen.getByRole('status')
    expect(count()).toHaveTextContent('0')
    fireEvent.click(screen.getByRole('button', { name: 'Push' }))
    fireEvent.click(screen.getByRole('button', { name: 'Push' }))
    expect(count()).toHaveTextContent('2')
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(count()).toHaveTextContent('0')
  })
})

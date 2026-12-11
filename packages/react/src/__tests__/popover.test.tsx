import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '../index'

const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())))

function Fixture(props: Partial<React.ComponentProps<typeof Popover>> & { title?: string }) {
  const { title, ...rest } = props
  return (
    <Popover {...rest}>
      <PopoverTrigger>Details</PopoverTrigger>
      <PopoverContent aria-label="Item details" title={title}>
        <p>Thermal goggles</p>
        <PopoverClose>Got it</PopoverClose>
      </PopoverContent>
    </Popover>
  )
}
const trigger = () => screen.getByRole('button', { name: 'Details' })

describe('Popover', () => {
  it('is closed initially', () => {
    render(<Fixture />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  })

  it('toggles on trigger click and wires aria-controls', async () => {
    const onOpenChange = vi.fn()
    render(<Fixture onOpenChange={onOpenChange} />)
    await userEvent.click(trigger())
    const dialog = screen.getByRole('dialog', { name: 'Item details' })
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(trigger()).toHaveAttribute('aria-controls', dialog.id)
    expect(dialog).toHaveTextContent('Thermal goggles')
    await userEvent.click(trigger())
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onOpenChange.mock.calls.map((c) => c[0])).toEqual([true, false])
  })

  it('moves focus to the popover after it opens', async () => {
    render(<Fixture />)
    await userEvent.click(trigger())
    await frame()
    expect(screen.getByRole('dialog')).toHaveFocus()
  })

  it('closes with Escape and returns focus to the trigger without bubbling', async () => {
    const outer = vi.fn()
    render(
      <div onKeyDown={outer}>
        <Fixture />
      </div>,
    )
    await userEvent.click(trigger())
    await frame()
    outer.mockClear()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger()).toHaveFocus()
    expect(outer.mock.calls.filter(([e]) => e.key === 'Escape')).toHaveLength(0)
  })

  it('closes with PopoverClose and returns focus', async () => {
    render(<Fixture />)
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('button', { name: 'Got it' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger()).toHaveFocus()
  })

  it('closes on an outside press only', async () => {
    render(
      <>
        <Fixture />
        <button>Elsewhere</button>
      </>,
    )
    await userEvent.click(trigger())
    fireEvent.pointerDown(screen.getByText('Thermal goggles'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('supports defaultOpen, a title strip and controlled mode', async () => {
    const { unmount } = render(<Fixture defaultOpen title="Equipment" />)
    expect(screen.getByRole('dialog')).toHaveTextContent('Equipment')
    unmount()

    const onOpenChange = vi.fn()
    const { rerender } = render(<Fixture open={false} onOpenChange={onOpenChange} />)
    await userEvent.click(trigger())
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.queryByRole('dialog')).toBeNull()
    rerender(<Fixture open onOpenChange={onOpenChange} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('lets handlers cancel the default and forwards refs', async () => {
    const triggerRef = React.createRef<HTMLButtonElement>()
    const contentRef = React.createRef<HTMLDivElement>()
    render(
      <Popover defaultOpen>
        <PopoverTrigger ref={triggerRef} onClick={(e) => e.preventDefault()}>
          T
        </PopoverTrigger>
        <PopoverContent ref={contentRef} aria-label="P" onKeyDown={(e) => e.preventDefault()}>
          <PopoverClose onClick={(e) => e.preventDefault()}>Stay</PopoverClose>
        </PopoverContent>
      </Popover>,
    )
    expect(triggerRef.current).toBe(screen.getByRole('button', { name: 'T' }))
    expect(contentRef.current).toBe(screen.getByRole('dialog'))
    await userEvent.click(triggerRef.current!)
    await userEvent.click(screen.getByRole('button', { name: 'Stay' }))
    screen.getByRole('button', { name: 'Stay' }).focus()
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('throws when parts are used outside the root', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<PopoverTrigger>x</PopoverTrigger>)).toThrow(/inside <Popover>/)
    spy.mockRestore()
  })
})

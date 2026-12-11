import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { HoverCard, HoverCardContent, HoverCardTrigger, Tooltip, TooltipContent, TooltipTrigger } from '../index'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))

function TipFixture(props: Partial<React.ComponentProps<typeof Tooltip>>) {
  return (
    <Tooltip {...props}>
      <TooltipTrigger>
        <button>Scope</button>
      </TooltipTrigger>
      <TooltipContent>Zoom ×4</TooltipContent>
    </Tooltip>
  )
}
const btn = () => screen.getByRole('button', { name: 'Scope' })

describe('Tooltip', () => {
  it('is hidden initially and adds nothing to the trigger', () => {
    render(<TipFixture />)
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(btn()).not.toHaveAttribute('aria-describedby')
  })

  it('shows after the hover delay and describes the trigger', () => {
    const onOpenChange = vi.fn()
    render(<TipFixture onOpenChange={onOpenChange} />)
    fireEvent.pointerEnter(btn())
    advance(399)
    expect(screen.queryByRole('tooltip')).toBeNull()
    advance(1)
    const tip = screen.getByRole('tooltip')
    expect(tip).toHaveTextContent('Zoom ×4')
    expect(btn()).toHaveAttribute('aria-describedby', tip.id)
    expect(btn()).toHaveAccessibleDescription('Zoom ×4')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
  })

  it('honours a custom delay', () => {
    render(<TipFixture delayDuration={50} />)
    fireEvent.pointerEnter(btn())
    advance(50)
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
  })

  it('cancels a pending show when the pointer leaves early', () => {
    render(<TipFixture />)
    fireEvent.pointerEnter(btn())
    advance(200)
    fireEvent.pointerLeave(btn())
    advance(1000)
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('hides when the pointer leaves', () => {
    render(<TipFixture />)
    fireEvent.pointerEnter(btn())
    advance(400)
    fireEvent.pointerLeave(btn())
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(btn()).not.toHaveAttribute('aria-describedby')
  })

  it('shows immediately on keyboard focus and hides on blur', () => {
    render(<TipFixture />)
    act(() => btn().focus())
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    act(() => btn().blur())
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('hides on Escape and on press', () => {
    render(<TipFixture />)
    act(() => btn().focus())
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('tooltip')).toBeNull()
    act(() => btn().blur())
    act(() => btn().focus())
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    fireEvent.pointerDown(btn())
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('can be controlled', () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(<TipFixture open={false} onOpenChange={onOpenChange} />)
    act(() => btn().focus())
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.queryByRole('tooltip')).toBeNull()
    rerender(<TipFixture open onOpenChange={onOpenChange} />)
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
  })

  it('keeps the child element own handlers', () => {
    const onFocus = vi.fn()
    render(
      <Tooltip>
        <TooltipTrigger>
          <button onFocus={onFocus}>Scope</button>
        </TooltipTrigger>
        <TooltipContent>Zoom</TooltipContent>
      </Tooltip>,
    )
    act(() => btn().focus())
    expect(onFocus).toHaveBeenCalledOnce()
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
  })

  it('wraps plain text in a focusable element when not asChild', () => {
    render(
      <Tooltip>
        <TooltipTrigger asChild={false}>ETA</TooltipTrigger>
        <TooltipContent>Estimated time of arrival</TooltipContent>
      </Tooltip>,
    )
    const wrapper = screen.getByText('ETA')
    expect(wrapper).toHaveAttribute('tabindex', '0')
    act(() => wrapper.focus())
    expect(wrapper).toHaveAccessibleDescription('Estimated time of arrival')
  })

  it('forwards refs and throws outside the root', () => {
    const triggerRef = React.createRef<HTMLElement>()
    const contentRef = React.createRef<HTMLDivElement>()
    render(
      <Tooltip open>
        <TooltipTrigger ref={triggerRef}>
          <button>Scope</button>
        </TooltipTrigger>
        <TooltipContent ref={contentRef} side="bottom">
          Zoom
        </TooltipContent>
      </Tooltip>,
    )
    expect(triggerRef.current).toBe(btn())
    expect(contentRef.current).toBe(screen.getByRole('tooltip'))
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<TooltipContent>x</TooltipContent>)).toThrow(/inside <Tooltip>/)
    spy.mockRestore()
  })
})

function CardFixture(props: Partial<React.ComponentProps<typeof HoverCard>>) {
  return (
    <HoverCard {...props}>
      <HoverCardTrigger>
        <a href="#kestrel">Kestrel</a>
      </HoverCardTrigger>
      <HoverCardContent aria-label="Operative" title="Profile">
        Recon specialist
      </HoverCardContent>
    </HoverCard>
  )
}
const link = () => screen.getByRole('link', { name: 'Kestrel' })

describe('HoverCard', () => {
  it('opens after the open delay on hover', () => {
    const onOpenChange = vi.fn()
    render(<CardFixture onOpenChange={onOpenChange} />)
    fireEvent.pointerEnter(link())
    advance(499)
    expect(screen.queryByRole('dialog')).toBeNull()
    advance(1)
    const card = screen.getByRole('dialog', { name: 'Operative' })
    expect(card).toHaveTextContent('Profile')
    expect(card).toHaveTextContent('Recon specialist')
    expect(link()).toHaveAttribute('aria-describedby', card.id)
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
  })

  it('opens on focus too', () => {
    render(<CardFixture openDelay={100} />)
    act(() => link().focus())
    advance(100)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('closes after the close delay when the pointer leaves', () => {
    render(<CardFixture openDelay={0} closeDelay={250} />)
    fireEvent.pointerEnter(link())
    advance(0)
    fireEvent.pointerLeave(link())
    advance(249)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    advance(1)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('stays open while the pointer is over the card', () => {
    render(<CardFixture openDelay={0} closeDelay={250} />)
    fireEvent.pointerEnter(link())
    advance(0)
    fireEvent.pointerLeave(link())
    advance(100)
    fireEvent.pointerEnter(screen.getByRole('dialog'))
    advance(1000)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.pointerLeave(screen.getByRole('dialog'))
    advance(250)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('cancels a pending open when the pointer leaves early', () => {
    render(<CardFixture openDelay={500} closeDelay={0} />)
    fireEvent.pointerEnter(link())
    advance(100)
    fireEvent.pointerLeave(link())
    advance(2000)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('closes on Escape and on blur', () => {
    const onOpenChange = vi.fn()
    render(<CardFixture openDelay={0} closeDelay={0} onOpenChange={onOpenChange} />)
    act(() => link().focus())
    advance(0)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    act(() => link().blur())
    act(() => link().focus())
    advance(0)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    act(() => link().blur())
    advance(0)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('wraps plain text when not asChild and throws outside the root', () => {
    render(
      <HoverCard openDelay={0}>
        <HoverCardTrigger asChild={false}>Sector 4</HoverCardTrigger>
        <HoverCardContent aria-label="Sector">Cargo dock</HoverCardContent>
      </HoverCard>,
    )
    const wrapper = screen.getByText('Sector 4')
    expect(wrapper).toHaveAttribute('tabindex', '0')
    fireEvent.pointerEnter(wrapper)
    advance(0)
    expect(screen.getByRole('dialog', { name: 'Sector' })).toBeInTheDocument()
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<HoverCardContent>x</HoverCardContent>)).toThrow(/inside <HoverCard>/)
    spy.mockRestore()
  })
})

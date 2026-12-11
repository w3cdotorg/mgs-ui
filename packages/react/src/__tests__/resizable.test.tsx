import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '../index'

function Two(props: Partial<React.ComponentProps<typeof ResizablePanelGroup>> & { a?: object; b?: object }) {
  const { a, b, ...rest } = props
  return (
    <ResizablePanelGroup data-testid="group" {...rest}>
      <ResizablePanel data-testid="a" {...a}>
        Map
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel data-testid="b" {...b}>
        Feed
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
const handle = () => screen.getByRole('separator', { name: 'Resize panels' })
const basis = (id: string) => screen.getByTestId(id).style.flexBasis

describe('Resizable', () => {
  it('splits space evenly by default and exposes a focusable separator', () => {
    render(<Two />)
    expect(basis('a')).toBe('50%')
    expect(basis('b')).toBe('50%')
    expect(handle()).toHaveAttribute('tabindex', '0')
    expect(handle()).toHaveAttribute('aria-orientation', 'vertical')
    expect(handle()).toHaveAttribute('aria-valuenow', '50')
    expect(handle()).toHaveAttribute('aria-valuemin', '10')
    expect(handle()).toHaveAttribute('aria-valuemax', '90')
  })

  it('honours default sizes, sharing the rest between unsized panels', () => {
    render(
      <ResizablePanelGroup>
        <ResizablePanel data-testid="a" defaultSize={20} />
        <ResizableHandle />
        <ResizablePanel data-testid="b" />
        <ResizableHandle />
        <ResizablePanel data-testid="c" />
      </ResizablePanelGroup>,
    )
    expect([basis('a'), basis('b'), basis('c')]).toEqual(['20%', '40%', '40%'])
    const handles = screen.getAllByRole('separator')
    expect(handles[0]).toHaveAttribute('aria-valuenow', '20')
    expect(handles[1]).toHaveAttribute('aria-valuenow', '40')
  })

  it('resizes by 2% with the arrow keys and 10% with Shift', async () => {
    const onLayout = vi.fn()
    render(<Two onLayout={onLayout} />)
    handle().focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(basis('a')).toBe('52%')
    expect(basis('b')).toBe('48%')
    expect(handle()).toHaveAttribute('aria-valuenow', '52')
    await userEvent.keyboard('{Shift>}{ArrowLeft}{/Shift}')
    expect(basis('a')).toBe('42%')
    expect(onLayout).toHaveBeenLastCalledWith([42, 58])
  })

  it('ignores the other axis and unrelated keys', async () => {
    render(<Two />)
    handle().focus()
    await userEvent.keyboard('{ArrowUp}{ArrowDown}a')
    expect(basis('a')).toBe('50%')
  })

  it('jumps to the bounds with Home and End and never crosses a minimum', async () => {
    render(<Two a={{ minSize: 20 }} b={{ minSize: 30 }} />)
    expect(handle()).toHaveAttribute('aria-valuemin', '20')
    expect(handle()).toHaveAttribute('aria-valuemax', '70')
    handle().focus()
    await userEvent.keyboard('{Home}')
    expect([basis('a'), basis('b')]).toEqual(['20%', '80%'])
    await userEvent.keyboard('{ArrowLeft}')
    expect(basis('a')).toBe('20%')
    await userEvent.keyboard('{End}')
    expect([basis('a'), basis('b')]).toEqual(['70%', '30%'])
    await userEvent.keyboard('{ArrowRight}')
    expect(basis('a')).toBe('70%')
  })

  it('uses ↑/↓ and a horizontal separator when stacked vertically', async () => {
    render(<Two direction="vertical" />)
    expect(handle()).toHaveAttribute('aria-orientation', 'horizontal')
    expect(screen.getByTestId('group')).toHaveAttribute('data-direction', 'vertical')
    handle().focus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}')
    expect(basis('a')).toBe('52%')
    await userEvent.keyboard('{ArrowRight}')
    expect(basis('a')).toBe('52%')
  })

  it('only moves the two panels around the active handle', async () => {
    render(
      <ResizablePanelGroup>
        <ResizablePanel data-testid="a" defaultSize={30} />
        <ResizableHandle />
        <ResizablePanel data-testid="b" defaultSize={40} />
        <ResizableHandle />
        <ResizablePanel data-testid="c" defaultSize={30} />
      </ResizablePanelGroup>,
    )
    screen.getAllByRole('separator')[1].focus()
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}')
    expect([basis('a'), basis('b'), basis('c')]).toEqual(['30%', '50%', '20%'])
  })

  it('resizes while dragging the handle and stops on release', () => {
    render(<Two />)
    const group = screen.getByTestId('group')
    group.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 400, height: 200, right: 400, bottom: 200, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect
    // jsdom has no PointerEvent: MouseEvents with pointer types carry the coordinates.
    fireEvent(handle(), new MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 200 }))
    expect(handle()).toHaveAttribute('data-dragging', 'true')
    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientX: 240 }))
    })
    expect([basis('a'), basis('b')]).toEqual(['60%', '40%'])
    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientX: 0 }))
    })
    expect(basis('a')).toBe('10%')
    act(() => {
      window.dispatchEvent(new MouseEvent('pointerup', {}))
    })
    expect(handle()).not.toHaveAttribute('data-dragging')
    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientX: 300 }))
    })
    expect(basis('a')).toBe('10%')
  })

  it('drags along the vertical axis when stacked', () => {
    render(<Two direction="vertical" />)
    screen.getByTestId('group').getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 400, height: 200, right: 400, bottom: 200, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect
    fireEvent(handle(), new MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientY: 100 }))
    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientY: 60 }))
      window.dispatchEvent(new MouseEvent('pointerup', {}))
    })
    expect([basis('a'), basis('b')]).toEqual(['30%', '70%'])
  })

  it('can hide the grip and keeps non-panel children', () => {
    render(
      <ResizablePanelGroup>
        <ResizablePanel>One</ResizablePanel>
        <ResizableHandle withHandle={false} data-testid="h" />
        <ResizablePanel>Two</ResizablePanel>
        <p>Footer note</p>
      </ResizablePanelGroup>,
    )
    expect(screen.getByTestId('h')).toBeEmptyDOMElement()
    expect(screen.getByText('Footer note')).toBeInTheDocument()
  })

  it('throws when a handle is used outside a group', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<ResizableHandle />)).toThrow(/inside <ResizablePanelGroup>/)
    spy.mockRestore()
  })
})

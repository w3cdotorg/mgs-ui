import * as React from 'react'
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Portal,
  cn,
  composeRefs,
  nextIndex,
  useControllableState,
  useEscape,
  useFloating,
  useFocusTrap,
  useOutsideClick,
  type Align,
  type Side,
} from '../index'

describe('cn', () => {
  it('joins truthy class names', () => {
    expect(cn('a', false, null, undefined, '', 'b')).toBe('a b')
    expect(cn()).toBe('')
  })
})

describe('nextIndex', () => {
  it('moves vertically by default and wraps', () => {
    expect(nextIndex('ArrowDown', 0, 3)).toBe(1)
    expect(nextIndex('ArrowDown', 2, 3)).toBe(0)
    expect(nextIndex('ArrowUp', 0, 3)).toBe(2)
    expect(nextIndex('ArrowUp', 2, 3)).toBe(1)
    expect(nextIndex('ArrowRight', 0, 3)).toBe(-1)
    expect(nextIndex('ArrowLeft', 0, 3)).toBe(-1)
  })

  it('moves horizontally when asked', () => {
    const o = { orientation: 'horizontal' as const }
    expect(nextIndex('ArrowRight', 0, 3, o)).toBe(1)
    expect(nextIndex('ArrowLeft', 0, 3, o)).toBe(2)
    expect(nextIndex('ArrowDown', 0, 3, o)).toBe(-1)
    expect(nextIndex('ArrowUp', 0, 3, o)).toBe(-1)
  })

  it('accepts both axes', () => {
    const o = { orientation: 'both' as const }
    expect(nextIndex('ArrowRight', 0, 3, o)).toBe(1)
    expect(nextIndex('ArrowDown', 0, 3, o)).toBe(1)
    expect(nextIndex('ArrowLeft', 1, 3, o)).toBe(0)
    expect(nextIndex('ArrowUp', 1, 3, o)).toBe(0)
  })

  it('stops at the ends without loop', () => {
    expect(nextIndex('ArrowDown', 2, 3, { loop: false })).toBe(2)
    expect(nextIndex('ArrowUp', 0, 3, { loop: false })).toBe(0)
  })

  it('handles Home, End, unknown keys and empty lists', () => {
    expect(nextIndex('Home', 2, 3)).toBe(0)
    expect(nextIndex('End', 0, 3)).toBe(2)
    expect(nextIndex('Enter', 0, 3)).toBe(-1)
    expect(nextIndex('ArrowDown', 0, 0)).toBe(-1)
    expect(nextIndex('Home', 0, 0)).toBe(-1)
  })

  it('enters the list from "no current item"', () => {
    expect(nextIndex('ArrowDown', -1, 3)).toBe(0)
    expect(nextIndex('ArrowUp', -1, 3)).toBe(2)
  })
})

describe('useControllableState', () => {
  it('holds its own state when uncontrolled', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }))
    expect(result.current[0]).toBe(1)
    act(() => result.current[1](2))
    expect(result.current[0]).toBe(2)
    expect(onChange).toHaveBeenCalledExactlyOnceWith(2)
  })

  it('supports functional updates based on the latest value', () => {
    const { result } = renderHook(() => useControllableState({ defaultValue: 1 }))
    act(() => result.current[1]((v) => v + 1))
    act(() => result.current[1]((v) => v * 10))
    expect(result.current[0]).toBe(20)
  })

  it('defers to the controlled value and only reports changes', () => {
    const onChange = vi.fn()
    const { result, rerender } = renderHook(({ value }) => useControllableState({ value, defaultValue: 0, onChange }), {
      initialProps: { value: 5 },
    })
    act(() => result.current[1](6))
    expect(onChange).toHaveBeenCalledExactlyOnceWith(6)
    expect(result.current[0]).toBe(5)
    rerender({ value: 6 })
    expect(result.current[0]).toBe(6)
  })

  it('does not call onChange when the value is unchanged', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useControllableState({ defaultValue: 'a', onChange }))
    act(() => result.current[1]('a'))
    act(() => result.current[1]((v) => v))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('always calls the latest onChange and keeps a stable setter', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { result, rerender } = renderHook(({ onChange }) => useControllableState({ defaultValue: 0, onChange }), {
      initialProps: { onChange: first },
    })
    const setter = result.current[1]
    rerender({ onChange: second })
    expect(result.current[1]).toBe(setter)
    act(() => setter(1))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledExactlyOnceWith(1)
  })
})

describe('composeRefs', () => {
  it('assigns object and callback refs and skips empty ones', () => {
    const objectRef = React.createRef<HTMLDivElement>()
    const callbackRef = vi.fn()
    const ref = composeRefs<HTMLDivElement>(objectRef, undefined, callbackRef)
    const node = document.createElement('div')
    ref(node)
    expect(objectRef.current).toBe(node)
    expect(callbackRef).toHaveBeenCalledWith(node)
    ref(null)
    expect(objectRef.current).toBeNull()
    expect(callbackRef).toHaveBeenLastCalledWith(null)
  })
})

describe('useOutsideClick', () => {
  function Harness({ onOutside, enabled }: { onOutside: () => void; enabled?: boolean }) {
    const a = React.useRef<HTMLDivElement>(null)
    const b = React.useRef<HTMLDivElement>(null)
    useOutsideClick([a, b], onOutside, enabled)
    return (
      <>
        <div ref={a}>
          <span>inside a</span>
        </div>
        <div ref={b}>inside b</div>
        <p>outside</p>
      </>
    )
  }

  it('fires only for presses outside every ref', () => {
    const onOutside = vi.fn()
    render(<Harness onOutside={onOutside} />)
    fireEvent.pointerDown(screen.getByText('inside a'))
    fireEvent.pointerDown(screen.getByText('inside b'))
    expect(onOutside).not.toHaveBeenCalled()
    fireEvent.pointerDown(screen.getByText('outside'))
    expect(onOutside).toHaveBeenCalledOnce()
  })

  it('listens only while enabled and cleans up on unmount', () => {
    const onOutside = vi.fn()
    const { rerender, unmount } = render(<Harness onOutside={onOutside} enabled={false} />)
    fireEvent.pointerDown(document.body)
    expect(onOutside).not.toHaveBeenCalled()
    rerender(<Harness onOutside={onOutside} enabled />)
    fireEvent.pointerDown(document.body)
    expect(onOutside).toHaveBeenCalledOnce()
    unmount()
    fireEvent.pointerDown(document.body)
    expect(onOutside).toHaveBeenCalledOnce()
  })

  it('uses the latest handler without re-subscribing', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = render(<Harness onOutside={first} />)
    rerender(<Harness onOutside={second} />)
    fireEvent.pointerDown(document.body)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledOnce()
  })
})

describe('useEscape', () => {
  function Harness({ onEscape, enabled }: { onEscape: () => void; enabled?: boolean }) {
    useEscape(onEscape, enabled)
    return null
  }

  it('fires on Escape only, while enabled', () => {
    const onEscape = vi.fn()
    const { rerender, unmount } = render(<Harness onEscape={onEscape} />)
    fireEvent.keyDown(document, { key: 'Enter' })
    expect(onEscape).not.toHaveBeenCalled()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onEscape).toHaveBeenCalledOnce()
    rerender(<Harness onEscape={onEscape} enabled={false} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onEscape).toHaveBeenCalledOnce()
    rerender(<Harness onEscape={onEscape} enabled />)
    unmount()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onEscape).toHaveBeenCalledOnce()
  })
})

describe('useFocusTrap', () => {
  function Trap({ active, empty }: { active: boolean; empty?: boolean }) {
    const ref = React.useRef<HTMLDivElement>(null)
    useFocusTrap(ref, active)
    return (
      <div ref={ref} tabIndex={-1} data-testid="trap">
        {!empty && (
          <>
            <button>First</button>
            <button disabled>Disabled</button>
            <a href="#x">Link</a>
            <span tabIndex={-1}>Skipped</span>
            <input aria-label="Last" />
          </>
        )}
      </div>
    )
  }

  it('focuses the first focusable element and cycles with Tab / Shift+Tab', async () => {
    render(
      <>
        <button>Outside</button>
        <Trap active />
      </>,
    )
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'Link' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('textbox', { name: 'Last' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(screen.getByRole('textbox', { name: 'Last' })).toHaveFocus()
  })

  it('focuses the container and blocks Tab when nothing is focusable', async () => {
    render(
      <>
        <button>Outside</button>
        <Trap active empty />
      </>,
    )
    expect(screen.getByTestId('trap')).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByTestId('trap')).toHaveFocus()
  })

  it('restores focus to the previously focused element when released', () => {
    const { rerender } = render(
      <>
        <button>Opener</button>
        <Trap active={false} />
      </>,
    )
    screen.getByRole('button', { name: 'Opener' }).focus()
    rerender(
      <>
        <button>Opener</button>
        <Trap active />
      </>,
    )
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
    rerender(
      <>
        <button>Opener</button>
        <Trap active={false} />
      </>,
    )
    expect(screen.getByRole('button', { name: 'Opener' })).toHaveFocus()
  })

  it('does nothing while inactive', async () => {
    render(
      <>
        <button>Outside</button>
        <Trap active={false} />
      </>,
    )
    expect(document.body).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Outside' })).toHaveFocus()
  })
})

describe('Portal', () => {
  afterEach(() => document.documentElement.removeAttribute('data-mgs-theme'))

  it('renders into document.body, outside the React parent', () => {
    const { container } = render(
      <div data-testid="parent">
        <Portal>
          <span>Overlay</span>
        </Portal>
      </div>,
    )
    const overlay = screen.getByText('Overlay')
    expect(container).not.toContainElement(overlay)
    expect(document.body).toContainElement(overlay)
  })

  it('takes the theme of the anchor’s nearest themed ancestor', () => {
    function Harness() {
      const anchor = React.useRef<HTMLButtonElement>(null)
      return (
        <div data-mgs-theme="mgs1">
          <div data-mgs-theme="mgs3">
            <button ref={anchor}>Anchor</button>
            <Portal anchor={anchor}>
              <span>Overlay</span>
            </Portal>
          </div>
        </div>
      )
    }
    render(<Harness />)
    expect(screen.getByText('Overlay').parentElement).toHaveAttribute('data-mgs-theme', 'mgs3')
  })

  it('falls back to the first themed element of the document', () => {
    document.documentElement.setAttribute('data-mgs-theme', 'mgs2')
    render(
      <Portal>
        <span>Overlay</span>
      </Portal>,
    )
    expect(screen.getByText('Overlay').parentElement).toHaveAttribute('data-mgs-theme', 'mgs2')
  })

  it('sets no theme attribute when nothing is themed', () => {
    render(
      <Portal>
        <span>Overlay</span>
      </Portal>,
    )
    expect(screen.getByText('Overlay').parentElement).not.toHaveAttribute('data-mgs-theme')
  })

  it('removes its node on unmount', () => {
    const { unmount } = render(
      <Portal>
        <span>Overlay</span>
      </Portal>,
    )
    unmount()
    expect(screen.queryByText('Overlay')).toBeNull()
  })
})

describe('useFloating', () => {
  // jsdom viewport: 1024 × 768.
  const rects: Record<string, { left: number; top: number; width: number; height: number }> = {}
  let spy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    rects.anchor = { left: 100, top: 100, width: 80, height: 20 }
    rects.floating = { left: 0, top: 0, width: 120, height: 50 }
    spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const r = rects[(this as HTMLElement).dataset.testid ?? ''] ?? { left: 0, top: 0, width: 0, height: 0 }
      return {
        ...r,
        x: r.left,
        y: r.top,
        right: r.left + r.width,
        bottom: r.top + r.height,
        toJSON: () => ({}),
      } as DOMRect
    })
  })
  afterEach(() => spy.mockRestore())

  function Harness({
    open = true,
    ...opts
  }: {
    open?: boolean
    side?: Side
    align?: Align
    offset?: number
    matchWidth?: boolean
  }) {
    const anchor = React.useRef<HTMLButtonElement>(null)
    const floating = React.useRef<HTMLDivElement>(null)
    const { style, side } = useFloating(anchor, floating, open, opts)
    return (
      <>
        <button ref={anchor} data-testid="anchor" />
        <div ref={floating} data-testid="floating" data-side={side} style={style} />
      </>
    )
  }
  const pos = () => {
    const el = screen.getByTestId('floating')
    return {
      top: el.style.top,
      left: el.style.left,
      side: el.dataset.side,
      visibility: el.style.visibility,
      position: el.style.position,
    }
  }

  it('stays hidden while closed', () => {
    render(<Harness open={false} />)
    expect(pos()).toMatchObject({ visibility: 'hidden', position: 'fixed' })
  })

  it('places below the anchor, aligned to its start, by default', () => {
    render(<Harness />)
    expect(pos()).toEqual({ top: '126px', left: '100px', side: 'bottom', visibility: 'visible', position: 'fixed' })
  })

  it.each([
    ['center', '80px'],
    ['end', '60px'],
  ] as const)('aligns %s on the cross axis', (align, left) => {
    render(<Harness align={align} />)
    expect(pos().left).toBe(left)
  })

  it('honours the offset and the top side', () => {
    render(<Harness side="top" offset={10} />)
    expect(pos()).toMatchObject({ top: '40px', side: 'top' })
  })

  it('flips from bottom to top when there is no room below', () => {
    rects.anchor = { left: 100, top: 730, width: 80, height: 20 }
    render(<Harness />)
    expect(pos()).toMatchObject({ top: '674px', side: 'top' })
  })

  it('flips from top to bottom when there is no room above', () => {
    rects.anchor = { left: 100, top: 10, width: 80, height: 20 }
    render(<Harness side="top" />)
    expect(pos()).toMatchObject({ top: '36px', side: 'bottom' })
  })

  it.each([
    ['start', '100px'],
    ['center', '85px'],
    ['end', '70px'],
  ] as const)('places to the right with %s alignment', (align, top) => {
    render(<Harness side="right" align={align} />)
    expect(pos()).toMatchObject({ left: '186px', top, side: 'right' })
  })

  it('places to the left when there is room', () => {
    rects.anchor = { left: 400, top: 100, width: 80, height: 20 }
    render(<Harness side="left" />)
    expect(pos()).toMatchObject({ left: '274px', side: 'left' })
  })

  it('flips between left and right at the viewport edges', () => {
    const { unmount } = render(<Harness side="left" />)
    expect(pos()).toMatchObject({ left: '186px', side: 'right' })
    unmount()
    rects.anchor = { left: 900, top: 100, width: 80, height: 20 }
    render(<Harness side="right" />)
    expect(pos()).toMatchObject({ left: '774px', side: 'left' })
  })

  it('keeps the element inside the viewport', () => {
    rects.anchor = { left: 1000, top: 100, width: 20, height: 20 }
    const { unmount } = render(<Harness />)
    expect(pos().left).toBe('900px')
    unmount()
    rects.anchor = { left: -50, top: 100, width: 20, height: 20 }
    render(<Harness />)
    expect(pos().left).toBe('4px')
  })

  it('matches the anchor width on request', () => {
    render(<Harness matchWidth align="end" />)
    const el = screen.getByTestId('floating')
    expect(el.style.minWidth).toBe('80px')
    expect(el.style.left).toBe('100px')
  })

  it('repositions on resize and scroll while open', () => {
    render(<Harness />)
    rects.anchor = { left: 300, top: 200, width: 80, height: 20 }
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(pos()).toMatchObject({ top: '226px', left: '300px' })
    rects.anchor = { left: 300, top: 150, width: 80, height: 20 }
    act(() => {
      document.dispatchEvent(new Event('scroll'))
    })
    expect(pos().top).toBe('176px')
  })

  it('stops listening once closed', () => {
    const { rerender } = render(<Harness />)
    rerender(<Harness open={false} />)
    rects.anchor = { left: 300, top: 200, width: 80, height: 20 }
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })
    expect(pos()).toMatchObject({ top: '126px', left: '100px' })
  })
})

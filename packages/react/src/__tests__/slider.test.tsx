import * as React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Slider } from '../index'

function mockTrack(slider: HTMLElement, left = 0, width = 200) {
  const track = slider.parentElement as HTMLElement
  track.getBoundingClientRect = () =>
    ({ left, width, top: 0, height: 10, right: left + width, bottom: 10, x: left, y: 0, toJSON: () => ({}) }) as DOMRect
  return track
}

// jsdom has no PointerEvent constructor that carries coordinates; a MouseEvent with the pointer type does.
function pointer(el: Element, type: 'pointerdown' | 'pointermove' | 'pointerup', clientX: number) {
  fireEvent(el, new MouseEvent(type, { bubbles: true, cancelable: true, clientX }))
}

describe('Slider', () => {
  it('exposes slider semantics with defaults', () => {
    render(<Slider aria-label="Volume" />)
    const slider = screen.getByRole('slider', { name: 'Volume' })
    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '100')
    expect(slider).toHaveAttribute('aria-valuenow', '0')
    expect(slider).toHaveAttribute('aria-orientation', 'horizontal')
    expect(slider).toHaveAttribute('tabindex', '0')
  })

  it('starts at min when no value is given', () => {
    render(<Slider aria-label="v" min={10} max={20} />)
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '10')
  })

  it('supports aria-labelledby', () => {
    render(
      <>
        <span id="lbl">Scope zoom</span>
        <Slider aria-labelledby="lbl" />
      </>,
    )
    expect(screen.getByRole('slider', { name: 'Scope zoom' })).toBeInTheDocument()
  })

  it('moves by one step with the arrow keys', async () => {
    const onValueChange = vi.fn()
    const onValueCommit = vi.fn()
    render(
      <Slider aria-label="v" defaultValue={50} step={5} onValueChange={onValueChange} onValueCommit={onValueCommit} />,
    )
    const slider = screen.getByRole('slider')
    slider.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(slider).toHaveAttribute('aria-valuenow', '55')
    await userEvent.keyboard('{ArrowUp}')
    expect(slider).toHaveAttribute('aria-valuenow', '60')
    await userEvent.keyboard('{ArrowLeft}{ArrowDown}')
    expect(slider).toHaveAttribute('aria-valuenow', '50')
    expect(onValueChange.mock.calls.map((c) => c[0])).toEqual([55, 60, 55, 50])
    expect(onValueCommit.mock.calls.map((c) => c[0])).toEqual([55, 60, 55, 50])
  })

  it('jumps a tenth of the range with PageUp/PageDown and to the bounds with Home/End', async () => {
    render(<Slider aria-label="v" defaultValue={50} />)
    const slider = screen.getByRole('slider')
    slider.focus()
    await userEvent.keyboard('{PageUp}')
    expect(slider).toHaveAttribute('aria-valuenow', '60')
    await userEvent.keyboard('{PageDown}{PageDown}')
    expect(slider).toHaveAttribute('aria-valuenow', '40')
    await userEvent.keyboard('{End}')
    expect(slider).toHaveAttribute('aria-valuenow', '100')
    await userEvent.keyboard('{Home}')
    expect(slider).toHaveAttribute('aria-valuenow', '0')
  })

  it('clamps at the bounds', async () => {
    const onValueChange = vi.fn()
    render(<Slider aria-label="v" min={0} max={3} defaultValue={3} onValueChange={onValueChange} />)
    const slider = screen.getByRole('slider')
    slider.focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(slider).toHaveAttribute('aria-valuenow', '3')
    expect(onValueChange).not.toHaveBeenCalled()
    await userEvent.keyboard('{Home}{ArrowLeft}')
    expect(slider).toHaveAttribute('aria-valuenow', '0')
  })

  it('keeps decimal steps exact', async () => {
    render(<Slider aria-label="v" min={0} max={1} step={0.1} defaultValue={0.1} />)
    const slider = screen.getByRole('slider')
    slider.focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(slider).toHaveAttribute('aria-valuenow', '0.3')
  })

  it('ignores unrelated keys', async () => {
    const onValueChange = vi.fn()
    render(<Slider aria-label="v" defaultValue={5} onValueChange={onValueChange} />)
    screen.getByRole('slider').focus()
    await userEvent.keyboard('a{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('is fully controlled', async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Slider aria-label="v" value={20} onValueChange={onValueChange} />)
    const slider = screen.getByRole('slider')
    slider.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(21)
    expect(slider).toHaveAttribute('aria-valuenow', '20')
    rerender(<Slider aria-label="v" value={21} onValueChange={onValueChange} />)
    expect(slider).toHaveAttribute('aria-valuenow', '21')
  })

  it('cannot be operated when disabled', async () => {
    const onValueChange = vi.fn()
    render(<Slider aria-label="v" disabled defaultValue={10} onValueChange={onValueChange} />)
    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-disabled', 'true')
    expect(slider).toHaveAttribute('tabindex', '-1')
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    const track = mockTrack(slider)
    pointer(track, 'pointerdown', 100)
    pointer(track, 'pointerup', 100)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(slider).toHaveAttribute('aria-valuenow', '10')
  })

  it('sets the value from a pointer press on the track and commits on release', () => {
    const onValueChange = vi.fn()
    const onValueCommit = vi.fn()
    render(<Slider aria-label="v" onValueChange={onValueChange} onValueCommit={onValueCommit} />)
    const slider = screen.getByRole('slider')
    const track = mockTrack(slider, 100, 200)
    pointer(track, 'pointerdown', 150)
    expect(slider).toHaveAttribute('aria-valuenow', '25')
    expect(slider).toHaveFocus()
    expect(onValueCommit).not.toHaveBeenCalled()
    pointer(track, 'pointerup', 250)
    expect(slider).toHaveAttribute('aria-valuenow', '75')
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith(75)
    expect(onValueChange.mock.calls.map((c) => c[0])).toEqual([25, 75])
  })

  it('clamps pointer positions outside the track and snaps to the step', () => {
    render(<Slider aria-label="v" min={0} max={10} step={2} />)
    const slider = screen.getByRole('slider')
    const track = mockTrack(slider, 0, 100)
    pointer(track, 'pointerdown', 500)
    expect(slider).toHaveAttribute('aria-valuenow', '10')
    pointer(track, 'pointerup', -50)
    expect(slider).toHaveAttribute('aria-valuenow', '0')
    pointer(track, 'pointerdown', 47)
    expect(slider).toHaveAttribute('aria-valuenow', '4')
  })

  it('follows the pointer while it is captured, and ignores stray moves', () => {
    const onValueCommit = vi.fn()
    render(<Slider aria-label="v" onValueCommit={onValueCommit} />)
    const slider = screen.getByRole('slider')
    const track = mockTrack(slider, 0, 200)
    pointer(track, 'pointermove', 100)
    expect(slider).toHaveAttribute('aria-valuenow', '0')
    track.hasPointerCapture = () => true
    pointer(track, 'pointerdown', 20)
    pointer(track, 'pointermove', 100)
    expect(slider).toHaveAttribute('aria-valuenow', '50')
    pointer(track, 'pointermove', 160)
    expect(slider).toHaveAttribute('aria-valuenow', '80')
    expect(onValueCommit).not.toHaveBeenCalled()
    pointer(track, 'pointerup', 160)
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith(80)
  })

  it('ignores pointer input while the track has no size', () => {
    render(<Slider aria-label="v" defaultValue={30} />)
    const slider = screen.getByRole('slider')
    pointer(slider.parentElement!, 'pointerdown', 100)
    expect(slider).toHaveAttribute('aria-valuenow', '30')
  })

  it('shows the value and submits it through a hidden input', async () => {
    const { container } = render(
      <form>
        <Slider aria-label="v" name="volume" defaultValue={7} showValue />
      </form>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('7')
    screen.getByRole('slider').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('status')).toHaveTextContent('8')
    expect(new FormData(container.querySelector('form')!).get('volume')).toBe('8')
  })

  it('forwards its ref to the root element', () => {
    const ref = React.createRef<HTMLDivElement>()
    render(<Slider ref={ref} aria-label="v" ticks={5} data-testid="root" />)
    expect(ref.current).toBe(screen.getByTestId('root'))
    expect(ref.current).toContainElement(screen.getByRole('slider'))
  })
})

import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RadioGroup, RadioGroupItem } from '../index'

function Difficulty(props: Partial<React.ComponentProps<typeof RadioGroup>> & { extremeDisabled?: boolean }) {
  const { extremeDisabled, ...rest } = props
  return (
    <RadioGroup aria-label="Difficulty" {...rest}>
      <RadioGroupItem value="easy">Easy</RadioGroupItem>
      <RadioGroupItem value="normal">Normal</RadioGroupItem>
      <RadioGroupItem value="hard">Hard</RadioGroupItem>
      <RadioGroupItem value="extreme" disabled={extremeDisabled}>
        Extreme
      </RadioGroupItem>
    </RadioGroup>
  )
}

describe('RadioGroup', () => {
  it('exposes a radiogroup with its radios', () => {
    render(<Difficulty orientation="horizontal" />)
    const group = screen.getByRole('radiogroup', { name: 'Difficulty' })
    expect(group).toHaveAttribute('aria-orientation', 'horizontal')
    expect(screen.getAllByRole('radio')).toHaveLength(4)
    expect(screen.getByRole('radio', { name: 'Normal' })).not.toBeChecked()
  })

  it('selects on click and reports the value', async () => {
    const onValueChange = vi.fn()
    render(<Difficulty onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('radio', { name: 'Hard' }))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('hard')
    expect(screen.getByRole('radio', { name: 'Hard' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Easy' })).not.toBeChecked()
  })

  it('honours defaultValue', () => {
    render(<Difficulty defaultValue="normal" />)
    expect(screen.getByRole('radio', { name: 'Normal' })).toBeChecked()
  })

  it('keeps a single tab stop: the checked radio, or the first one', () => {
    const { unmount } = render(<Difficulty />)
    expect(screen.getAllByRole('radio').map((r) => r.tabIndex)).toEqual([0, -1, -1, -1])
    unmount()
    render(<Difficulty defaultValue="hard" />)
    expect(screen.getAllByRole('radio').map((r) => r.tabIndex)).toEqual([-1, -1, 0, -1])
  })

  it('moves focus and selection with the arrow keys, wrapping around', async () => {
    const onValueChange = vi.fn()
    render(<Difficulty defaultValue="easy" onValueChange={onValueChange} />)
    screen.getByRole('radio', { name: 'Easy' }).focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Normal' })).toHaveFocus()
    expect(screen.getByRole('radio', { name: 'Normal' })).toBeChecked()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Hard' })).toBeChecked()
    await userEvent.keyboard('{ArrowUp}{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'Easy' })).toBeChecked()
    await userEvent.keyboard('{ArrowUp}')
    expect(screen.getByRole('radio', { name: 'Extreme' })).toHaveFocus()
    expect(onValueChange).toHaveBeenLastCalledWith('extreme')
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Easy' })).toBeChecked()
  })

  it('jumps with Home and End', async () => {
    render(<Difficulty defaultValue="normal" />)
    screen.getByRole('radio', { name: 'Normal' }).focus()
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('radio', { name: 'Extreme' })).toBeChecked()
    await userEvent.keyboard('{Home}')
    expect(screen.getByRole('radio', { name: 'Easy' })).toBeChecked()
  })

  it('skips disabled radios with the keyboard and ignores clicks on them', async () => {
    const onValueChange = vi.fn()
    render(<Difficulty defaultValue="hard" extremeDisabled onValueChange={onValueChange} />)
    const extreme = screen.getByRole('radio', { name: 'Extreme' })
    expect(extreme).toBeDisabled()
    await userEvent.click(extreme)
    expect(onValueChange).not.toHaveBeenCalled()
    screen.getByRole('radio', { name: 'Hard' }).focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Easy' })).toBeChecked()
  })

  it('disables every radio when the group is disabled', async () => {
    const onValueChange = vi.fn()
    render(<Difficulty disabled onValueChange={onValueChange} />)
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-disabled', 'true')
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled()
    await userEvent.click(screen.getByRole('radio', { name: 'Easy' }))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('is fully controlled', async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Difficulty value="easy" onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('radio', { name: 'Hard' }))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('hard')
    expect(screen.getByRole('radio', { name: 'Easy' })).toBeChecked()
    rerender(<Difficulty value="hard" onValueChange={onValueChange} />)
    expect(screen.getByRole('radio', { name: 'Hard' })).toBeChecked()
  })

  it('does not fire onValueChange when the checked radio is clicked again', async () => {
    const onValueChange = vi.fn()
    render(<Difficulty defaultValue="easy" onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('radio', { name: 'Easy' }))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('submits the selected value through a hidden input', async () => {
    const { container } = render(
      <form>
        <Difficulty name="difficulty" />
      </form>,
    )
    const form = container.querySelector('form')!
    expect(new FormData(form).get('difficulty')).toBeNull()
    await userEvent.click(screen.getByRole('radio', { name: 'Normal' }))
    expect(new FormData(form).getAll('difficulty')).toEqual(['normal'])
  })

  it('accepts a callback ref and leaves keys alone when focus is not on a radio', async () => {
    const callbackRef = vi.fn()
    const onValueChange = vi.fn()
    render(
      <RadioGroup ref={callbackRef} aria-label="g" onValueChange={onValueChange}>
        <RadioGroupItem value="a">A</RadioGroupItem>
        <input aria-label="Other" />
      </RadioGroup>,
    )
    expect(callbackRef).toHaveBeenCalledWith(screen.getByRole('radiogroup'))
    screen.getByRole('textbox', { name: 'Other' }).focus()
    await userEvent.keyboard('{ArrowDown}{Home}')
    expect(screen.getByRole('textbox', { name: 'Other' })).toHaveFocus()
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('lets an item onClick cancel the selection', async () => {
    const onValueChange = vi.fn()
    render(
      <RadioGroup aria-label="g" onValueChange={onValueChange}>
        <RadioGroupItem value="a" onClick={(e) => e.preventDefault()}>
          A
        </RadioGroupItem>
      </RadioGroup>,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'A' }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole('radio', { name: 'A' })).not.toBeChecked()
  })

  it('forwards refs on the group and items, and calls a user onKeyDown', async () => {
    const groupRef = React.createRef<HTMLDivElement>()
    const itemRef = React.createRef<HTMLButtonElement>()
    const onKeyDown = vi.fn()
    render(
      <RadioGroup ref={groupRef} aria-label="g" onKeyDown={onKeyDown}>
        <RadioGroupItem ref={itemRef} value="a" aria-label="A" />
      </RadioGroup>,
    )
    expect(groupRef.current).toBe(screen.getByRole('radiogroup'))
    expect(itemRef.current).toBe(screen.getByRole('radio', { name: 'A' }))
    itemRef.current!.focus()
    await userEvent.keyboard('x')
    expect(onKeyDown).toHaveBeenCalled()
  })
})

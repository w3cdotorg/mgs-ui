import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox, type CheckedState } from '../index'

const play = vi.hoisted(() => vi.fn())
vi.mock('../sound', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../sound')>()
  return {
    ...actual,
    useSound: () => ({ enabled: true, setEnabled: () => {}, volume: 0.4, setVolume: () => {}, play }),
  }
})
beforeEach(() => play.mockClear())

describe('Checkbox', () => {
  it('starts unchecked and toggles on click', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Subtitles" onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole('checkbox', { name: 'Subtitles' })
    expect(box).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(box)
    expect(box).toHaveAttribute('aria-checked', 'true')
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    await userEvent.click(box)
    expect(box).toHaveAttribute('aria-checked', 'false')
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
  })

  it('toggles with Space', async () => {
    render(<Checkbox aria-label="c" />)
    const box = screen.getByRole('checkbox')
    box.focus()
    await userEvent.keyboard(' ')
    expect(box).toBeChecked()
  })

  it('honours defaultChecked', () => {
    render(<Checkbox aria-label="c" defaultChecked />)
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('exposes indeterminate as mixed and resolves to checked', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="c" defaultChecked="indeterminate" onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole('checkbox')
    expect(box).toHaveAttribute('aria-checked', 'mixed')
    expect(box).toBePartiallyChecked()
    await userEvent.click(box)
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(box).toBeChecked()
  })

  it('is fully controlled', async () => {
    const onCheckedChange = vi.fn()
    const { rerender } = render(<Checkbox aria-label="c" checked={false} onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole('checkbox')
    await userEvent.click(box)
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(box).not.toBeChecked()
    rerender(<Checkbox aria-label="c" checked onCheckedChange={onCheckedChange} />)
    expect(box).toBeChecked()
  })

  it('works as a controlled component with state', async () => {
    function Demo() {
      const [v, setV] = React.useState<CheckedState>('indeterminate')
      return <Checkbox aria-label="c" checked={v} onCheckedChange={setV} />
    }
    render(<Demo />)
    const box = screen.getByRole('checkbox')
    await userEvent.click(box)
    expect(box).toBeChecked()
    await userEvent.click(box)
    expect(box).not.toBeChecked()
  })

  it('ignores clicks when disabled', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="c" disabled onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(screen.getByRole('checkbox')).toBeDisabled()
  })

  it('lets onClick cancel the toggle', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="c" onClick={(e) => e.preventDefault()} onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('submits a hidden input only while checked', async () => {
    const { container } = render(
      <form>
        <Checkbox aria-label="c" name="subtitles" value="yes" />
      </form>,
    )
    const form = container.querySelector('form')!
    expect(new FormData(form).get('subtitles')).toBeNull()
    await userEvent.click(screen.getByRole('checkbox'))
    expect(new FormData(form).get('subtitles')).toBe('yes')
  })

  it('defaults the submitted value to "on" and never submits while indeterminate', () => {
    const { container, rerender } = render(
      <form>
        <Checkbox aria-label="c" name="x" checked />
      </form>,
    )
    expect(new FormData(container.querySelector('form')!).get('x')).toBe('on')
    rerender(
      <form>
        <Checkbox aria-label="c" name="x" checked="indeterminate" />
      </form>,
    )
    expect(new FormData(container.querySelector('form')!).get('x')).toBeNull()
  })

  it('plays toggle sounds', async () => {
    render(<Checkbox aria-label="c" />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(play).toHaveBeenLastCalledWith('toggleOn')
    await userEvent.click(screen.getByRole('checkbox'))
    expect(play).toHaveBeenLastCalledWith('toggleOff')
  })

  it('forwards its ref', () => {
    const ref = React.createRef<HTMLButtonElement>()
    render(<Checkbox ref={ref} aria-label="c" />)
    expect(ref.current).toBe(screen.getByRole('checkbox'))
  })
})

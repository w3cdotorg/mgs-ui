import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Switch, Toggle } from '../index'

const play = vi.hoisted(() => vi.fn())
vi.mock('../sound', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../sound')>()
  return {
    ...actual,
    useSound: () => ({ enabled: true, setEnabled: () => {}, volume: 0.4, setVolume: () => {}, play }),
  }
})
beforeEach(() => play.mockClear())

describe('Switch', () => {
  it('toggles on click and reports the new state', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Radar" onCheckedChange={onCheckedChange} />)
    const sw = screen.getByRole('switch', { name: 'Radar' })
    expect(sw).not.toBeChecked()
    await userEvent.click(sw)
    expect(sw).toBeChecked()
    expect(onCheckedChange).toHaveBeenLastCalledWith(true)
    await userEvent.click(sw)
    expect(sw).not.toBeChecked()
    expect(onCheckedChange).toHaveBeenLastCalledWith(false)
  })

  it('toggles with Enter and Space', async () => {
    render(<Switch aria-label="Radar" />)
    const sw = screen.getByRole('switch')
    sw.focus()
    await userEvent.keyboard(' ')
    expect(sw).toBeChecked()
    await userEvent.keyboard('{Enter}')
    expect(sw).not.toBeChecked()
  })

  it('honours defaultChecked and the controlled prop', async () => {
    const onCheckedChange = vi.fn()
    const { rerender } = render(<Switch aria-label="s" defaultChecked />)
    expect(screen.getByRole('switch')).toBeChecked()
    rerender(<Switch key="controlled" aria-label="s" checked={false} onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.getByRole('switch')).not.toBeChecked()
  })

  it('does not toggle when disabled', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="s" disabled onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('lets onClick cancel the toggle', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="s" onClick={(e) => e.preventDefault()} onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('keeps the ON/OFF captions out of the accessible name', () => {
    render(<Switch aria-label="Night vision" onLabel="I" offLabel="O" />)
    const sw = screen.getByRole('switch', { name: 'Night vision' })
    expect(screen.getByText('I')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('O')).toHaveAttribute('aria-hidden', 'true')
    expect(sw).toBeInTheDocument()
  })

  it('submits on/off through a hidden input', async () => {
    const { container } = render(
      <form>
        <Switch aria-label="s" name="radar" />
      </form>,
    )
    const form = container.querySelector('form')!
    expect(new FormData(form).get('radar')).toBe('off')
    await userEvent.click(screen.getByRole('switch'))
    expect(new FormData(form).get('radar')).toBe('on')
  })

  it('plays toggle sounds and forwards its ref', async () => {
    const ref = React.createRef<HTMLButtonElement>()
    render(<Switch ref={ref} aria-label="s" />)
    expect(ref.current).toBe(screen.getByRole('switch'))
    await userEvent.click(ref.current!)
    expect(play).toHaveBeenLastCalledWith('toggleOn')
    await userEvent.click(ref.current!)
    expect(play).toHaveBeenLastCalledWith('toggleOff')
  })
})

describe('Toggle', () => {
  it('exposes aria-pressed and toggles on click', async () => {
    const onPressedChange = vi.fn()
    render(<Toggle onPressedChange={onPressedChange}>Crouch</Toggle>)
    const btn = screen.getByRole('button', { name: 'Crouch' })
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'true')
    expect(onPressedChange).toHaveBeenLastCalledWith(true)
    await userEvent.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    expect(onPressedChange).toHaveBeenLastCalledWith(false)
  })

  it('honours defaultPressed and the controlled prop', async () => {
    const onPressedChange = vi.fn()
    const { rerender } = render(<Toggle defaultPressed>T</Toggle>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    rerender(
      <Toggle key="c" pressed={false} onPressedChange={onPressedChange}>
        T
      </Toggle>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onPressedChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  })

  it('does not toggle when disabled or when onClick prevents default', async () => {
    const onPressedChange = vi.fn()
    const { rerender } = render(
      <Toggle disabled onPressedChange={onPressedChange}>
        T
      </Toggle>,
    )
    await userEvent.click(screen.getByRole('button'))
    rerender(
      <Toggle onClick={(e) => e.preventDefault()} onPressedChange={onPressedChange}>
        T
      </Toggle>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onPressedChange).not.toHaveBeenCalled()
  })

  it('plays toggle sounds and forwards its ref', async () => {
    const ref = React.createRef<HTMLButtonElement>()
    render(<Toggle ref={ref}>T</Toggle>)
    await userEvent.click(ref.current!)
    expect(play).toHaveBeenLastCalledWith('toggleOn')
    await userEvent.click(ref.current!)
    expect(play).toHaveBeenLastCalledWith('toggleOff')
  })
})

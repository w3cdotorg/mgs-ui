import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button, ButtonGroup } from '../index'

const play = vi.hoisted(() => vi.fn())
vi.mock('../sound', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../sound')>()
  return {
    ...actual,
    useSound: () => ({ enabled: true, setEnabled: () => {}, volume: 0.4, setVolume: () => {}, play }),
  }
})

beforeEach(() => play.mockClear())

describe('Button', () => {
  it('renders a button of type "button" by default', () => {
    render(<Button>Start</Button>)
    const btn = screen.getByRole('button', { name: 'Start' })
    expect(btn).toHaveAttribute('type', 'button')
    expect(btn).toHaveAttribute('data-mgs-sound', 'cursor')
  })

  it('honours an explicit type', () => {
    render(<Button type="submit">Send</Button>)
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', 'submit')
  })

  it('submits the surrounding form when type="submit"', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Send</Button>
      </form>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('calls onClick and plays the confirm sound', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Go</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(play).toHaveBeenCalledWith('confirm')
  })

  it.each(['default', 'primary', 'ghost', 'outline'] as const)('plays confirm for the %s variant', async (variant) => {
    render(<Button variant={variant}>Go</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(play).toHaveBeenCalledExactlyOnceWith('confirm')
  })

  it('plays the cancel sound for the danger variant', async () => {
    render(<Button variant="danger">Abort</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Abort' }))
    expect(play).toHaveBeenCalledExactlyOnceWith('cancel')
  })

  it('stays silent with the silent prop but still calls onClick', async () => {
    const onClick = vi.fn()
    render(
      <Button silent onClick={onClick}>
        Quiet
      </Button>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Quiet' }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(play).not.toHaveBeenCalled()
  })

  it('does nothing when disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Locked
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Locked' })
    expect(btn).toBeDisabled()
    await userEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
    expect(play).not.toHaveBeenCalled()
  })

  it('activates with Enter and Space', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Go</Button>)
    screen.getByRole('button', { name: 'Go' }).focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('keeps its label as the accessible name with the selection cursor and any size', () => {
    render(
      <Button cursor size="lg" variant="ghost" className="mine">
        New game
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'New game' })
    expect(btn.className.split(' ')).toContain('mine')
  })

  it('forwards its ref and extra props', () => {
    const ref = React.createRef<HTMLButtonElement>()
    render(
      <Button ref={ref} aria-label="Close" data-testid="x">
        ×
      </Button>,
    )
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Close' }))
    expect(ref.current).toHaveAttribute('data-testid', 'x')
  })
})

describe('ButtonGroup', () => {
  it('groups buttons under an accessible group', () => {
    render(
      <ButtonGroup aria-label="Loadout">
        <Button>Item</Button>
        <Button>Weapon</Button>
      </ButtonGroup>,
    )
    const group = screen.getByRole('group', { name: 'Loadout' })
    expect(group).toContainElement(screen.getByRole('button', { name: 'Item' }))
    expect(group).toContainElement(screen.getByRole('button', { name: 'Weapon' }))
  })

  it('does not expose an invalid aria-orientation on the group', () => {
    render(<ButtonGroup orientation="vertical" aria-label="g" />)
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-orientation')
  })

  it('forwards its ref', () => {
    const ref = React.createRef<HTMLDivElement>()
    render(<ButtonGroup ref={ref} aria-label="g" />)
    expect(ref.current).toBe(screen.getByRole('group'))
  })
})

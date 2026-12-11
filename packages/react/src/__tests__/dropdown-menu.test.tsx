import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Slot,
  TriggerButton,
} from '../index'

const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())))

interface FixtureProps extends Partial<React.ComponentProps<typeof DropdownMenu>> {
  onSave?: (e: Event) => void
  onLoad?: (e: Event) => void
  onDelete?: (e: Event) => void
}

function Fixture({ onSave, onLoad, onDelete, ...props }: FixtureProps) {
  const [radar, setRadar] = React.useState(false)
  return (
    <DropdownMenu {...props}>
      <DropdownMenuTrigger>File</DropdownMenuTrigger>
      <DropdownMenuContent aria-label="File actions">
        <DropdownMenuLabel>Data</DropdownMenuLabel>
        <DropdownMenuGroup aria-label="Slots">
          <DropdownMenuItem onSelect={onSave}>
            Save <DropdownMenuShortcut>S</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onLoad}>Load</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled onSelect={onDelete}>
          Delete
        </DropdownMenuItem>
        <DropdownMenuCheckboxItem checked={radar} onCheckedChange={setRadar}>
          Radar
        </DropdownMenuCheckboxItem>
        <DropdownMenuItem destructive>Quit</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const trigger = () => screen.getByRole('button', { name: 'File' })
const item = (name: string | RegExp) => screen.getByRole('menuitem', { name })
async function open() {
  await userEvent.click(trigger())
  await frame()
}

describe('DropdownMenu', () => {
  it('starts closed with a collapsed trigger', () => {
    render(<Fixture />)
    expect(trigger()).toHaveAttribute('aria-haspopup', 'menu')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(trigger()).not.toHaveAttribute('aria-controls')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('opens on click, links the trigger and focuses the first item', async () => {
    const onOpenChange = vi.fn()
    render(<Fixture onOpenChange={onOpenChange} />)
    await open()
    const menu = screen.getByRole('menu', { name: 'File actions' })
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(trigger()).toHaveAttribute('aria-controls', menu.id)
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(item(/Save/)).toHaveFocus()
  })

  it('opens with ArrowDown, Enter and Space from the trigger', async () => {
    for (const key of ['{ArrowDown}', '{Enter}', ' ']) {
      const { unmount } = render(<Fixture />)
      trigger().focus()
      await userEvent.keyboard(key)
      await frame()
      expect(screen.getByRole('menu')).toBeInTheDocument()
      unmount()
    }
  })

  it('toggles closed when the trigger is clicked again', async () => {
    render(<Fixture />)
    await open()
    await userEvent.click(trigger())
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('exposes groups, separators, checkbox items and disabled items', async () => {
    render(<Fixture />)
    await open()
    expect(screen.getByRole('group', { name: 'Slots' })).toContainElement(item('Load'))
    expect(screen.getByRole('separator')).toBeInTheDocument()
    expect(item('Delete')).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('menuitemcheckbox', { name: 'Radar' })).toHaveAttribute('aria-checked', 'false')
  })

  it('moves through items with the arrows, skipping disabled ones and wrapping', async () => {
    render(<Fixture />)
    await open()
    await userEvent.keyboard('{ArrowDown}')
    expect(item('Load')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitemcheckbox', { name: 'Radar' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(item(/Save/)).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(item('Quit')).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(item(/Save/)).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(item('Quit')).toHaveFocus()
  })

  it('supports typeahead', async () => {
    render(<Fixture />)
    await open()
    await userEvent.keyboard('q')
    expect(item('Quit')).toHaveFocus()
    await userEvent.keyboard('l')
    expect(item('Load')).toHaveFocus()
  })

  it('selects with Enter, closes and returns focus to the trigger', async () => {
    const onLoad = vi.fn()
    const onOpenChange = vi.fn()
    render(<Fixture onLoad={onLoad} onOpenChange={onOpenChange} />)
    await open()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onLoad).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).toBeNull()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(trigger()).toHaveFocus()
  })

  it('selects with Space and on click', async () => {
    const onSave = vi.fn()
    render(<Fixture onSave={onSave} />)
    await open()
    await userEvent.keyboard(' ')
    expect(onSave).toHaveBeenCalledTimes(1)
    await open()
    await userEvent.click(item(/Save/))
    expect(onSave).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('keeps the menu open when onSelect prevents default', async () => {
    const onSave = vi.fn((e: Event) => e.preventDefault())
    render(<Fixture onSave={onSave} />)
    await open()
    await userEvent.click(item(/Save/))
    expect(onSave).toHaveBeenCalledOnce()
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('never activates disabled items', async () => {
    const onDelete = vi.fn()
    render(<Fixture onDelete={onDelete} />)
    await open()
    await userEvent.click(item('Delete'))
    fireEvent.keyDown(item('Delete'), { key: 'Enter' })
    expect(onDelete).not.toHaveBeenCalled()
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('toggles checkbox items and reports the new state', async () => {
    render(<Fixture />)
    await open()
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Radar' }))
    await open()
    expect(screen.getByRole('menuitemcheckbox', { name: 'Radar' })).toHaveAttribute('aria-checked', 'true')
  })

  it('closes with Escape and restores focus, without bubbling Escape', async () => {
    const outer = vi.fn()
    render(
      <div onKeyDown={outer}>
        <Fixture />
      </div>,
    )
    await open()
    outer.mockClear()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(trigger()).toHaveFocus()
    expect(outer.mock.calls.filter(([e]) => e.key === 'Escape')).toHaveLength(0)
  })

  it('closes with Tab and restores focus', async () => {
    render(<Fixture />)
    await open()
    await userEvent.keyboard('{Tab}')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(trigger()).toHaveFocus()
  })

  it('closes on an outside press without stealing focus', async () => {
    render(
      <>
        <Fixture />
        <button>Elsewhere</button>
      </>,
    )
    await open()
    fireEvent.pointerDown(screen.getByRole('menu'))
    expect(screen.getByRole('menu')).toBeInTheDocument()
    const elsewhere = screen.getByRole('button', { name: 'Elsewhere' })
    elsewhere.focus()
    fireEvent.pointerDown(elsewhere)
    expect(screen.queryByRole('menu')).toBeNull()
    expect(elsewhere).toHaveFocus()
  })

  it('focuses the hovered item', async () => {
    render(<Fixture />)
    await open()
    fireEvent.pointerMove(item('Quit'))
    expect(item('Quit')).toHaveFocus()
    fireEvent.pointerMove(item('Delete'))
    expect(item('Quit')).toHaveFocus()
  })

  it('can be controlled', async () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(<Fixture open={false} onOpenChange={onOpenChange} />)
    await userEvent.click(trigger())
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.queryByRole('menu')).toBeNull()
    rerender(<Fixture open onOpenChange={onOpenChange} />)
    await frame()
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('supports defaultOpen and a custom onKeyDown that cancels the default', async () => {
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent onKeyDown={(e) => e.key === 'Escape' && e.preventDefault()}>
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await frame()
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('renders a custom trigger element with asChild, merging handlers', async () => {
    const onClick = vi.fn()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <a href="#menu" onClick={onClick}>
            Open
          </a>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    const link = screen.getByRole('link', { name: 'Open' })
    expect(link).toHaveAttribute('aria-haspopup', 'menu')
    await userEvent.click(link)
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('throws when parts are used outside the root', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<DropdownMenuTrigger>x</DropdownMenuTrigger>)).toThrow(/inside <DropdownMenu>/)
    spy.mockRestore()
  })
})

describe('Slot / TriggerButton', () => {
  it('Slot merges props, class names, styles, handlers and refs onto its child', async () => {
    const ours = vi.fn()
    const theirs = vi.fn()
    const slotRef = React.createRef<HTMLElement>()
    const childRef = React.createRef<HTMLButtonElement>()
    render(
      <Slot ref={slotRef} className="a" style={{ color: 'red' }} onClick={ours} data-x="1">
        <button ref={childRef} className="b" style={{ margin: 1 }} onClick={theirs}>
          Go
        </button>
      </Slot>,
    )
    const btn = screen.getByRole('button', { name: 'Go' })
    expect(btn.className).toBe('a b')
    expect(btn.style.color).toBe('red')
    expect(btn.style.margin).toBe('1px')
    expect(btn).toHaveAttribute('data-x', '1')
    expect(slotRef.current).toBe(btn)
    expect(childRef.current).toBe(btn)
    await userEvent.click(btn)
    expect(theirs).toHaveBeenCalledOnce()
    expect(ours).toHaveBeenCalledOnce()
  })

  it('Slot renders nothing without a valid element child', () => {
    const { container } = render(<Slot>plain text</Slot>)
    expect(container).toBeEmptyDOMElement()
  })

  it('TriggerButton is a type="button" by default', () => {
    render(<TriggerButton>Open</TriggerButton>)
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute('type', 'button')
  })
})

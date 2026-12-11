import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../index'

// Focus moves into the list one animation frame after it opens.
const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())))

type FixtureProps = Partial<React.ComponentProps<typeof Select>>

function Fixture(props: FixtureProps) {
  return (
    <Select {...props}>
      <SelectTrigger aria-label="Game">
        <SelectValue placeholder="Pick a game" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="alpha">
          Alpha <em>(1998)</em>
        </SelectItem>
        <SelectItem value="bravo">Bravo</SelectItem>
        <SelectItem value="charlie" disabled>
          Charlie
        </SelectItem>
        <SelectItem value="delta">Delta</SelectItem>
        <SelectItem value="dingo">Dingo</SelectItem>
      </SelectContent>
    </Select>
  )
}

const trigger = () => screen.getByRole('combobox', { name: 'Game' })
const option = (name: string | RegExp) => screen.getByRole('option', { name })

async function openWithClick() {
  await userEvent.click(trigger())
  await frame()
}

describe('Select: closed state', () => {
  it('shows the placeholder when nothing is selected', () => {
    render(<Fixture />)
    expect(trigger()).toHaveTextContent('Pick a game')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(trigger()).toHaveAttribute('aria-haspopup', 'listbox')
    expect(trigger()).not.toHaveAttribute('aria-controls')
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('shows the selected item content, including rich nodes', () => {
    render(<Fixture defaultValue="alpha" />)
    expect(trigger()).toHaveTextContent('Alpha (1998)')
    expect(trigger().querySelector('em')).toHaveTextContent('(1998)')
  })

  it('renders a hidden input for native forms', async () => {
    const { container } = render(
      <form>
        <Fixture name="game" defaultValue="bravo" />
      </form>,
    )
    const form = container.querySelector('form')!
    expect(new FormData(form).get('game')).toBe('bravo')
    await openWithClick()
    await userEvent.click(option('Delta'))
    expect(new FormData(form).get('game')).toBe('delta')
  })

  it('submits an empty string while nothing is selected', () => {
    const { container } = render(
      <form>
        <Fixture name="game" />
      </form>,
    )
    expect(new FormData(container.querySelector('form')!).get('game')).toBe('')
  })

  it('cannot be opened when disabled', async () => {
    const onOpenChange = vi.fn()
    render(<Fixture disabled onOpenChange={onOpenChange} />)
    expect(trigger()).toBeDisabled()
    await userEvent.click(trigger())
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('throws when a part is used outside <Select>', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<SelectValue />)).toThrow(/inside <Select>/)
    spy.mockRestore()
  })
})

describe('Select: opening', () => {
  it('opens on click and wires aria-expanded / aria-controls', async () => {
    const onOpenChange = vi.fn()
    render(<Fixture onOpenChange={onOpenChange} />)
    await openWithClick()
    const listbox = screen.getByRole('listbox')
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(trigger()).toHaveAttribute('aria-controls', listbox.id)
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.getAllByRole('option')).toHaveLength(5)
  })

  it('closes again when the trigger is clicked while open', async () => {
    render(<Fixture />)
    await openWithClick()
    await userEvent.click(trigger())
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
  })

  it.each(['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}'])('opens with the %s key', async (key) => {
    render(<Fixture />)
    trigger().focus()
    await userEvent.keyboard(key)
    await frame()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('focuses the first enabled option when nothing is selected', async () => {
    render(<Fixture />)
    await openWithClick()
    expect(option(/Alpha/)).toHaveFocus()
  })

  it('focuses the selected option and marks it aria-selected', async () => {
    render(<Fixture defaultValue="delta" />)
    await openWithClick()
    expect(option('Delta')).toHaveFocus()
    expect(option('Delta')).toHaveAttribute('aria-selected', 'true')
    expect(option('Bravo')).toHaveAttribute('aria-selected', 'false')
  })

  it('supports defaultOpen', async () => {
    render(<Fixture defaultOpen />)
    await frame()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('can be controlled through open / onOpenChange', async () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(<Fixture open={false} onOpenChange={onOpenChange} />)
    await userEvent.click(trigger())
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.queryByRole('listbox')).toBeNull()
    rerender(<Fixture open onOpenChange={onOpenChange} />)
    await frame()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })
})

describe('Select: keyboard navigation', () => {
  it('moves with the arrow keys, skips disabled options and wraps', async () => {
    render(<Fixture />)
    await openWithClick()
    await userEvent.keyboard('{ArrowDown}')
    expect(option('Bravo')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(option('Delta')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(option(/Alpha/)).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(option('Dingo')).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    expect(option('Bravo')).toHaveFocus()
  })

  it('jumps with Home and End', async () => {
    render(<Fixture defaultValue="bravo" />)
    await openWithClick()
    await userEvent.keyboard('{End}')
    expect(option('Dingo')).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(option(/Alpha/)).toHaveFocus()
  })

  it('supports typeahead, cycling through matches', async () => {
    render(<Fixture />)
    await openWithClick()
    await userEvent.keyboard('d')
    expect(option('Delta')).toHaveFocus()
    await userEvent.keyboard('d')
    expect(option('Dingo')).toHaveFocus()
    await userEvent.keyboard('d')
    expect(option('Delta')).toHaveFocus()
    await userEvent.keyboard('b')
    expect(option('Bravo')).toHaveFocus()
    // Disabled options are never reachable.
    await userEvent.keyboard('c')
    expect(option('Bravo')).toHaveFocus()
  })

  it('selects with Enter, closes and returns focus to the trigger', async () => {
    const onValueChange = vi.fn()
    render(<Fixture onValueChange={onValueChange} />)
    await openWithClick()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('bravo')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(trigger()).toHaveFocus()
    expect(trigger()).toHaveTextContent('Bravo')
  })

  it('selects with Space without immediately reopening', async () => {
    const onValueChange = vi.fn()
    render(<Fixture onValueChange={onValueChange} />)
    trigger().focus()
    await userEvent.keyboard(' ')
    await frame()
    await userEvent.keyboard('{End} ')
    await frame()
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('dingo')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(trigger()).toHaveFocus()
  })

  it('closes with Escape without changing the value', async () => {
    const onValueChange = vi.fn()
    render(<Fixture defaultValue="bravo" onValueChange={onValueChange} />)
    await openWithClick()
    await userEvent.keyboard('{ArrowDown}{Escape}')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger()).toHaveTextContent('Bravo')
    expect(trigger()).toHaveFocus()
  })

  it('does not let Escape bubble to outer handlers', async () => {
    const outer = vi.fn()
    render(
      <div onKeyDown={outer}>
        <Fixture />
      </div>,
    )
    await openWithClick()
    outer.mockClear()
    await userEvent.keyboard('{Escape}')
    // React portals bubble through the React tree: the handler must not see Escape.
    expect(outer.mock.calls.filter(([e]) => e.key === 'Escape')).toHaveLength(0)
  })

  it('closes with Tab and keeps focus on the trigger', async () => {
    render(<Fixture />)
    await openWithClick()
    await userEvent.keyboard('{Tab}')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(trigger()).toHaveFocus()
  })

  it('runs a custom onKeyDown first and lets it cancel the default', async () => {
    render(
      <Select>
        <SelectTrigger aria-label="Game">
          <SelectValue />
        </SelectTrigger>
        <SelectContent onKeyDown={(e) => e.key === 'Escape' && e.preventDefault()}>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>,
    )
    await openWithClick()
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })
})

describe('Select: pointer', () => {
  it('selects on click', async () => {
    const onValueChange = vi.fn()
    render(<Fixture onValueChange={onValueChange} />)
    await openWithClick()
    await userEvent.click(option('Dingo'))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('dingo')
    expect(trigger()).toHaveTextContent('Dingo')
    expect(trigger()).toHaveFocus()
  })

  it('ignores clicks on a disabled option', async () => {
    const onValueChange = vi.fn()
    render(<Fixture onValueChange={onValueChange} />)
    await openWithClick()
    expect(option('Charlie')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(option('Charlie'))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('moves focus to the hovered option', async () => {
    render(<Fixture />)
    await openWithClick()
    fireEvent.pointerMove(option('Delta'))
    expect(option('Delta')).toHaveFocus()
    fireEvent.pointerMove(option('Charlie'))
    expect(option('Delta')).toHaveFocus()
  })

  it('closes on an outside press but not on a press inside', async () => {
    render(
      <>
        <Fixture />
        <button>Elsewhere</button>
      </>,
    )
    await openWithClick()
    fireEvent.pointerDown(screen.getByRole('listbox'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('does not fire onValueChange when the current value is picked again', async () => {
    const onValueChange = vi.fn()
    render(<Fixture defaultValue="bravo" onValueChange={onValueChange} />)
    await openWithClick()
    await userEvent.click(option('Bravo'))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.queryByRole('listbox')).toBeNull()
  })
})

describe('Select: controlled value and structure', () => {
  it('is fully controlled', async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Fixture value="alpha" onValueChange={onValueChange} />)
    await openWithClick()
    await userEvent.click(option('Delta'))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('delta')
    expect(trigger()).toHaveTextContent('Alpha (1998)')
    rerender(<Fixture value="delta" onValueChange={onValueChange} />)
    expect(trigger()).toHaveTextContent('Delta')
  })

  it('works with React state', async () => {
    function Demo() {
      const [v, setV] = React.useState('bravo')
      return <Fixture value={v} onValueChange={setV} />
    }
    render(<Demo />)
    await openWithClick()
    await userEvent.keyboard('{Home}{Enter}')
    expect(trigger()).toHaveTextContent('Alpha (1998)')
  })

  it('renders groups, labels and decorative separators', async () => {
    render(
      <Select>
        <SelectTrigger aria-label="Gear">
          <SelectValue placeholder="Gear" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup aria-label="Items">
            <SelectLabel>Items</SelectLabel>
            <SelectItem value="ration">Ration</SelectItem>
          </SelectGroup>
          <SelectSeparator data-testid="sep" />
          <SelectGroup aria-label="Weapons">
            <SelectLabel>Weapons</SelectLabel>
            <SelectItem value="sidearm">Sidearm</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    )
    // Labels are registered while closed, but nothing is rendered.
    expect(screen.queryByText('Items')).toBeNull()
    await userEvent.click(screen.getByRole('combobox', { name: 'Gear' }))
    await frame()
    expect(screen.getByRole('group', { name: 'Items' })).toContainElement(option('Ration'))
    expect(screen.getByRole('group', { name: 'Weapons' })).toContainElement(option('Sidearm'))
    // A separator role is not allowed inside a listbox.
    expect(screen.queryByRole('separator')).toBeNull()
    expect(screen.getByTestId('sep')).toHaveAttribute('aria-hidden', 'true')
    await userEvent.click(option('Sidearm'))
    expect(screen.getByRole('combobox', { name: 'Gear' })).toHaveTextContent('Sidearm')
  })

  it('forwards refs to the trigger and the content', async () => {
    const triggerRef = React.createRef<HTMLButtonElement>()
    const contentRef = React.createRef<HTMLDivElement>()
    const itemRef = React.createRef<HTMLDivElement>()
    render(
      <Select defaultOpen>
        <SelectTrigger ref={triggerRef} aria-label="Game">
          <SelectValue />
        </SelectTrigger>
        <SelectContent ref={contentRef}>
          <SelectItem ref={itemRef} value="a">
            A
          </SelectItem>
        </SelectContent>
      </Select>,
    )
    await frame()
    expect(triggerRef.current).toBe(screen.getByRole('combobox'))
    expect(contentRef.current).toBe(screen.getByRole('listbox'))
    expect(itemRef.current).toBe(screen.getByRole('option', { name: 'A' }))
  })

  it('carries the active theme into the portal', async () => {
    render(
      <div data-mgs-theme="mgs3">
        <Fixture />
      </div>,
    )
    await openWithClick()
    expect(screen.getByRole('listbox').closest('[data-mgs-theme]')).toHaveAttribute('data-mgs-theme', 'mgs3')
  })
})

import * as React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '../index'

function Fixture({
  onSelect,
  filter,
}: {
  onSelect?: (v: string) => void
  filter?: React.ComponentProps<typeof Command>['filter']
}) {
  return (
    <Command label="Actions" filter={filter}>
      <CommandInput placeholder="Type a command" />
      <CommandList>
        <CommandEmpty>Nothing found.</CommandEmpty>
        <CommandGroup heading="Radio">
          <CommandItem onSelect={onSelect}>Call support</CommandItem>
          <CommandItem onSelect={onSelect} keywords={['frequency']}>
            Tune codec
          </CommandItem>
        </CommandGroup>
        <CommandSeparator data-testid="sep" />
        <CommandGroup heading="Gear">
          <CommandItem onSelect={onSelect} disabled>
            Drop weapon
          </CommandItem>
          <CommandItem onSelect={onSelect} value="equip goggles">
            <span>Goggles</span>
            <CommandShortcut>G</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

const input = () => screen.getByRole('combobox')
const option = (name: string | RegExp) => screen.getByRole('option', { name })
const names = () => screen.getAllByRole('option').map((o) => o.textContent)
const active = () => document.getElementById(input().getAttribute('aria-activedescendant') ?? '')

describe('Command', () => {
  it('renders an always-open combobox controlling a listbox', () => {
    render(<Fixture />)
    expect(input()).toHaveAttribute('aria-expanded', 'true')
    expect(input()).toHaveAttribute('aria-controls', screen.getByRole('listbox').id)
    expect(names()).toEqual(['Call support', 'Tune codec', 'Drop weapon', 'GogglesG'])
    expect(screen.queryByText('Nothing found.')).toBeNull()
  })

  it('labels its groups by their heading', () => {
    render(<Fixture />)
    expect(screen.getByRole('group', { name: 'Radio' })).toContainElement(option('Call support'))
    expect(screen.getByRole('group', { name: 'Gear' })).toContainElement(option(/Goggles/))
  })

  it('highlights the first enabled option initially', () => {
    render(<Fixture />)
    expect(active()).toBe(option('Call support'))
    expect(option('Call support')).toHaveAttribute('aria-selected', 'true')
    expect(option('Tune codec')).toHaveAttribute('aria-selected', 'false')
  })

  it('filters on text, keywords and explicit values', async () => {
    render(<Fixture />)
    await userEvent.type(input(), 'codec')
    expect(names()).toEqual(['Tune codec'])
    await userEvent.clear(input())
    await userEvent.type(input(), 'FREQ')
    expect(names()).toEqual(['Tune codec'])
    await userEvent.clear(input())
    await userEvent.type(input(), 'equip')
    expect(names()).toEqual(['GogglesG'])
  })

  it('hides empty groups and separators while searching', async () => {
    render(<Fixture />)
    expect(screen.getByTestId('sep')).toBeInTheDocument()
    await userEvent.type(input(), 'call')
    expect(screen.queryByTestId('sep')).toBeNull()
    expect(screen.queryByRole('group', { name: 'Gear' })).toBeNull()
    expect(screen.getByRole('group', { name: 'Radio' })).toBeVisible()
  })

  it('shows the empty state when nothing matches and recovers', async () => {
    render(<Fixture />)
    await userEvent.type(input(), 'zzz')
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText('Nothing found.')).toBeInTheDocument()
    expect(input()).not.toHaveAttribute('aria-activedescendant')
    await userEvent.clear(input())
    expect(screen.queryByText('Nothing found.')).toBeNull()
    expect(names()).toHaveLength(4)
  })

  it('moves the active option with arrows, skipping disabled items and wrapping', async () => {
    render(<Fixture />)
    input().focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe(option('Tune codec'))
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe(option(/Goggles/))
    await userEvent.keyboard('{ArrowDown}')
    expect(active()).toBe(option('Call support'))
    await userEvent.keyboard('{ArrowUp}')
    expect(active()).toBe(option(/Goggles/))
    expect(input()).toHaveFocus()
  })

  it('jumps with Ctrl+Home / Ctrl+End', async () => {
    render(<Fixture />)
    input().focus()
    await userEvent.keyboard('{Control>}{End}{/Control}')
    expect(active()).toBe(option(/Goggles/))
    await userEvent.keyboard('{Control>}{Home}{/Control}')
    expect(active()).toBe(option('Call support'))
  })

  it('re-highlights the first match after each search', async () => {
    render(<Fixture />)
    input().focus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await userEvent.type(input(), 't')
    expect(active()).toBe(option('Call support'))
  })

  it('runs the active item with Enter, passing its filter text', async () => {
    const onSelect = vi.fn()
    render(<Fixture onSelect={onSelect} />)
    input().focus()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('Tune codec')
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenLastCalledWith('equip goggles')
  })

  it('runs items on click but not disabled ones', async () => {
    const onSelect = vi.fn()
    render(<Fixture onSelect={onSelect} />)
    expect(option('Drop weapon')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(option('Drop weapon'))
    expect(onSelect).not.toHaveBeenCalled()
    await userEvent.click(option('Call support'))
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('Call support')
  })

  it('highlights the hovered item', () => {
    render(<Fixture />)
    fireEvent.pointerMove(option(/Goggles/))
    expect(active()).toBe(option(/Goggles/))
    fireEvent.pointerMove(option('Drop weapon'))
    expect(active()).toBe(option(/Goggles/))
  })

  it('accepts a custom filter', async () => {
    render(<Fixture filter={(value, search) => value.startsWith(search)} />)
    await userEvent.type(input(), 'T')
    expect(names()).toEqual(['Tune codec'])
  })

  it('lets a custom onKeyDown cancel the default handling', async () => {
    const onSelect = vi.fn()
    render(
      <Command onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}>
        <CommandInput />
        <CommandList>
          <CommandItem onSelect={onSelect}>Run</CommandItem>
        </CommandList>
      </Command>,
    )
    screen.getByRole('combobox').focus()
    await userEvent.keyboard('{Enter}')
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('forwards refs and the input onChange', async () => {
    const rootRef = React.createRef<HTMLDivElement>()
    const inputRef = React.createRef<HTMLInputElement>()
    const listRef = React.createRef<HTMLDivElement>()
    const itemRef = React.createRef<HTMLDivElement>()
    const onChange = vi.fn()
    render(
      <Command ref={rootRef} data-testid="root">
        <CommandInput ref={inputRef} onChange={onChange} />
        <CommandList ref={listRef}>
          <CommandItem ref={itemRef}>One</CommandItem>
        </CommandList>
      </Command>,
    )
    expect(rootRef.current).toBe(screen.getByTestId('root'))
    expect(inputRef.current).toBe(screen.getByRole('combobox'))
    expect(listRef.current).toBe(screen.getByRole('listbox'))
    expect(itemRef.current).toBe(screen.getByRole('option', { name: 'One' }))
    await userEvent.type(inputRef.current!, 'o')
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('throws when a part is used outside <Command>', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<CommandItem>Orphan</CommandItem>)).toThrow(/inside <Command>/)
    spy.mockRestore()
  })
})

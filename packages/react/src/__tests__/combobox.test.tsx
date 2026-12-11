import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Combobox, type ComboboxOption } from '../index'

const OPTIONS: ComboboxOption[] = [
  { value: 'ration', label: 'Ration', hint: 'x3' },
  { value: 'bandage', label: 'Bandage' },
  { value: 'keycard', label: 'Keycard', disabled: true },
  { value: 'binoculars', label: 'Binoculars' },
]

function Fixture(props: Partial<React.ComponentProps<typeof Combobox>>) {
  return <Combobox options={OPTIONS} aria-label="Item" {...props} />
}
const input = () => screen.getByRole('combobox', { name: 'Item' })
const option = (name: string | RegExp) => screen.getByRole('option', { name })
const activeOption = () => document.getElementById(input().getAttribute('aria-activedescendant') ?? '')

describe('Combobox', () => {
  it('is a closed combobox with a placeholder', () => {
    render(<Fixture placeholder="Find an item" />)
    expect(input()).toHaveAttribute('aria-expanded', 'false')
    expect(input()).toHaveAttribute('aria-autocomplete', 'list')
    expect(input()).toHaveAttribute('placeholder', 'Find an item')
    expect(input()).toHaveValue('')
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(input()).not.toHaveAttribute('aria-activedescendant')
  })

  it('points aria-controls at the listbox, open or closed', async () => {
    render(<Fixture />)
    expect(document.getElementById(input().getAttribute('aria-controls')!)).toHaveAttribute('role', 'listbox')
    await userEvent.click(input())
    expect(screen.getByRole('listbox').id).toBe(input().getAttribute('aria-controls'))
  })

  it('shows the selected label while closed', () => {
    render(<Fixture defaultValue="bandage" />)
    expect(input()).toHaveValue('Bandage')
  })

  it('opens on click with every option and highlights the first', async () => {
    render(<Fixture />)
    await userEvent.click(input())
    expect(input()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('option')).toHaveLength(4)
    expect(activeOption()).toBe(option(/Ration/))
    expect(option(/Ration/)).toHaveTextContent('x3')
  })

  it('highlights the selected option when opening', async () => {
    render(<Fixture defaultValue="binoculars" />)
    await userEvent.click(input())
    expect(activeOption()).toBe(option('Binoculars'))
    expect(option('Binoculars')).toHaveAttribute('aria-selected', 'true')
    // The query starts empty; the current label becomes the placeholder.
    expect(input()).toHaveValue('')
    expect(input()).toHaveAttribute('placeholder', 'Binoculars')
  })

  it.each(['{ArrowDown}', '{ArrowUp}'])('opens with %s', async (key) => {
    render(<Fixture />)
    input().focus()
    await userEvent.keyboard(key)
    expect(screen.getByRole('listbox')).toBeVisible()
    expect(activeOption()).toBe(option(/Ration/))
  })

  it('opens when typing into the focused, closed input', async () => {
    render(<Fixture defaultValue="ration" />)
    act(() => input().focus())
    expect(input()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.keyboard('bin')
    expect(input()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Binoculars'])
    expect(activeOption()).toBe(option('Binoculars'))
  })

  it('starts a fresh query when typing again after Escape', async () => {
    render(<Fixture defaultValue="ration" />)
    await userEvent.click(input())
    await userEvent.keyboard('{Escape}')
    expect(input()).toHaveValue('Ration')
    await userEvent.keyboard('ban')
    expect(input()).toHaveValue('ban')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Bandage'])
  })

  it('does not open on modifier shortcuts', async () => {
    render(<Fixture defaultValue="ration" />)
    act(() => input().focus())
    await userEvent.keyboard('{Control>}a{/Control}')
    expect(input()).toHaveAttribute('aria-expanded', 'false')
  })

  it('filters as you type, case-insensitively', async () => {
    render(<Fixture />)
    await userEvent.type(input(), 'BAN')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Bandage'])
    await userEvent.clear(input())
    await userEvent.type(input(), 'n')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Rationx3', 'Bandage', 'Binoculars'])
  })

  it('shows the empty text when nothing matches', async () => {
    render(<Fixture emptyText="Nothing in the pack" />)
    await userEvent.type(input(), 'zzz')
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText('Nothing in the pack')).toBeInTheDocument()
    expect(input()).not.toHaveAttribute('aria-activedescendant')
    // Enter with no match is a no-op.
    await userEvent.keyboard('{Enter}')
    expect(screen.getByText('Nothing in the pack')).toBeInTheDocument()
  })

  it('accepts a custom filter', async () => {
    render(<Fixture filter={(o, q) => o.value.startsWith(q)} />)
    await userEvent.type(input(), 'b')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Bandage', 'Binoculars'])
  })

  it('moves the active option with arrows, skipping disabled ones and wrapping', async () => {
    render(<Fixture />)
    await userEvent.click(input())
    await userEvent.keyboard('{ArrowDown}')
    expect(activeOption()).toBe(option('Bandage'))
    await userEvent.keyboard('{ArrowDown}')
    expect(activeOption()).toBe(option('Binoculars'))
    await userEvent.keyboard('{ArrowDown}')
    expect(activeOption()).toBe(option(/Ration/))
    await userEvent.keyboard('{ArrowUp}')
    expect(activeOption()).toBe(option('Binoculars'))
    await userEvent.keyboard('{ArrowUp}')
    expect(activeOption()).toBe(option('Bandage'))
    // DOM focus never leaves the input.
    expect(input()).toHaveFocus()
  })

  it('picks the active option with Enter and closes', async () => {
    const onValueChange = vi.fn()
    render(<Fixture onValueChange={onValueChange} />)
    await userEvent.type(input(), 'bin{Enter}')
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('binoculars')
    expect(input()).toHaveAttribute('aria-expanded', 'false')
    expect(input()).toHaveValue('Binoculars')
    expect(screen.queryAllByRole('option')).toHaveLength(0)
  })

  it('picks on click and ignores disabled options', async () => {
    const onValueChange = vi.fn()
    render(<Fixture onValueChange={onValueChange} />)
    await userEvent.click(input())
    expect(option('Keycard')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(option('Keycard'))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toBeVisible()
    await userEvent.click(option('Bandage'))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('bandage')
    expect(input()).toHaveValue('Bandage')
  })

  it('highlights the hovered option', async () => {
    render(<Fixture />)
    await userEvent.click(input())
    fireEvent.pointerMove(option('Binoculars'))
    expect(activeOption()).toBe(option('Binoculars'))
    fireEvent.pointerMove(option('Keycard'))
    expect(activeOption()).toBe(option('Binoculars'))
  })

  it('closes with Escape, discarding the query and keeping the value', async () => {
    const onValueChange = vi.fn()
    render(<Fixture defaultValue="ration" onValueChange={onValueChange} />)
    await userEvent.type(input(), 'ban')
    await userEvent.keyboard('{Escape}')
    expect(input()).toHaveAttribute('aria-expanded', 'false')
    expect(input()).toHaveValue('Ration')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('closes when tabbing away', async () => {
    render(
      <>
        <Fixture />
        <button>Next</button>
      </>,
    )
    await userEvent.click(input())
    await userEvent.tab()
    expect(input()).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes on an outside press', async () => {
    render(
      <>
        <Fixture />
        <button>Elsewhere</button>
      </>,
    )
    await userEvent.type(input(), 'ra')
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(input()).toHaveAttribute('aria-expanded', 'false')
    expect(input()).toHaveValue('')
  })

  it('toggles with the chevron button, which stays out of the tab order', async () => {
    render(<Fixture />)
    const toggle = screen.getByRole('button', { name: 'Open list' })
    expect(toggle).toHaveAttribute('tabindex', '-1')
    await userEvent.click(toggle)
    expect(input()).toHaveAttribute('aria-expanded', 'true')
    expect(input()).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'Close list' }))
    expect(input()).toHaveAttribute('aria-expanded', 'false')
  })

  it('is fully controlled', async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Fixture value="ration" onValueChange={onValueChange} />)
    await userEvent.click(input())
    await userEvent.click(option('Bandage'))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('bandage')
    expect(input()).toHaveValue('Ration')
    rerender(<Fixture value={null} onValueChange={onValueChange} />)
    expect(input()).toHaveValue('')
  })

  it('cannot be opened when disabled', async () => {
    render(<Fixture disabled />)
    expect(input()).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Open list' })).toBeDisabled()
    await userEvent.click(input())
    expect(input()).toHaveAttribute('aria-expanded', 'false')
  })

  it('supports id + external label', () => {
    render(
      <>
        <label htmlFor="item">Equipment</label>
        <Combobox id="item" options={OPTIONS} />
      </>,
    )
    expect(screen.getByRole('combobox', { name: 'Equipment' })).toHaveAttribute('id', 'item')
  })
})

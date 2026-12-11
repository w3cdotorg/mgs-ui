import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '../index'

const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())))

function Fixture({
  onOpenChange,
  onInspect,
  disabled,
}: {
  onOpenChange?: (open: boolean) => void
  onInspect?: () => void
  disabled?: boolean
}) {
  return (
    <ContextMenu onOpenChange={onOpenChange}>
      <ContextMenuTrigger disabled={disabled} aria-label="Crate">
        Right-click the crate
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Crate actions">
        <ContextMenuLabel>Crate</ContextMenuLabel>
        <ContextMenuItem onSelect={onInspect}>Inspect</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem checked>Marked</ContextMenuCheckboxItem>
        <ContextMenuItem>Hide inside</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

const area = () => screen.getByLabelText('Crate')

describe('ContextMenu', () => {
  it('is closed until requested and its trigger is focusable', () => {
    render(<Fixture />)
    expect(screen.queryByRole('menu')).toBeNull()
    expect(area()).toHaveAttribute('tabindex', '0')
  })

  it('opens on right-click, suppressing the native menu, and focuses the first item', async () => {
    const onOpenChange = vi.fn()
    render(<Fixture onOpenChange={onOpenChange} />)
    const notCancelled = fireEvent.contextMenu(area(), { clientX: 40, clientY: 60 })
    await frame()
    expect(notCancelled).toBe(false)
    expect(screen.getByRole('menu', { name: 'Crate actions' })).toBeInTheDocument()
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.getByRole('menuitem', { name: 'Inspect' })).toHaveFocus()
  })

  it.each([
    ['Shift+F10', '{Shift>}{F10}{/Shift}'],
    ['the ContextMenu key', '{ContextMenu}'],
  ])('opens with %s', async (_label, keys) => {
    render(<Fixture />)
    area().focus()
    await userEvent.keyboard(keys)
    await frame()
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('does not open for other keys', async () => {
    render(<Fixture />)
    area().focus()
    await userEvent.keyboard('{F10}{Enter}')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('navigates with arrows across item kinds', async () => {
    render(<Fixture />)
    fireEvent.contextMenu(area())
    await frame()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitemcheckbox', { name: 'Marked' })).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('menuitem', { name: 'Hide inside' })).toHaveFocus()
  })

  it('runs an item, closes and returns focus to the trigger area', async () => {
    const onInspect = vi.fn()
    const onOpenChange = vi.fn()
    render(<Fixture onInspect={onInspect} onOpenChange={onOpenChange} />)
    fireEvent.contextMenu(area())
    await frame()
    await userEvent.keyboard('{Enter}')
    expect(onInspect).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).toBeNull()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(area()).toHaveFocus()
  })

  it('closes with Escape and on an outside press', async () => {
    render(
      <>
        <Fixture />
        <button>Elsewhere</button>
      </>,
    )
    fireEvent.contextMenu(area())
    await frame()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(area()).toHaveFocus()

    fireEvent.contextMenu(area())
    await frame()
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('reopens at the new position on a second right-click', async () => {
    render(<Fixture />)
    fireEvent.contextMenu(area(), { clientX: 10, clientY: 10 })
    await frame()
    fireEvent.contextMenu(area(), { clientX: 90, clientY: 90 })
    await frame()
    expect(screen.getAllByRole('menu')).toHaveLength(1)
  })

  it('stays closed when disabled and leaves the native menu alone', async () => {
    render(<Fixture disabled />)
    const notCancelled = fireEvent.contextMenu(area())
    expect(notCancelled).toBe(true)
    area().focus()
    await userEvent.keyboard('{ContextMenu}')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('respects a user onContextMenu that prevents default', () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger aria-label="Zone" onContextMenu={(e) => e.preventDefault()} />
        <ContextMenuContent>
          <ContextMenuItem>One</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    fireEvent.contextMenu(screen.getByLabelText('Zone'))
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('forwards the trigger ref and throws outside the root', () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <ContextMenu>
        <ContextMenuTrigger ref={ref} aria-label="Zone" />
      </ContextMenu>,
    )
    expect(ref.current).toBe(screen.getByLabelText('Zone'))
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<ContextMenuTrigger />)).toThrow(/inside <ContextMenu>/)
    spy.mockRestore()
  })
})

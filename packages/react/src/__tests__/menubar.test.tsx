import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from '../index'

const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())))

function Fixture({ onSave, ...props }: Partial<React.ComponentProps<typeof Menubar>> & { onSave?: () => void }) {
  return (
    <Menubar aria-label="Main" {...props}>
      <MenubarMenu value="file">
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent aria-label="File">
          <MenubarItem onSelect={onSave}>Save</MenubarItem>
          <MenubarItem>Load</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu value="view">
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent aria-label="View">
          <MenubarCheckboxItem checked>Radar</MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarItem>Zoom</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu value="help">
        <MenubarTrigger>Help</MenubarTrigger>
        <MenubarContent aria-label="Help">
          <MenubarItem>Manual</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}

const bar = () => screen.getByRole('menubar', { name: 'Main' })
const top = (name: string) => screen.getByRole('menuitem', { name })

describe('Menubar', () => {
  it('exposes a horizontal menubar with collapsed menus', () => {
    render(<Fixture />)
    expect(bar()).toHaveAttribute('aria-orientation', 'horizontal')
    for (const name of ['File', 'View', 'Help']) {
      expect(top(name)).toHaveAttribute('aria-haspopup', 'menu')
      expect(top(name)).toHaveAttribute('aria-expanded', 'false')
    }
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('has a single tab stop that follows focus', async () => {
    render(<Fixture />)
    expect([top('File'), top('View'), top('Help')].map((t) => t.tabIndex)).toEqual([0, -1, -1])
    act(() => top('File').focus())
    await userEvent.keyboard('{ArrowRight}')
    expect(top('View')).toHaveFocus()
    expect([top('File'), top('View'), top('Help')].map((t) => t.tabIndex)).toEqual([-1, 0, -1])
  })

  it('moves between triggers with ←/→, wrapping, without opening', async () => {
    render(<Fixture />)
    act(() => top('File').focus())
    await userEvent.keyboard('{ArrowLeft}')
    expect(top('Help')).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(top('File')).toHaveFocus()
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it.each(['{ArrowDown}', '{Enter}', ' '])('opens the focused menu with %s and focuses its first item', async (key) => {
    const onValueChange = vi.fn()
    render(<Fixture onValueChange={onValueChange} />)
    act(() => top('File').focus())
    await userEvent.keyboard(key)
    await frame()
    expect(screen.getByRole('menu', { name: 'File' })).toBeInTheDocument()
    expect(top('File')).toHaveAttribute('aria-expanded', 'true')
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('file')
    expect(top('Save')).toHaveFocus()
  })

  it('toggles a menu on click', async () => {
    render(<Fixture />)
    await userEvent.click(top('View'))
    await frame()
    expect(screen.getByRole('menu', { name: 'View' })).toBeInTheDocument()
    await userEvent.click(top('View'))
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('switches menus with ←/→ while one is open', async () => {
    const onValueChange = vi.fn()
    render(<Fixture onValueChange={onValueChange} />)
    await userEvent.click(top('File'))
    await frame()
    await userEvent.keyboard('{ArrowRight}')
    await frame()
    expect(screen.queryByRole('menu', { name: 'File' })).toBeNull()
    expect(screen.getByRole('menu', { name: 'View' })).toBeInTheDocument()
    expect(screen.getByRole('menuitemcheckbox', { name: 'Radar' })).toHaveFocus()
    expect(top('View')).toHaveAttribute('aria-expanded', 'true')
    // Focus enters the newly opened menu on the next frame.
    await userEvent.keyboard('{ArrowLeft}')
    await frame()
    await userEvent.keyboard('{ArrowLeft}')
    await frame()
    expect(screen.getByRole('menu', { name: 'Help' })).toBeInTheDocument()
    expect(onValueChange.mock.calls.map((c) => c[0])).toEqual(['file', 'view', 'file', 'help'])
  })

  it('switches the open menu when another trigger is hovered, but never opens on hover alone', async () => {
    render(<Fixture />)
    fireEvent.pointerEnter(top('View'))
    expect(screen.queryByRole('menu')).toBeNull()
    await userEvent.click(top('File'))
    await frame()
    fireEvent.pointerEnter(top('Help'))
    await frame()
    expect(screen.getByRole('menu', { name: 'Help' })).toBeInTheDocument()
    expect(screen.queryByRole('menu', { name: 'File' })).toBeNull()
  })

  it('navigates items vertically inside an open menu', async () => {
    render(<Fixture />)
    await userEvent.click(top('View'))
    await frame()
    await userEvent.keyboard('{ArrowDown}')
    expect(top('Zoom')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitemcheckbox', { name: 'Radar' })).toHaveFocus()
  })

  it('runs an item, closes and returns focus to its trigger', async () => {
    const onSave = vi.fn()
    render(<Fixture onSave={onSave} />)
    await userEvent.click(top('File'))
    await frame()
    await userEvent.keyboard('{Enter}')
    expect(onSave).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).toBeNull()
    expect(top('File')).toHaveFocus()
  })

  it('closes with Escape, restoring focus to the trigger', async () => {
    const onValueChange = vi.fn()
    render(<Fixture onValueChange={onValueChange} />)
    await userEvent.click(top('View'))
    await frame()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(top('View')).toHaveFocus()
    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })

  it('closes on an outside press but not when pressing inside the bar', async () => {
    render(
      <>
        <Fixture />
        <button>Elsewhere</button>
      </>,
    )
    await userEvent.click(top('File'))
    await frame()
    fireEvent.pointerDown(bar())
    expect(screen.getByRole('menu')).toBeInTheDocument()
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('supports defaultValue and a controlled value', async () => {
    const { unmount } = render(<Fixture defaultValue="help" />)
    await frame()
    expect(screen.getByRole('menu', { name: 'Help' })).toBeInTheDocument()
    unmount()

    const onValueChange = vi.fn()
    const { rerender } = render(<Fixture value={null} onValueChange={onValueChange} />)
    await userEvent.click(top('File'))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('file')
    expect(screen.queryByRole('menu')).toBeNull()
    rerender(<Fixture value="view" onValueChange={onValueChange} />)
    await frame()
    expect(screen.getByRole('menu', { name: 'View' })).toBeInTheDocument()
  })

  it('generates menu values when none are given', async () => {
    render(
      <Menubar aria-label="Auto">
        <MenubarMenu>
          <MenubarTrigger>One</MenubarTrigger>
          <MenubarContent aria-label="One">
            <MenubarItem>A</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Two</MenubarTrigger>
          <MenubarContent aria-label="Two">
            <MenubarItem>B</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    )
    await userEvent.click(top('One'))
    await frame()
    await userEvent.keyboard('{ArrowRight}')
    await frame()
    expect(screen.getByRole('menu', { name: 'Two' })).toBeInTheDocument()
  })

  it('forwards refs and user handlers on the trigger', async () => {
    const barRef = React.createRef<HTMLDivElement>()
    const triggerRef = React.createRef<HTMLButtonElement>()
    const onClick = vi.fn()
    const onFocus = vi.fn()
    const onKeyDown = vi.fn()
    render(
      <Menubar ref={barRef} aria-label="Refs">
        <MenubarMenu>
          <MenubarTrigger ref={triggerRef} onClick={onClick} onFocus={onFocus} onKeyDown={onKeyDown}>
            One
          </MenubarTrigger>
        </MenubarMenu>
      </Menubar>,
    )
    expect(barRef.current).toBe(screen.getByRole('menubar'))
    expect(triggerRef.current).toBe(top('One'))
    await userEvent.click(triggerRef.current!)
    await userEvent.keyboard('x')
    expect(onClick).toHaveBeenCalledOnce()
    expect(onFocus).toHaveBeenCalled()
    expect(onKeyDown).toHaveBeenCalled()
  })

  it('throws when parts are used outside their parents', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<MenubarTrigger>x</MenubarTrigger>)).toThrow(/inside <Menubar>/)
    expect(() =>
      render(
        <Menubar>
          <MenubarTrigger>x</MenubarTrigger>
        </Menubar>,
      ),
    ).toThrow(/inside <MenubarMenu>/)
    spy.mockRestore()
  })
})

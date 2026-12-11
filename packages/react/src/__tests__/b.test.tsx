import * as React from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
  Combobox,
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Toaster,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast,
} from '../index'

// Floating/focus code waits one animation frame.
const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())))

function SelectFixture({ onChange }: { onChange?: (v: string) => void }) {
  return (
    <Select defaultValue="b" onValueChange={onChange}>
      <SelectTrigger aria-label="Game">
        <SelectValue placeholder="Pick" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">
          Alpha <em>(1998)</em>
        </SelectItem>
        <SelectItem value="b">Bravo</SelectItem>
        <SelectItem value="c" disabled>
          Charlie
        </SelectItem>
        <SelectItem value="d">Delta</SelectItem>
      </SelectContent>
    </Select>
  )
}

describe('Select', () => {
  it('shows the selected item label while closed', () => {
    render(<SelectFixture />)
    expect(screen.getByRole('combobox', { name: 'Game' })).toHaveTextContent('Bravo')
  })

  it('opens with the keyboard, skips disabled items and selects with Enter', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<SelectFixture onChange={onChange} />)
    const trigger = screen.getByRole('combobox', { name: 'Game' })
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    await frame()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Bravo' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: 'Delta' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledWith('d')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger).toHaveTextContent('Delta')
    expect(trigger).toHaveFocus()
  })

  it('renders rich item content in the value and closes on Escape', async () => {
    const user = userEvent.setup()
    render(<SelectFixture />)
    await user.click(screen.getByRole('combobox', { name: 'Game' }))
    await frame()
    await user.click(screen.getByRole('option', { name: /Alpha/ }))
    expect(screen.getByRole('combobox', { name: 'Game' }).querySelector('em')).toHaveTextContent('(1998)')
    await user.click(screen.getByRole('combobox', { name: 'Game' }))
    await frame()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})

describe('Combobox', () => {
  it('filters and picks with the keyboard', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Combobox
        aria-label="Weapon"
        onValueChange={onChange}
        options={[
          { value: 'p', label: 'Pistol' },
          { value: 'r', label: 'Rifle' },
          { value: 's', label: 'Sniper rifle' },
        ]}
      />,
    )
    const input = screen.getByRole('combobox', { name: 'Weapon' })
    await user.type(input, 'rif')
    expect(screen.getAllByRole('option')).toHaveLength(2)
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledWith('s')
    expect(input).toHaveValue('Sniper rifle')
  })
})

describe('Command', () => {
  it('filters items, shows empty state and runs the active item on Enter', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <Command>
        <CommandInput aria-label="Search" />
        <CommandList>
          <CommandEmpty>Nothing</CommandEmpty>
          <CommandItem onSelect={onSelect}>Save game</CommandItem>
          <CommandItem onSelect={onSelect}>Load game</CommandItem>
        </CommandList>
      </Command>,
    )
    const input = screen.getByRole('combobox', { name: 'Search' })
    await user.type(input, 'load')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('Load game')
    await user.clear(input)
    await user.type(input, 'zzz')
    expect(screen.getByText('Nothing')).toBeInTheDocument()
  })
})

describe('DropdownMenu', () => {
  it('opens, moves focus with arrows, selects and restores focus', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    function Fixture() {
      const [on, setOn] = React.useState(false)
      return (
        <DropdownMenu>
          <DropdownMenuTrigger>Options</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={onSave}>Save</DropdownMenuItem>
            <DropdownMenuItem disabled>Load</DropdownMenuItem>
            <DropdownMenuCheckboxItem checked={on} onCheckedChange={setOn}>
              Radar
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
    render(<Fixture />)
    const trigger = screen.getByRole('button', { name: 'Options' })
    await user.click(trigger)
    await frame()
    expect(screen.getByRole('menuitem', { name: 'Save' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitemcheckbox', { name: 'Radar' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    await user.click(trigger)
    await frame()
    expect(screen.getByRole('menuitemcheckbox', { name: 'Radar' })).toHaveAttribute('aria-checked', 'true')
    await user.keyboard('{Enter}')
    expect(onSave).toHaveBeenCalled()
  })

  it('closes on Escape and outside click', async () => {
    const user = userEvent.setup()
    render(
      <>
        <button>outside</button>
        <DropdownMenu>
          <DropdownMenuTrigger>Options</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Save</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Options' }))
    await frame()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Options' }))
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'outside' }))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})

describe('ContextMenu', () => {
  it('opens on right-click', async () => {
    const user = userEvent.setup()
    render(
      <ContextMenu>
        <ContextMenuTrigger>crate</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Search</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    await user.pointer({ keys: '[MouseRight]', target: screen.getByText('crate') })
    expect(screen.getByRole('menuitem', { name: 'Search' })).toBeInTheDocument()
  })
})

describe('Menubar', () => {
  it('switches menus with ArrowRight while open', async () => {
    const user = userEvent.setup()
    render(
      <Menubar>
        <MenubarMenu value="file">
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="view">
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Grid</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    )
    expect(screen.getByRole('menuitem', { name: 'File' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('menuitem', { name: 'View' })).toHaveAttribute('tabindex', '-1')
    await user.click(screen.getByRole('menuitem', { name: 'File' }))
    await frame()
    expect(screen.getByRole('menuitem', { name: 'New' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    await frame()
    expect(screen.getByRole('menuitem', { name: 'Grid' })).toHaveFocus()
    expect(screen.queryByRole('menuitem', { name: 'New' })).not.toBeInTheDocument()
  })
})

describe('Dialog', () => {
  it('opens a labelled modal, traps focus, closes on Escape and restores focus', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Briefing</DialogTitle>
          <DialogDescription>Details</DialogDescription>
          <DialogClose>Done</DialogClose>
        </DialogContent>
      </Dialog>,
    )
    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Briefing' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('Details')
    expect(dialog.contains(document.activeElement)).toBe(true)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('alert dialog runs the action and is not dismissed by the backdrop', async () => {
    const user = userEvent.setup()
    const onAbort = vi.fn()
    render(
      <AlertDialog>
        <AlertDialogTrigger>Abort</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Sure?</AlertDialogTitle>
          <AlertDialogCancel>No</AlertDialogCancel>
          <AlertDialogAction onClick={onAbort}>Yes</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Abort' }))
    const dialog = screen.getByRole('alertdialog', { name: 'Sure?' })
    await user.click(dialog.parentElement!)
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Yes' }))
    expect(onAbort).toHaveBeenCalled()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })
})

describe('Popover & Tooltip', () => {
  it('toggles a popover and closes it on Escape', async () => {
    const user = userEvent.setup()
    render(
      <Popover>
        <PopoverTrigger>Freq</PopoverTrigger>
        <PopoverContent>Panel body</PopoverContent>
      </Popover>,
    )
    await user.click(screen.getByRole('button', { name: 'Freq' }))
    expect(screen.getByRole('dialog')).toHaveTextContent('Panel body')
    await frame()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows a tooltip on focus and links it with aria-describedby', async () => {
    render(
      <Tooltip>
        <TooltipTrigger>
          <button>Aim</button>
        </TooltipTrigger>
        <TooltipContent>Hold to aim</TooltipContent>
      </Tooltip>,
    )
    const btn = screen.getByRole('button', { name: 'Aim' })
    act(() => btn.focus())
    const tip = screen.getByRole('tooltip')
    expect(tip).toHaveTextContent('Hold to aim')
    expect(btn).toHaveAttribute('aria-describedby', tip.id)
  })
})

describe('Toast', () => {
  it('shows toasts from the imperative API and dismisses them', async () => {
    vi.useFakeTimers()
    render(<Toaster />)
    act(() => {
      toast.success('Item acquired', { duration: 1000 })
      toast.danger('Spotted', { duration: Infinity })
    })
    expect(screen.getByRole('status')).toHaveTextContent('Item acquired')
    expect(screen.getByRole('alert')).toHaveTextContent('Spotted')
    act(() => vi.advanceTimersByTime(1100))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    act(() => toast.dismiss())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    vi.useRealTimers()
  })
})

describe('waitFor sanity', () => {
  it('keeps the toast store empty between tests', async () => {
    render(<Toaster />)
    await waitFor(() => expect(screen.queryAllByRole('status')).toHaveLength(0))
  })
})

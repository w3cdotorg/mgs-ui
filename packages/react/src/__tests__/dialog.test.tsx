import * as React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '../index'

const play = vi.hoisted(() => vi.fn())
vi.mock('../sound', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../sound')>()
  return {
    ...actual,
    useSound: () => ({ enabled: true, setEnabled: () => {}, volume: 0.4, setVolume: () => {}, play }),
  }
})
beforeEach(() => play.mockClear())

function DialogFixture({
  contentProps,
  ...props
}: Partial<React.ComponentProps<typeof Dialog>> & { contentProps?: React.ComponentProps<typeof DialogContent> }) {
  return (
    <Dialog {...props}>
      <DialogTrigger>Open briefing</DialogTrigger>
      <DialogContent {...contentProps}>
        <DialogHeader>
          <DialogTitle>Mission briefing</DialogTitle>
          <DialogDescription>Infiltrate the relay station.</DialogDescription>
        </DialogHeader>
        <input aria-label="Callsign" />
        <DialogFooter>
          <DialogClose>Dismiss</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const trigger = () => screen.getByRole('button', { name: 'Open briefing' })
const overlayOf = (dialog: HTMLElement) => dialog.parentElement as HTMLElement

describe('Dialog', () => {
  it('is closed initially', () => {
    render(<DialogFixture />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(trigger()).not.toHaveAttribute('aria-controls')
  })

  it('opens a labelled, described modal dialog', async () => {
    const onOpenChange = vi.fn()
    render(<DialogFixture onOpenChange={onOpenChange} />)
    await userEvent.click(trigger())
    const dialog = screen.getByRole('dialog', { name: 'Mission briefing' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('Infiltrate the relay station.')
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(trigger()).toHaveAttribute('aria-controls', dialog.id)
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.getByRole('heading', { level: 2, name: 'Mission briefing' })).toBeInTheDocument()
  })

  it('moves focus inside on open and restores it to the trigger on close', async () => {
    render(<DialogFixture />)
    await userEvent.click(trigger())
    expect(screen.getByRole('textbox', { name: 'Callsign' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger()).toHaveFocus()
  })

  it('traps Tab and Shift+Tab inside the dialog', async () => {
    render(
      <>
        <button>Before</button>
        <DialogFixture />
        <button>After</button>
      </>,
    )
    await userEvent.click(trigger())
    const first = screen.getByRole('textbox', { name: 'Callsign' })
    const last = screen.getByRole('button', { name: 'Close' })
    expect(first).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Dismiss' })).toHaveFocus()
    await userEvent.tab()
    expect(last).toHaveFocus()
    await userEvent.tab()
    expect(first).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(last).toHaveFocus()
  })

  it('focuses the dialog itself when it has nothing focusable', async () => {
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent showClose={false}>
          <DialogTitle>Empty</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('dialog')).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('dialog')).toHaveFocus()
  })

  it('closes with Escape', async () => {
    const onOpenChange = vi.fn()
    render(<DialogFixture onOpenChange={onOpenChange} />)
    await userEvent.click(trigger())
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('closes with the corner button and with DialogClose', async () => {
    render(<DialogFixture />)
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('can hide the corner close button', async () => {
    render(<DialogFixture contentProps={{ showClose: false }} />)
    await userEvent.click(trigger())
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
  })

  it('closes when the backdrop is pressed, but not when the dialog is', async () => {
    render(<DialogFixture />)
    await userEvent.click(trigger())
    const dialog = screen.getByRole('dialog')
    fireEvent.pointerDown(dialog)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.pointerDown(overlayOf(dialog))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('keeps the backdrop inert with dismissible={false}', async () => {
    render(<DialogFixture contentProps={{ dismissible: false }} />)
    await userEvent.click(trigger())
    fireEvent.pointerDown(overlayOf(screen.getByRole('dialog')))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('locks page scrolling while open and restores the previous value', async () => {
    document.documentElement.style.overflow = 'scroll'
    render(<DialogFixture />)
    await userEvent.click(trigger())
    expect(document.documentElement.style.overflow).toBe('hidden')
    await userEvent.keyboard('{Escape}')
    expect(document.documentElement.style.overflow).toBe('scroll')
    document.documentElement.style.overflow = ''
  })

  it('releases the scroll lock when unmounted while open', async () => {
    const { unmount } = render(<DialogFixture defaultOpen />)
    expect(document.documentElement.style.overflow).toBe('hidden')
    unmount()
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('plays open and close sounds', async () => {
    render(<DialogFixture />)
    await userEvent.click(trigger())
    expect(play).toHaveBeenLastCalledWith('open')
    await userEvent.keyboard('{Escape}')
    expect(play).toHaveBeenLastCalledWith('close')
  })

  it('can be controlled', async () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(<DialogFixture open={false} onOpenChange={onOpenChange} />)
    await userEvent.click(trigger())
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.queryByRole('dialog')).toBeNull()
    rerender(<DialogFixture open onOpenChange={onOpenChange} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('lets trigger and close onClick handlers cancel the default', async () => {
    render(
      <Dialog>
        <DialogTrigger onClick={(e) => e.preventDefault()}>Blocked</DialogTrigger>
        <DialogContent>
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Blocked' }))
    expect(screen.queryByRole('dialog')).toBeNull()

    render(
      <Dialog defaultOpen>
        <DialogContent showClose={false}>
          <DialogTitle>Sticky</DialogTitle>
          <DialogClose onClick={(e) => e.preventDefault()}>Stay</DialogClose>
        </DialogContent>
      </Dialog>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Stay' }))
    expect(screen.getByRole('dialog', { name: 'Sticky' })).toBeInTheDocument()
  })

  it('supports asChild on the trigger and close parts', async () => {
    render(
      <Dialog>
        <DialogTrigger asChild>
          <a href="#open">Open link</a>
        </DialogTrigger>
        <DialogContent showClose={false}>
          <DialogTitle>T</DialogTitle>
          <DialogClose asChild>
            <a href="#close">Close link</a>
          </DialogClose>
        </DialogContent>
      </Dialog>,
    )
    await userEvent.click(screen.getByRole('link', { name: 'Open link' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Close link' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('renders a title strip, forwards refs and carries the theme into the portal', async () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <div data-mgs-theme="mgs2">
        <Dialog defaultOpen>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent ref={ref} title="Codec">
            <DialogTitle>Incoming call</DialogTitle>
          </DialogContent>
        </Dialog>
      </div>,
    )
    const dialog = screen.getByRole('dialog', { name: 'Incoming call' })
    expect(ref.current).toBe(dialog)
    expect(dialog).toHaveTextContent('Codec')
    expect(dialog.closest('[data-mgs-theme]')).toHaveAttribute('data-mgs-theme', 'mgs2')
  })

  it('throws when parts are used outside a root', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<DialogTitle>x</DialogTitle>)).toThrow(/inside <Dialog>/)
    spy.mockRestore()
  })
})

function AlertFixture({
  onConfirm,
  ...props
}: Partial<React.ComponentProps<typeof AlertDialog>> & { onConfirm?: (e: React.MouseEvent) => void }) {
  return (
    <AlertDialog {...props}>
      <AlertDialogTrigger>Delete save</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete slot 02?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction destructive onClick={onConfirm}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

describe('AlertDialog', () => {
  it('opens an alertdialog with name and description and no corner close', async () => {
    render(<AlertFixture />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete save' }))
    const dialog = screen.getByRole('alertdialog', { name: 'Delete slot 02?' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('This cannot be undone.')
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('never closes from the backdrop', async () => {
    render(<AlertFixture />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete save' }))
    fireEvent.pointerDown(overlayOf(screen.getByRole('alertdialog')))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('runs the action then closes, restoring focus', async () => {
    const onConfirm = vi.fn()
    const onOpenChange = vi.fn()
    render(<AlertFixture onConfirm={onConfirm} onOpenChange={onOpenChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete save' }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledOnce()
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.getByRole('button', { name: 'Delete save' })).toHaveFocus()
  })

  it('stays open when the action prevents default', async () => {
    render(<AlertFixture onConfirm={(e) => e.preventDefault()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete save' }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('cancels with the cancel button or Escape', async () => {
    const onConfirm = vi.fn()
    render(<AlertFixture onConfirm={onConfirm} />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete save' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Delete save' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('traps focus between its two buttons', async () => {
    render(<AlertFixture />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete save' }))
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('plays the alert stinger when opening', async () => {
    render(<AlertFixture />)
    await userEvent.click(screen.getByRole('button', { name: 'Delete save' }))
    expect(play).toHaveBeenLastCalledWith('alert')
  })

  it('AlertDialogAction must live inside a dialog root', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<AlertDialogAction>x</AlertDialogAction>)).toThrow()
    spy.mockRestore()
  })
})

describe('Drawer', () => {
  function DrawerFixture({ side }: { side?: 'left' | 'right' | 'top' | 'bottom' }) {
    return (
      <Drawer>
        <DrawerTrigger>Inventory</DrawerTrigger>
        <DrawerContent side={side}>
          <DrawerTitle>Backpack</DrawerTitle>
          <DrawerDescription>8 of 12 slots used.</DrawerDescription>
          <DrawerClose>Done</DrawerClose>
        </DrawerContent>
      </Drawer>
    )
  }

  it('is a modal dialog with a name and description', async () => {
    render(<DrawerFixture />)
    await userEvent.click(screen.getByRole('button', { name: 'Inventory' }))
    const drawer = screen.getByRole('dialog', { name: 'Backpack' })
    expect(drawer).toHaveAttribute('aria-modal', 'true')
    expect(drawer).toHaveAccessibleDescription('8 of 12 slots used.')
    expect(drawer).toHaveAttribute('data-side', 'right')
  })

  it.each(['left', 'right', 'top', 'bottom'] as const)('reports the %s side', async (side) => {
    render(<DrawerFixture side={side} />)
    await userEvent.click(screen.getByRole('button', { name: 'Inventory' }))
    expect(screen.getByRole('dialog')).toHaveAttribute('data-side', side)
  })

  it('closes with DrawerClose, Escape and the backdrop', async () => {
    render(<DrawerFixture />)
    const open = () => userEvent.click(screen.getByRole('button', { name: 'Inventory' }))
    await open()
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    await open()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    await open()
    fireEvent.pointerDown(overlayOf(screen.getByRole('dialog')))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Inventory' })).toHaveFocus()
  })
})

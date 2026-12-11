import * as React from 'react'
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
  Combobox,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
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
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  Toaster,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast,
} from '@w3cdotorg/mgs-ui'
import type { Demo } from '../registry'

function SelectDemo() {
  const [value, setValue] = React.useState('ration')
  return (
    <div className="demo-col">
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger aria-label="Item">
          <SelectValue placeholder="Choose an item" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Recovery</SelectLabel>
            <SelectItem value="ration">Ration</SelectItem>
            <SelectItem value="bandage">Bandage</SelectItem>
            <SelectItem value="painkiller">Painkiller</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Equipment</SelectLabel>
            <SelectItem value="thermal">Thermal goggles</SelectItem>
            <SelectItem value="box">Cardboard box</SelectItem>
            <SelectItem value="mine-detector" disabled>
              Mine detector (empty)
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <span className="mgs-muted">Selected: {value}</span>
    </div>
  )
}

const WEAPONS = [
  { value: 'socom', label: 'Suppressed pistol', hint: '12' },
  { value: 'famas', label: 'Assault rifle', hint: '90' },
  { value: 'psg1', label: 'Sniper rifle', hint: '5' },
  { value: 'stinger', label: 'Missile launcher', hint: '3' },
  { value: 'nikita', label: 'Remote missile', hint: '4' },
  { value: 'chaff', label: 'Chaff grenade', hint: '6' },
  { value: 'stun', label: 'Stun grenade', hint: '8' },
  { value: 'c4', label: 'Plastic explosive', hint: '0', disabled: true },
]

function ComboboxDemo() {
  const [value, setValue] = React.useState<string | null>('famas')
  return (
    <div className="demo-col">
      <Combobox aria-label="Weapon" options={WEAPONS} value={value} onValueChange={setValue} placeholder="Search weapon…" />
      <span className="mgs-muted">Equipped: {value ?? 'none'}</span>
    </div>
  )
}

function CommandDemo() {
  const [last, setLast] = React.useState('—')
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <Command label="Mission console">
        <CommandInput placeholder="Type a command…" />
        <CommandList>
          <CommandEmpty>No command found.</CommandEmpty>
          <CommandGroup heading="Mission">
            <CommandItem onSelect={setLast}>
              Save game <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={setLast}>
              Load game <CommandShortcut>⌘O</CommandShortcut>
            </CommandItem>
            <CommandItem value="Briefing" keywords={['intel', 'objective']} onSelect={setLast}>
              Briefing
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Options">
            <CommandItem onSelect={setLast}>Toggle radar</CommandItem>
            <CommandItem onSelect={setLast}>Subtitles</CommandItem>
            <CommandItem disabled onSelect={setLast}>
              Extreme difficulty
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
      <span className="mgs-muted">Last command: {last}</span>
    </div>
  )
}

function DropdownDemo() {
  const [radar, setRadar] = React.useState(true)
  const [subs, setSubs] = React.useState(false)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="mgs-button">Options ▾</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Mission</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => toast('Game saved')}>
          Save <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => toast('Loading last save…')}>
          Load <DropdownMenuShortcut>⌘O</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled>Photo album</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Display</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={radar} onCheckedChange={setRadar} onSelect={(e) => e.preventDefault()}>
          Radar
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={subs} onCheckedChange={setSubs} onSelect={(e) => e.preventDefault()}>
          Subtitles
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={() => toast.danger('Mission aborted')}>
          Abort mission
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ContextMenuDemo() {
  return (
    <ContextMenu>
      <ContextMenuTrigger style={{ width: 320 }}>Right-click (or Shift+F10) on this crate</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>Supply crate</ContextMenuLabel>
        <ContextMenuItem onSelect={() => toast.success('Picked up: Ration ×2')}>
          Search <ContextMenuShortcut>△</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => toast('You hide behind the crate')}>
          Take cover <ContextMenuShortcut>○</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => toast('Knock knock…')}>
          Knock <ContextMenuShortcut>□</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem destructive onSelect={() => toast.warning('Plastic explosive set')}>
          Plant explosive
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

function MenubarDemo() {
  const [grid, setGrid] = React.useState(true)
  return (
    <Menubar>
      <MenubarMenu value="file">
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            New game <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            Continue <MenubarShortcut>⌘O</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem destructive>Quit</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu value="view">
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={grid} onCheckedChange={setGrid} onSelect={(e) => e.preventDefault()}>
            Map grid
          </MenubarCheckboxItem>
          <MenubarItem>First-person view</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu value="intel">
        <MenubarTrigger>Intel</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Area map</MenubarItem>
          <MenubarItem>Guard routes</MenubarItem>
          <MenubarItem disabled>Classified files</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}

function NavigationMenuDemo() {
  return (
    <div style={{ minHeight: 190 }}>
      <NavigationMenu aria-label="Demo navigation">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink href="#navigation-menu" active>
              Briefing
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem value="areas">
            <NavigationMenuTrigger>Areas</NavigationMenuTrigger>
            <NavigationMenuContent title="Facility">
              <NavigationMenuLink href="#navigation-menu" description="Cargo lift, crates">
                Loading bay
              </NavigationMenuLink>
              <NavigationMenuLink href="#navigation-menu" description="Searchlights, cameras">
                Rooftop
              </NavigationMenuLink>
              <NavigationMenuLink href="#navigation-menu" description="Two floors, holding cells">
                Hangar B
              </NavigationMenuLink>
              <NavigationMenuLink href="#navigation-menu" description="Open ground, minefield">
                Snowfield
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem value="files">
            <NavigationMenuTrigger>Files</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#navigation-menu" description="Mission records">
                Logs
              </NavigationMenuLink>
              <NavigationMenuLink href="#navigation-menu" description="Ranks and play time">
                Results
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#navigation-menu">Options</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}

function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger className="mgs-button">Open briefing</DialogTrigger>
      <DialogContent title="Mission briefing">
        <DialogHeader>
          <DialogTitle>Infiltrate the facility</DialogTitle>
          <DialogDescription>
            Reach the communications tower without raising the alarm. Equipment is limited to what you find on site.
          </DialogDescription>
        </DialogHeader>
        <p className="mgs-dim" style={{ margin: 0 }}>
          Press Escape, click the backdrop or use the buttons to close.
        </p>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <DialogClose onClick={() => toast.success('Mission accepted')}>Accept</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger className="mgs-button">Abort mission…</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Abort mission?</AlertDialogTitle>
          <AlertDialogDescription>Unsaved progress since the last checkpoint will be lost.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Continue</AlertDialogCancel>
          <AlertDialogAction destructive onClick={() => toast.danger('Mission aborted')}>
            Abort
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function DrawerDemo() {
  const [side, setSide] = React.useState<'left' | 'right' | 'top' | 'bottom'>('right')
  return (
    <div className="demo-row">
      {(['left', 'right', 'top', 'bottom'] as const).map((s) => (
        <Drawer key={s}>
          <DrawerTrigger className="mgs-button" onClick={() => setSide(s)}>
            {s}
          </DrawerTrigger>
          <DrawerContent side={side} title="Inventory">
            <DrawerHeader>
              <DrawerTitle>Field pack</DrawerTitle>
              <DrawerDescription>Slides in from the {side}.</DrawerDescription>
            </DrawerHeader>
            <ul className="mgs-dim" style={{ margin: 0 }}>
              <li>Ration ×3</li>
              <li>Thermal goggles</li>
              <li>Cigarettes</li>
            </ul>
            <DrawerFooter>
              <DrawerClose>Close</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  )
}

function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger className="mgs-button">Frequency</PopoverTrigger>
      <PopoverContent title="Codec memory">
        <ul style={{ margin: 0, paddingLeft: '1.1em' }}>
          <li>141.20 — Command</li>
          <li>142.05 — Engineer</li>
          <li>140.33 — Save point</li>
        </ul>
        <div style={{ marginTop: 8 }}>
          <PopoverClose className="mgs-button">Close</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function TooltipDemo() {
  return (
    <div className="demo-row">
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger>
            <button type="button" className="mgs-button">
              {side}
            </button>
          </TooltipTrigger>
          <TooltipContent side={side}>Hold to aim · {side}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}

function HoverCardDemo() {
  return (
    <p style={{ margin: 0 }}>
      Contact your{' '}
      <HoverCard>
        <HoverCardTrigger>
          <a href="#hover-card" className="mgs-hover-card__trigger">
            support team
          </a>
        </HoverCardTrigger>
        <HoverCardContent title="Codec · 141.20">
          <strong>Command</strong>
          <p className="mgs-dim" style={{ margin: '4px 0 0' }}>
            Mission control. Call for objectives, maps and advice on enemy positions.
          </p>
        </HoverCardContent>
      </HoverCard>{' '}
      before entering the facility.
    </p>
  )
}

function ToastDemo() {
  return (
    <div className="demo-row">
      <Toaster />
      <button type="button" className="mgs-button" onClick={() => toast({ title: 'Game saved', description: 'Slot 03 · Rooftop' })}>
        Default
      </button>
      <button type="button" className="mgs-button" onClick={() => toast.success('Item acquired', { description: 'Thermal goggles' })}>
        Success
      </button>
      <button type="button" className="mgs-button" onClick={() => toast.info('Incoming call', { description: '141.20', action: { label: 'Answer', onClick: () => toast('Connected') } })}>
        Info + action
      </button>
      <button type="button" className="mgs-button" onClick={() => toast.warning('Caution', { description: 'Enemy searching the area' })}>
        Warning
      </button>
      <button type="button" className="mgs-button" onClick={() => toast.danger('Alert!', { description: 'You have been spotted' })}>
        Danger
      </button>
    </div>
  )
}

export const demos: Demo[] = [
  {
    id: 'select',
    name: 'Select',
    group: 'Menus',
    description:
      'Accessible listbox with arrows, Home/End, typeahead, Enter and Escape. SelectValue mirrors the chosen item, rich content included — the header game switcher is built with it.',
    render: () => <SelectDemo />,
    code: `<Select value={value} onValueChange={setValue}>
  <SelectTrigger aria-label="Item"><SelectValue placeholder="Choose an item" /></SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectLabel>Recovery</SelectLabel>
      <SelectItem value="ration">Ration</SelectItem>
      <SelectItem value="bandage">Bandage</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectItem value="box">Cardboard box</SelectItem>
  </SelectContent>
</Select>`,
  },
  {
    id: 'combobox',
    name: 'Combobox',
    group: 'Menus',
    description: 'Type to filter, arrows to move, Enter to equip. Disabled options are skipped.',
    render: () => <ComboboxDemo />,
    code: `<Combobox
  aria-label="Weapon"
  options={[{ value: 'famas', label: 'Assault rifle', hint: '90' }, …]}
  value={value}
  onValueChange={setValue}
/>`,
  },
  {
    id: 'command',
    name: 'Command',
    group: 'Menus',
    description: 'Inline command palette with a terminal prompt, grouped results, keywords and empty state.',
    render: () => <CommandDemo />,
    code: `<Command label="Mission console">
  <CommandInput placeholder="Type a command…" />
  <CommandList>
    <CommandEmpty>No command found.</CommandEmpty>
    <CommandGroup heading="Mission">
      <CommandItem onSelect={run}>Save game <CommandShortcut>⌘S</CommandShortcut></CommandItem>
      <CommandItem value="Briefing" keywords={['intel']} onSelect={run}>Briefing</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
  },
  {
    id: 'dropdown-menu',
    name: 'Dropdown Menu',
    group: 'Menus',
    description: 'Menu button with a blinking pointer cursor, labels, shortcuts, checkbox items and a destructive action.',
    render: () => <DropdownDemo />,
    code: `<DropdownMenu>
  <DropdownMenuTrigger className="mgs-button">Options</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>Mission</DropdownMenuLabel>
    <DropdownMenuItem onSelect={save}>Save <DropdownMenuShortcut>⌘S</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuCheckboxItem checked={radar} onCheckedChange={setRadar}>Radar</DropdownMenuCheckboxItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem destructive>Abort mission</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`,
  },
  {
    id: 'context-menu',
    name: 'Context Menu',
    group: 'Menus',
    description: 'Opens at the pointer on right-click, or from the keyboard with Shift+F10 / the Menu key.',
    render: () => <ContextMenuDemo />,
    code: `<ContextMenu>
  <ContextMenuTrigger>Right-click this crate</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem onSelect={search}>Search</ContextMenuItem>
    <ContextMenuItem onSelect={hide}>Take cover</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`,
  },
  {
    id: 'menubar',
    name: 'Menubar',
    group: 'Menus',
    description: 'Desktop-style menu bar: one tab stop, ←/→ between menus (even while open), hover to switch.',
    render: () => <MenubarDemo />,
    code: `<Menubar>
  <MenubarMenu value="file">
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>New game <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
      <MenubarSeparator />
      <MenubarItem destructive>Quit</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`,
  },
  {
    id: 'navigation-menu',
    name: 'Navigation Menu',
    group: 'Navigation',
    description: 'Top-level site navigation with drop-down link panels (hover, click, ↓ to enter, Escape to leave).',
    render: () => <NavigationMenuDemo />,
    code: `<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem><NavigationMenuLink href="/" active>Briefing</NavigationMenuLink></NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Areas</NavigationMenuTrigger>
      <NavigationMenuContent title="Facility">
        <NavigationMenuLink href="/bay" description="Cargo lift">Loading bay</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>`,
  },
  {
    id: 'dialog',
    name: 'Dialog',
    group: 'Overlays',
    description: 'Modal window with focus trap, Escape, backdrop dismiss, scroll lock and open/close sounds.',
    render: () => <DialogDemo />,
    code: `<Dialog>
  <DialogTrigger className="mgs-button">Open briefing</DialogTrigger>
  <DialogContent title="Mission briefing">
    <DialogHeader>
      <DialogTitle>Infiltrate the facility</DialogTitle>
      <DialogDescription>Reach the tower without raising the alarm.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose>Cancel</DialogClose>
      <DialogClose onClick={accept}>Accept</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
  },
  {
    id: 'alert-dialog',
    name: 'Alert Dialog',
    group: 'Overlays',
    description: 'Confirmation that must be answered: red frame, pulsing "!" mark, no backdrop dismiss, alert stinger sound.',
    render: () => <AlertDialogDemo />,
    code: `<AlertDialog>
  <AlertDialogTrigger className="mgs-button">Abort mission…</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Abort mission?</AlertDialogTitle>
      <AlertDialogDescription>Unsaved progress will be lost.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Continue</AlertDialogCancel>
      <AlertDialogAction destructive onClick={abort}>Abort</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
  },
  {
    id: 'drawer',
    name: 'Drawer',
    group: 'Overlays',
    description: 'A dialog that slides in from any screen edge.',
    render: () => <DrawerDemo />,
    code: `<Drawer>
  <DrawerTrigger className="mgs-button">Inventory</DrawerTrigger>
  <DrawerContent side="right" title="Inventory">
    <DrawerHeader><DrawerTitle>Field pack</DrawerTitle></DrawerHeader>
    …
    <DrawerFooter><DrawerClose>Close</DrawerClose></DrawerFooter>
  </DrawerContent>
</Drawer>`,
  },
  {
    id: 'popover',
    name: 'Popover',
    group: 'Overlays',
    description: 'Non-modal floating panel anchored to its trigger; flips when it would overflow.',
    render: () => <PopoverDemo />,
    code: `<Popover>
  <PopoverTrigger className="mgs-button">Frequency</PopoverTrigger>
  <PopoverContent title="Codec memory">…</PopoverContent>
</Popover>`,
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    group: 'Overlays',
    description: 'Short hint on hover (after a delay) or focus (immediately). Escape hides it.',
    render: () => <TooltipDemo />,
    code: `<Tooltip>
  <TooltipTrigger><button className="mgs-button">Aim</button></TooltipTrigger>
  <TooltipContent side="top">Hold to aim</TooltipContent>
</Tooltip>`,
  },
  {
    id: 'hover-card',
    name: 'Hover Card',
    group: 'Overlays',
    description: 'Rich preview on hover or focus that stays open while the pointer is over it.',
    render: () => <HoverCardDemo />,
    code: `<HoverCard>
  <HoverCardTrigger><a href="#">support team</a></HoverCardTrigger>
  <HoverCardContent title="Codec · 141.20">…</HoverCardContent>
</HoverCard>`,
  },
  {
    id: 'toast',
    name: 'Toast',
    group: 'Feedback',
    description:
      'Imperative notifications: toast(), toast.success/info/warning/danger. Auto-dismiss with a timer bar (paused on hover), optional action, live-region announcements.',
    render: () => <ToastDemo />,
    code: `// once, near the root
<Toaster position="bottom-right" />

toast({ title: 'Game saved', description: 'Slot 03' })
toast.danger('Alert!', { description: 'You have been spotted' })
toast.info('Incoming call', { action: { label: 'Answer', onClick: answer } })`,
  },
]

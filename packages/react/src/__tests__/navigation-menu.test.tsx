import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '../index'

const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())))

// jsdom has no PointerEvent: build one that carries pointerType for the mouse-only hover logic.
function pointer(el: Element, type: 'pointerover' | 'pointerout', pointerType = 'mouse') {
  const ev = new MouseEvent(type, { bubbles: true, cancelable: true })
  Object.defineProperty(ev, 'pointerType', { value: pointerType })
  fireEvent(el, ev)
}

function Fixture(props: { label?: string }) {
  return (
    <NavigationMenu aria-label={props.label}>
      <NavigationMenuList>
        <NavigationMenuItem value="missions">
          <NavigationMenuTrigger>Missions</NavigationMenuTrigger>
          <NavigationMenuContent title="Operations">
            <NavigationMenuLink href="#nightjar" description="Relay station">
              Nightjar
            </NavigationMenuLink>
            <NavigationMenuLink href="#heron">Glass Heron</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="gear">
          <NavigationMenuTrigger>Gear</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#goggles">Goggles</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#map" active>
            Map
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

const trig = (name: string) => screen.getByRole('button', { name })

describe('NavigationMenu', () => {
  it('is a labelled navigation landmark', () => {
    const { unmount } = render(<Fixture />)
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    unmount()
    render(<Fixture label="Site" />)
    expect(screen.getByRole('navigation', { name: 'Site' })).toBeInTheDocument()
  })

  it('renders collapsed triggers that control hidden panels', () => {
    render(<Fixture />)
    const missions = trig('Missions')
    expect(missions).toHaveAttribute('aria-expanded', 'false')
    const panel = document.getElementById(missions.getAttribute('aria-controls')!)!
    expect(panel).not.toBeVisible()
    expect(screen.queryByRole('link', { name: /Nightjar/ })).toBeNull()
  })

  it('marks the active link as the current page', () => {
    render(<Fixture />)
    expect(screen.getByRole('link', { name: 'Map' })).toHaveAttribute('aria-current', 'page')
  })

  it('toggles a panel on click', async () => {
    render(<Fixture />)
    await userEvent.click(trig('Missions'))
    expect(trig('Missions')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: /Nightjar/ })).toBeVisible()
    expect(screen.getByRole('link', { name: /Nightjar/ })).toHaveTextContent('Relay station')
    await userEvent.click(trig('Missions'))
    expect(trig('Missions')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('link', { name: /Nightjar/ })).toBeNull()
  })

  it('shows one panel at a time', async () => {
    render(<Fixture />)
    await userEvent.click(trig('Missions'))
    await userEvent.click(trig('Gear'))
    expect(trig('Missions')).toHaveAttribute('aria-expanded', 'false')
    expect(trig('Gear')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Goggles' })).toBeVisible()
    expect(screen.queryByRole('link', { name: /Nightjar/ })).toBeNull()
  })

  it('opens with ArrowDown and moves focus to the first link', async () => {
    render(<Fixture />)
    trig('Missions').focus()
    await userEvent.keyboard('{ArrowDown}')
    await frame()
    expect(screen.getByRole('link', { name: /Nightjar/ })).toHaveFocus()
  })

  it('moves between top-level entries with ←/→, wrapping', async () => {
    render(<Fixture />)
    trig('Missions').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(trig('Gear')).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('link', { name: 'Map' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(trig('Missions')).toHaveFocus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(screen.getByRole('link', { name: 'Map' })).toHaveFocus()
  })

  it('leaves ←/→ alone inside an open panel', async () => {
    render(<Fixture />)
    await userEvent.click(trig('Missions'))
    const link = screen.getByRole('link', { name: /Nightjar/ })
    link.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(link).toHaveFocus()
  })

  it('closes with Escape and returns focus to the open trigger', async () => {
    render(<Fixture />)
    await userEvent.click(trig('Gear'))
    screen.getByRole('link', { name: 'Goggles' }).focus()
    await userEvent.keyboard('{Escape}')
    expect(trig('Gear')).toHaveAttribute('aria-expanded', 'false')
    expect(trig('Gear')).toHaveFocus()
  })

  it('closes on an outside press, not on a press inside the nav', async () => {
    render(
      <>
        <Fixture />
        <button>Elsewhere</button>
      </>,
    )
    await userEvent.click(trig('Missions'))
    fireEvent.pointerDown(screen.getByRole('link', { name: 'Glass Heron' }))
    expect(trig('Missions')).toHaveAttribute('aria-expanded', 'true')
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(trig('Missions')).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens on mouse hover and closes shortly after the mouse leaves the item', () => {
    vi.useFakeTimers()
    try {
      render(<Fixture />)
      pointer(trig('Missions'), 'pointerover')
      expect(trig('Missions')).toHaveAttribute('aria-expanded', 'true')
      const item = trig('Missions').closest('li')!
      pointer(item, 'pointerout')
      act(() => vi.advanceTimersByTime(199))
      expect(trig('Missions')).toHaveAttribute('aria-expanded', 'true')
      act(() => vi.advanceTimersByTime(1))
      expect(trig('Missions')).toHaveAttribute('aria-expanded', 'false')
    } finally {
      vi.useRealTimers()
    }
  })

  it('cancels the pending close when the mouse comes back', () => {
    vi.useFakeTimers()
    try {
      render(<Fixture />)
      const item = trig('Missions').closest('li')!
      pointer(trig('Missions'), 'pointerover')
      pointer(item, 'pointerout')
      act(() => vi.advanceTimersByTime(100))
      pointer(item, 'pointerover')
      act(() => vi.advanceTimersByTime(1000))
      expect(trig('Missions')).toHaveAttribute('aria-expanded', 'true')
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps the next panel open when the mouse moves from one trigger to its neighbour', () => {
    vi.useFakeTimers()
    try {
      render(<Fixture />)
      pointer(trig('Missions'), 'pointerover')
      pointer(trig('Missions').closest('li')!, 'pointerout')
      pointer(trig('Gear'), 'pointerover')
      expect(trig('Gear')).toHaveAttribute('aria-expanded', 'true')
      // the close delay of the item just left must not close its neighbour
      act(() => vi.advanceTimersByTime(1000))
      expect(trig('Missions')).toHaveAttribute('aria-expanded', 'false')
      expect(trig('Gear')).toHaveAttribute('aria-expanded', 'true')
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps a hover-opened panel open on the click that follows, then toggles normally', () => {
    render(<Fixture />)
    pointer(trig('Missions'), 'pointerover')
    fireEvent.click(trig('Missions'))
    expect(trig('Missions')).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(trig('Missions'))
    expect(trig('Missions')).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(trig('Missions'))
    expect(trig('Missions')).toHaveAttribute('aria-expanded', 'true')
  })

  it('does not open on touch or pen hover', () => {
    render(<Fixture />)
    pointer(trig('Missions'), 'pointerover', 'touch')
    expect(trig('Missions')).toHaveAttribute('aria-expanded', 'false')
  })

  it('forwards refs and user handlers', async () => {
    const triggerRef = React.createRef<HTMLButtonElement>()
    const linkRef = React.createRef<HTMLAnchorElement>()
    const onClick = vi.fn()
    const onKeyDown = vi.fn()
    render(
      <NavigationMenu>
        <NavigationMenuList onKeyDown={onKeyDown}>
          <NavigationMenuItem>
            <NavigationMenuTrigger ref={triggerRef} onClick={onClick}>
              Intel
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink ref={linkRef} href="#a">
                A
              </NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>,
    )
    await userEvent.click(triggerRef.current!)
    await userEvent.keyboard('x')
    expect(onClick).toHaveBeenCalledOnce()
    expect(onKeyDown).toHaveBeenCalled()
    expect(linkRef.current).toBe(screen.getByRole('link', { name: 'A' }))
  })

  it('throws when an item is used outside the root', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<NavigationMenuItem />)).toThrow(/inside <NavigationMenu>/)
    spy.mockRestore()
  })
})

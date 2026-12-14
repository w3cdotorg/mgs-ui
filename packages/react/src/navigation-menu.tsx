import * as React from 'react'
import { cn, useEscape, useOutsideClick } from './lib/utils'
import { Panel } from './panel'
import { useSound } from './sound'

interface NavCtxValue {
  openValue: string | null
  setOpenValue: React.Dispatch<React.SetStateAction<string | null>>
  rootRef: React.RefObject<HTMLElement | null>
}
const NavCtx = React.createContext<NavCtxValue | null>(null)
function useNav() {
  const ctx = React.useContext(NavCtx)
  if (!ctx) throw new Error('NavigationMenu parts must be used inside <NavigationMenu>')
  return ctx
}

interface NavItemCtxValue {
  value: string
  contentId: string
  triggerRef: React.RefObject<HTMLButtonElement | null>
}
const NavItemCtx = React.createContext<NavItemCtxValue | null>(null)

export interface NavigationMenuProps extends React.HTMLAttributes<HTMLElement> {
  'aria-label'?: string
}

/** Site-style top navigation with optional drop-down panels of links. */
export function NavigationMenu({ className, 'aria-label': ariaLabel = 'Main', ...rest }: NavigationMenuProps) {
  const [openValue, setOpenValue] = React.useState<string | null>(null)
  const rootRef = React.useRef<HTMLElement | null>(null)
  useOutsideClick([rootRef], () => setOpenValue(null), openValue !== null)
  useEscape(() => {
    const trigger = rootRef.current?.querySelector<HTMLElement>('.mgs-nav-menu__trigger[aria-expanded="true"]')
    setOpenValue(null)
    trigger?.focus()
  }, openValue !== null)
  const ctx = React.useMemo(() => ({ openValue, setOpenValue, rootRef }), [openValue])
  return (
    <NavCtx.Provider value={ctx}>
      <nav ref={rootRef} aria-label={ariaLabel} className={cn('mgs-nav-menu', className)} {...rest} />
    </NavCtx.Provider>
  )
}

export function NavigationMenuList({ className, onKeyDown, ...rest }: React.HTMLAttributes<HTMLUListElement>) {
  return (
    <ul
      className={cn('mgs-nav-menu__list', className)}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        const tops = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            ':scope > li > .mgs-nav-menu__trigger, :scope > li > .mgs-nav-menu__link',
          ),
        )
        const idx = tops.indexOf(document.activeElement as HTMLElement)
        if (idx === -1) return
        e.preventDefault()
        const next = tops[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tops.length) % tops.length]
        next.focus()
      }}
      {...rest}
    />
  )
}

export interface NavigationMenuItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  value?: string
}

export function NavigationMenuItem({
  value,
  className,
  onPointerEnter,
  onPointerLeave,
  ...rest
}: NavigationMenuItemProps) {
  const nav = useNav()
  const generated = React.useId()
  const v = value ?? generated
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  React.useEffect(() => () => clearTimeout(closeTimer.current), [])
  const ctx = React.useMemo(() => ({ value: v, contentId: `${generated}-content`, triggerRef }), [v, generated])
  return (
    <NavItemCtx.Provider value={ctx}>
      <li
        className={cn('mgs-nav-menu__item', className)}
        onPointerEnter={(e) => {
          onPointerEnter?.(e)
          clearTimeout(closeTimer.current)
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e)
          if (e.pointerType !== 'mouse') return
          // Close only if this item is still the open one when the delay ends: the pointer may
          // have moved on to a neighbour, whose panel must stay open.
          closeTimer.current = setTimeout(() => {
            nav.setOpenValue((current) => (current === v ? null : current))
          }, 200)
        }}
        {...rest}
      />
    </NavItemCtx.Provider>
  )
}

export const NavigationMenuTrigger = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function NavigationMenuTrigger({ className, children, onClick, onKeyDown, onPointerEnter, ...rest }, ref) {
    const nav = useNav()
    const item = React.useContext(NavItemCtx)!
    const { play } = useSound()
    const open = nav.openValue === item.value
    // A mouse opens the panel on hover; the click that follows must not toggle it closed again.
    const openedByHover = React.useRef(false)
    return (
      <button
        ref={(node) => {
          item.triggerRef.current = node
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        type="button"
        aria-expanded={open}
        aria-controls={item.contentId}
        data-state={open ? 'open' : 'closed'}
        data-mgs-sound="cursor"
        className={cn('mgs-nav-menu__trigger', className)}
        onClick={(e) => {
          onClick?.(e)
          if (open && openedByHover.current) {
            openedByHover.current = false
            return
          }
          openedByHover.current = false
          if (!open) play('open')
          nav.setOpenValue(open ? null : item.value)
        }}
        onPointerEnter={(e) => {
          onPointerEnter?.(e)
          if (e.pointerType === 'mouse' && !open) {
            openedByHover.current = true
            nav.setOpenValue(item.value)
          }
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            nav.setOpenValue(item.value)
            requestAnimationFrame(() =>
              document.getElementById(item.contentId)?.querySelector<HTMLElement>('a,button')?.focus(),
            )
          }
        }}
        {...rest}
      >
        {children}
        <span className="mgs-nav-menu__chevron" aria-hidden="true" />
      </button>
    )
  },
)

export interface NavigationMenuContentProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode
}

export function NavigationMenuContent({ className, title, ...rest }: NavigationMenuContentProps) {
  const nav = useNav()
  const item = React.useContext(NavItemCtx)!
  const open = nav.openValue === item.value
  return (
    <Panel
      id={item.contentId}
      compact
      raised
      glow
      title={title}
      hidden={!open}
      className={cn('mgs-nav-menu__content', className)}
      {...rest}
    />
  )
}

export interface NavigationMenuLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean
  /** Secondary line under the link label (inside drop-down panels). */
  description?: React.ReactNode
}

export const NavigationMenuLink = React.forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(
  function NavigationMenuLink({ active, description, className, children, ...rest }, ref) {
    return (
      <a
        ref={ref}
        aria-current={active ? 'page' : undefined}
        data-mgs-sound="cursor"
        className={cn('mgs-nav-menu__link', description != null && 'mgs-nav-menu__link--rich', className)}
        {...rest}
      >
        <span className="mgs-nav-menu__link-label">{children}</span>
        {description != null && <span className="mgs-nav-menu__link-desc">{description}</span>}
      </a>
    )
  },
)

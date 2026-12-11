import * as React from 'react'
import { cn } from './lib/utils'
import {
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuShortcut,
  MenuSurface,
  type MenuContentProps,
} from './overlay-shared'
import { useSound } from './sound'

interface ContextMenuCtxValue {
  point: { x: number; y: number } | null
  setPoint: (point: { x: number; y: number } | null) => void
  triggerRef: React.RefObject<HTMLDivElement | null>
}
const ContextMenuCtx = React.createContext<ContextMenuCtxValue | null>(null)
function useContextMenu() {
  const ctx = React.useContext(ContextMenuCtx)
  if (!ctx) throw new Error('ContextMenu parts must be used inside <ContextMenu>')
  return ctx
}

export interface ContextMenuProps {
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function ContextMenu({ onOpenChange, children }: ContextMenuProps) {
  const [point, setPointState] = React.useState<{ x: number; y: number } | null>(null)
  const triggerRef = React.useRef<HTMLDivElement | null>(null)
  const setPoint = React.useCallback(
    (p: { x: number; y: number } | null) => {
      setPointState(p)
      onOpenChange?.(p !== null)
    },
    [onOpenChange],
  )
  const value = React.useMemo(() => ({ point, setPoint, triggerRef }), [point, setPoint])
  return <ContextMenuCtx.Provider value={value}>{children}</ContextMenuCtx.Provider>
}

export interface ContextMenuTriggerProps extends React.HTMLAttributes<HTMLDivElement> {
  disabled?: boolean
}

/** Area that opens the menu on right-click, Shift+F10 or the ContextMenu key. */
export const ContextMenuTrigger = React.forwardRef<HTMLDivElement, ContextMenuTriggerProps>(function ContextMenuTrigger(
  { disabled, className, onContextMenu, onKeyDown, ...rest },
  ref,
) {
  const { setPoint, triggerRef } = useContextMenu()
  const { play } = useSound()
  return (
    <div
      ref={(node) => {
        triggerRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      }}
      tabIndex={0}
      className={cn('mgs-context-menu__trigger', className)}
      onContextMenu={(e) => {
        onContextMenu?.(e)
        if (disabled || e.defaultPrevented) return
        e.preventDefault()
        play('open')
        setPoint({ x: e.clientX, y: e.clientY })
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (disabled) return
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault()
          const r = e.currentTarget.getBoundingClientRect()
          play('open')
          setPoint({ x: r.left + 12, y: r.top + 12 })
        }
      }}
      {...rest}
    />
  )
})

export const ContextMenuContent = React.forwardRef<HTMLDivElement, Omit<MenuContentProps, 'side' | 'align'>>(
  function ContextMenuContent(props, ref) {
    const { point, setPoint, triggerRef } = useContextMenu()
    return (
      <MenuSurface
        ref={ref}
        open={point !== null}
        point={point}
        onClose={() => setPoint(null)}
        returnFocusRef={triggerRef}
        {...props}
      />
    )
  },
)

export const ContextMenuItem = MenuItem
export const ContextMenuCheckboxItem = MenuCheckboxItem
export const ContextMenuLabel = MenuLabel
export const ContextMenuSeparator = MenuSeparator
export const ContextMenuShortcut = MenuShortcut
export const ContextMenuGroup = MenuGroup

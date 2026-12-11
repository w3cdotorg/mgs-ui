import * as React from 'react'
import { composeRefs, useControllableState } from './lib/utils'
import {
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuShortcut,
  MenuSurface,
  TriggerButton,
  type MenuContentProps,
  type TriggerProps,
} from './overlay-shared'
import { useSound } from './sound'

interface DropdownCtxValue {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
  contentId: string
}
const DropdownCtx = React.createContext<DropdownCtxValue | null>(null)
function useDropdown() {
  const ctx = React.useContext(DropdownCtx)
  if (!ctx) throw new Error('DropdownMenu parts must be used inside <DropdownMenu>')
  return ctx
}

export interface DropdownMenuProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function DropdownMenu({ open: openProp, defaultOpen = false, onOpenChange, children }: DropdownMenuProps) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange })
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const contentId = React.useId()
  const value = React.useMemo(() => ({ open, setOpen, triggerRef, contentId }), [open, setOpen, contentId])
  return <DropdownCtx.Provider value={value}>{children}</DropdownCtx.Provider>
}

export const DropdownMenuTrigger = React.forwardRef<HTMLButtonElement, TriggerProps>(function DropdownMenuTrigger(
  { onClick, onKeyDown, ...rest },
  ref,
) {
  const { open, setOpen, triggerRef, contentId } = useDropdown()
  const { play } = useSound()
  return (
    <TriggerButton
      ref={composeRefs(triggerRef, ref)}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      data-state={open ? 'open' : 'closed'}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (!open) play('open')
        setOpen(!open)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.key === 'ArrowDown' && !open) {
          e.preventDefault()
          play('open')
          setOpen(true)
        }
      }}
      {...rest}
    />
  )
})

export const DropdownMenuContent = React.forwardRef<HTMLDivElement, MenuContentProps>(
  function DropdownMenuContent(props, ref) {
    const { open, setOpen, triggerRef, contentId } = useDropdown()
    return (
      <MenuSurface
        ref={ref}
        id={contentId}
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        insideRefs={[triggerRef]}
        {...props}
      />
    )
  },
)

export const DropdownMenuItem = MenuItem
export const DropdownMenuCheckboxItem = MenuCheckboxItem
export const DropdownMenuLabel = MenuLabel
export const DropdownMenuSeparator = MenuSeparator
export const DropdownMenuShortcut = MenuShortcut
export const DropdownMenuGroup = MenuGroup

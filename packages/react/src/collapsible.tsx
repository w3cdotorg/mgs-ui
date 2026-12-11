import * as React from 'react'
import { cn, useControllableState } from './lib/utils'
import { useSound } from './sound'

interface CollapsibleContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  contentId: string
  disabled?: boolean
}
const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null)
function useCollapsible() {
  const ctx = React.useContext(CollapsibleContext)
  if (!ctx) throw new Error('Collapsible parts must be used inside <Collapsible>')
  return ctx
}

export interface CollapsibleProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
}

export function Collapsible({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled,
  className,
  ...rest
}: CollapsibleProps) {
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange })
  const contentId = React.useId()
  return (
    <CollapsibleContext.Provider value={{ open: isOpen, setOpen, contentId, disabled }}>
      <div className={cn('mgs-collapsible', className)} data-state={isOpen ? 'open' : 'closed'} {...rest} />
    </CollapsibleContext.Provider>
  )
}

export function CollapsibleTrigger({
  className,
  onClick,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { open, setOpen, contentId, disabled } = useCollapsible()
  const { play } = useSound()
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={contentId}
      disabled={disabled}
      data-state={open ? 'open' : 'closed'}
      data-mgs-sound="cursor"
      className={cn('mgs-collapsible__trigger', className)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        setOpen(!open)
        play(open ? 'close' : 'open')
      }}
      {...rest}
    >
      <span className="mgs-collapsible__chevron" aria-hidden="true" />
      {children}
    </button>
  )
}

export function CollapsibleContent({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const { open, contentId } = useCollapsible()
  if (!open) return null
  return <div id={contentId} className={cn('mgs-collapsible__content', className)} data-state="open" {...rest} />
}

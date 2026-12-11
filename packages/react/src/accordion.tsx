import * as React from 'react'
import { cn, nextIndex } from './lib/utils'
import { useSound } from './sound'

interface AccordionContextValue {
  isOpen: (value: string) => boolean
  toggle: (value: string) => void
}
const AccordionContext = React.createContext<AccordionContextValue | null>(null)
const ItemContext = React.createContext<{
  value: string
  open: boolean
  triggerId: string
  contentId: string
  disabled?: boolean
} | null>(null)

interface AccordionBaseProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** Allow closing the open item in single mode (default true). */
  collapsible?: boolean
}
export interface AccordionSingleProps extends AccordionBaseProps {
  type?: 'single'
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}
export interface AccordionMultipleProps extends AccordionBaseProps {
  type: 'multiple'
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}
export type AccordionProps = AccordionSingleProps | AccordionMultipleProps

export function Accordion(props: AccordionProps) {
  const {
    type = 'single',
    value,
    defaultValue,
    onValueChange,
    collapsible = true,
    className,
    onKeyDown,
    ...rest
  } = props as AccordionProps & {
    value?: string | string[]
    defaultValue?: string | string[]
    onValueChange?: (v: any) => void
  }
  const toArray = (v: string | string[] | undefined): string[] =>
    v == null ? [] : Array.isArray(v) ? v : v === '' ? [] : [v]
  const [inner, setInner] = React.useState<string[]>(toArray(defaultValue))
  const openValues = value !== undefined ? toArray(value) : inner

  const toggle = React.useCallback(
    (item: string) => {
      let next: string[]
      if (type === 'multiple')
        next = openValues.includes(item) ? openValues.filter((v) => v !== item) : [...openValues, item]
      else next = openValues.includes(item) ? (collapsible ? [] : openValues) : [item]
      if (value === undefined) setInner(next)
      onValueChange?.(type === 'multiple' ? next : (next[0] ?? ''))
    },
    [type, openValues, collapsible, value, onValueChange],
  )
  const ctx = React.useMemo(() => ({ isOpen: (v: string) => openValues.includes(v), toggle }), [openValues, toggle])
  return (
    <AccordionContext.Provider value={ctx}>
      <div
        className={cn('mgs-accordion', className)}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented) return
          const triggers = Array.from(
            e.currentTarget.querySelectorAll<HTMLButtonElement>('.mgs-accordion__trigger:not(:disabled)'),
          )
          const i = triggers.indexOf(document.activeElement as HTMLButtonElement)
          if (i < 0) return
          const n = nextIndex(e.key, i, triggers.length)
          if (n < 0) return
          e.preventDefault()
          triggers[n].focus()
        }}
        {...rest}
      />
    </AccordionContext.Provider>
  )
}

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  disabled?: boolean
}

export function AccordionItem({ value, disabled, className, ...rest }: AccordionItemProps) {
  const ctx = React.useContext(AccordionContext)
  if (!ctx) throw new Error('AccordionItem must be used inside <Accordion>')
  const id = React.useId()
  const open = ctx.isOpen(value)
  return (
    <ItemContext.Provider value={{ value, open, triggerId: `${id}-t`, contentId: `${id}-c`, disabled }}>
      <div className={cn('mgs-accordion__item', className)} data-state={open ? 'open' : 'closed'} {...rest} />
    </ItemContext.Provider>
  )
}

export function AccordionTrigger({
  className,
  children,
  onClick,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const ctx = React.useContext(AccordionContext)!
  const item = React.useContext(ItemContext)
  const { play } = useSound()
  if (!item) throw new Error('AccordionTrigger must be used inside <AccordionItem>')
  return (
    <h3 className="mgs-accordion__heading">
      <button
        type="button"
        id={item.triggerId}
        aria-expanded={item.open}
        aria-controls={item.contentId}
        disabled={item.disabled}
        data-state={item.open ? 'open' : 'closed'}
        data-mgs-sound="cursor"
        className={cn('mgs-accordion__trigger', className)}
        onClick={(e) => {
          onClick?.(e)
          if (e.defaultPrevented) return
          ctx.toggle(item.value)
          play(item.open ? 'close' : 'open')
        }}
        {...rest}
      >
        <span className="mgs-accordion__label">{children}</span>
        <span className="mgs-accordion__icon" aria-hidden="true" />
      </button>
    </h3>
  )
}

export function AccordionContent({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const item = React.useContext(ItemContext)
  if (!item) throw new Error('AccordionContent must be used inside <AccordionItem>')
  if (!item.open) return null
  return (
    <div
      role="region"
      id={item.contentId}
      aria-labelledby={item.triggerId}
      className={cn('mgs-accordion__content', className)}
      {...rest}
    />
  )
}

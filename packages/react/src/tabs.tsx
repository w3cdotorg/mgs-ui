import * as React from 'react'
import { cn, nextIndex, useControllableState } from './lib/utils'
import { useSound } from './sound'

interface TabsContextValue {
  value: string
  setValue: (v: string) => void
  baseId: string
  orientation: 'horizontal' | 'vertical'
  /** Tab that takes the tab stop while no enabled tab is selected. */
  fallback: string | undefined
}
const TabsContext = React.createContext<TabsContextValue | null>(null)
function useTabs() {
  const ctx = React.useContext(TabsContext)
  if (!ctx) throw new Error('Tabs components must be used inside <Tabs>')
  return ctx
}

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
}

export function Tabs({
  value,
  defaultValue = '',
  onValueChange,
  orientation = 'horizontal',
  className,
  ...rest
}: TabsProps) {
  const [current, setCurrent] = useControllableState({ value, defaultValue, onChange: onValueChange })
  const baseId = React.useId()
  // Keep the tablist reachable by keyboard when no (enabled) tab is selected: the first enabled tab takes the tab stop.
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [fallback, setFallback] = React.useState<string | undefined>()
  React.useLayoutEffect(() => {
    const tabs = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="tab"]:not(:disabled)') ?? [])
    const next = tabs.some((t) => t.getAttribute('aria-selected') === 'true') ? undefined : tabs[0]?.dataset.value
    if (next !== fallback) setFallback(next)
  })
  const ctx = React.useMemo(
    () => ({ value: current, setValue: setCurrent, baseId, orientation, fallback }),
    [current, setCurrent, baseId, orientation, fallback],
  )
  return (
    <TabsContext.Provider value={ctx}>
      <div
        ref={rootRef}
        className={cn('mgs-tabs', orientation === 'vertical' && 'mgs-tabs--vertical', className)}
        data-orientation={orientation}
        {...rest}
      />
    </TabsContext.Provider>
  )
}

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

export function TabsList({ className, onKeyDown, ...rest }: TabsListProps) {
  const { orientation } = useTabs()
  return (
    <div
      role="tablist"
      aria-orientation={orientation}
      className={cn('mgs-tabs__list', className)}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'))
        const i = tabs.indexOf(document.activeElement as HTMLButtonElement)
        const n = nextIndex(e.key, i, tabs.length, { orientation })
        if (n < 0) return
        e.preventDefault()
        tabs[n].focus()
        tabs[n].click()
      }}
      {...rest}
    />
  )
}

export interface TabProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string
}

export function Tab({ value, className, onClick, disabled, ...rest }: TabProps) {
  const { value: current, setValue, baseId, fallback } = useTabs()
  const { play } = useSound()
  const selected = current === value
  return (
    <button
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-controls={`${baseId}-panel-${value}`}
      aria-selected={selected}
      tabIndex={selected || fallback === value ? 0 : -1}
      disabled={disabled}
      data-value={value}
      data-state={selected ? 'active' : 'inactive'}
      data-mgs-sound="cursor"
      className={cn('mgs-tabs__tab', className)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || selected) return
        setValue(value)
        play('confirm')
      }}
      {...rest}
    />
  )
}

export interface TabsPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  /** Keep the panel mounted while hidden. */
  forceMount?: boolean
}

export function TabsPanel({ value, forceMount, className, ...rest }: TabsPanelProps) {
  const { value: current, baseId } = useTabs()
  const selected = current === value
  if (!selected && !forceMount) return null
  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      hidden={!selected}
      tabIndex={0}
      className={cn('mgs-tabs__panel', className)}
      {...rest}
    />
  )
}

export const TabsTrigger = Tab
export const TabsContent = TabsPanel

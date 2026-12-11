import * as React from 'react'
import { cn, nextIndex, useControllableState } from './lib/utils'
import { useSound } from './sound'

interface RadioCtx {
  value: string | undefined
  select: (v: string) => void
  name?: string
  disabled?: boolean
  focusable: string | undefined
}
const RadioContext = React.createContext<RadioCtx | null>(null)

export interface RadioGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  name?: string
  disabled?: boolean
  orientation?: 'vertical' | 'horizontal'
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  {
    value,
    defaultValue,
    onValueChange,
    name,
    disabled,
    orientation = 'vertical',
    className,
    children,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const [current, setCurrent] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: (v) => v !== undefined && onValueChange?.(v),
  })
  const { play } = useSound()
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const [firstValue, setFirstValue] = React.useState<string | undefined>()
  React.useLayoutEffect(() => {
    const first = rootRef.current?.querySelector<HTMLElement>('[role="radio"]:not([disabled])')
    setFirstValue(first?.dataset.value)
  }, [children])

  const select = React.useCallback(
    (v: string) => {
      setCurrent(v)
      play('cursor')
    },
    [setCurrent, play],
  )

  return (
    <RadioContext.Provider value={{ value: current, select, name, disabled, focusable: current ?? firstValue }}>
      <div
        ref={(node) => {
          rootRef.current = node
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        role="radiogroup"
        aria-orientation={orientation}
        aria-disabled={disabled || undefined}
        className={cn('mgs-radio-group', orientation === 'horizontal' && 'mgs-radio-group--horizontal', className)}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          const items = Array.from(
            rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]:not([disabled])') ?? [],
          )
          const idx = items.indexOf(document.activeElement as HTMLButtonElement)
          if (idx < 0) return
          const n = nextIndex(e.key, idx, items.length, { orientation: 'both' })
          if (n < 0) return
          e.preventDefault()
          items[n].focus()
          const v = items[n].dataset.value
          if (v !== undefined) select(v)
        }}
        {...rest}
      >
        {children}
      </div>
    </RadioContext.Provider>
  )
})

export interface RadioGroupItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string
}

export const RadioGroupItem = React.forwardRef<HTMLButtonElement, RadioGroupItemProps>(function RadioGroupItem(
  { value, disabled, className, children, onClick, ...rest },
  ref,
) {
  const ctx = React.useContext(RadioContext)
  const checked = ctx?.value === value
  const isDisabled = disabled || ctx?.disabled
  const control = (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={checked}
      data-state={checked ? 'checked' : 'unchecked'}
      data-value={value}
      data-mgs-sound="cursor"
      disabled={isDisabled}
      tabIndex={ctx?.focusable === value ? 0 : -1}
      className={cn('mgs-radio', className)}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx?.select(value)
      }}
      {...rest}
    >
      <span className="mgs-radio__dot" aria-hidden="true" />
      {children != null && <span className="mgs-radio__label">{children}</span>}
    </button>
  )
  return (
    <>
      {control}
      {ctx?.name && checked && <input type="hidden" name={ctx.name} value={value} />}
    </>
  )
})

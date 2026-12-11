import * as React from 'react'
import { Calendar, type CalendarProps } from './calendar'
import { cn, Portal, useEscape, useFloating, useOutsideClick } from './lib/utils'
import { useSound } from './sound'

export interface DatePickerProps extends Pick<CalendarProps, 'min' | 'max' | 'weekStartsOn' | 'locale'> {
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (date: Date) => void
  placeholder?: string
  /** Intl date format options for the trigger label. */
  formatOptions?: Intl.DateTimeFormatOptions
  disabled?: boolean
  id?: string
  className?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}

export function DatePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  placeholder = 'Select date',
  formatOptions = { year: 'numeric', month: 'short', day: '2-digit' },
  disabled,
  locale = 'en-US',
  min,
  max,
  weekStartsOn,
  id,
  className,
  ...aria
}: DatePickerProps) {
  const { play } = useSound()
  const [open, setOpen] = React.useState(false)
  const [inner, setInner] = React.useState<Date | null>(defaultValue)
  const value = valueProp !== undefined ? valueProp : inner
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const popRef = React.useRef<HTMLDivElement>(null)
  const { style, update } = useFloating(triggerRef, popRef, open, { side: 'bottom', align: 'start' })
  // The popover mounts one render after `open` (inside the Portal): position it as soon as it exists.
  const setPopNode = React.useCallback(
    (node: HTMLDivElement | null) => {
      popRef.current = node
      if (node) update()
    },
    [update],
  )
  const dialogId = React.useId()

  const close = (restoreFocus = true) => {
    setOpen(false)
    play('close')
    if (restoreFocus) triggerRef.current?.focus()
  }
  useOutsideClick([triggerRef, popRef], () => close(false), open)
  useEscape(() => close(), open)

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={cn('mgs-date-picker__trigger', !value && 'is-placeholder', className)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        disabled={disabled}
        data-mgs-sound="cursor"
        onClick={() => {
          setOpen((o) => !o)
          play(open ? 'close' : 'open')
        }}
        {...aria}
      >
        <span className="mgs-date-picker__icon" aria-hidden="true" />
        <span className="mgs-date-picker__value">
          {value ? new Intl.DateTimeFormat(locale, formatOptions).format(value) : placeholder}
        </span>
      </button>
      {open && (
        <Portal anchor={triggerRef}>
          <div
            ref={setPopNode}
            id={dialogId}
            role="dialog"
            aria-modal="false"
            aria-label="Choose date"
            className="mgs-date-picker__popover"
            style={style}
          >
            <Calendar
              autoFocus
              selected={value}
              defaultMonth={value ?? undefined}
              locale={locale}
              min={min}
              max={max}
              weekStartsOn={weekStartsOn}
              onSelect={(d) => {
                if (valueProp === undefined) setInner(d)
                onValueChange?.(d)
                setOpen(false)
                triggerRef.current?.focus()
              }}
            />
          </div>
        </Portal>
      )}
    </>
  )
}

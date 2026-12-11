import * as React from 'react'
import { cn } from './lib/utils'
import { useSound } from './sound'

export function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
export function isSameDay(a: Date | null | undefined, b: Date | null | undefined) {
  return (
    !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  )
}
function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}
function addMonths(d: Date, n: number) {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last))
}

export interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect' | 'defaultValue'> {
  selected?: Date | null
  defaultSelected?: Date | null
  onSelect?: (date: Date) => void
  /** Month shown initially (default: selected or today). */
  defaultMonth?: Date
  min?: Date
  max?: Date
  /** 0 = Sunday, 1 = Monday (default). */
  weekStartsOn?: 0 | 1
  locale?: string
  /** Focus the active day on mount. */
  autoFocus?: boolean
}

export function Calendar({
  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  defaultMonth,
  min,
  max,
  weekStartsOn = 1,
  locale = 'en-US',
  autoFocus,
  className,
  ...rest
}: CalendarProps) {
  const { play } = useSound()
  const [innerSelected, setInnerSelected] = React.useState<Date | null>(defaultSelected)
  const selected = selectedProp !== undefined ? selectedProp : innerSelected
  const today = startOfDay(new Date())
  const [focused, setFocused] = React.useState<Date>(() => startOfDay(selected ?? defaultMonth ?? today))
  const gridRef = React.useRef<HTMLTableElement>(null)
  const shouldFocus = React.useRef(!!autoFocus)

  const minD = min ? startOfDay(min) : null
  const maxD = max ? startOfDay(max) : null
  const disabled = (d: Date) => (minD && d < minD) || (maxD && d > maxD) || false
  const clamp = (d: Date) => (minD && d < minD ? minD : maxD && d > maxD ? maxD : d)

  React.useEffect(() => {
    if (!shouldFocus.current) return
    shouldFocus.current = false
    gridRef.current?.querySelector<HTMLButtonElement>('[data-focused="true"]')?.focus()
  }, [focused])

  const monthStart = new Date(focused.getFullYear(), focused.getMonth(), 1)
  const offset = (monthStart.getDay() - weekStartsOn + 7) % 7
  const gridStart = addDays(monthStart, -offset)
  const weeks: Date[][] = []
  for (let w = 0; w < 6; w++) weeks.push(Array.from({ length: 7 }, (_, i) => addDays(gridStart, w * 7 + i)))

  const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  const weekdays = Array.from({ length: 7 }, (_, i) => weekdayFmt.format(addDays(gridStart, i)))
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(monthStart)
  const fullFmt = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })

  const moveTo = (d: Date) => {
    shouldFocus.current = true
    setFocused(clamp(d))
    play('cursor')
  }
  const select = (d: Date) => {
    if (disabled(d)) {
      play('error')
      return
    }
    if (selectedProp === undefined) setInnerSelected(d)
    // Picking a day of a neighbouring month re-lays the grid out: keep keyboard focus on that day.
    if (d.getMonth() !== focused.getMonth()) shouldFocus.current = true
    setFocused(d)
    play('confirm')
    onSelect?.(d)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => addMonths(focused, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, e.shiftKey ? 12 : 1),
      Home: () => addDays(focused, -((focused.getDay() - weekStartsOn + 7) % 7)),
      End: () => addDays(focused, 6 - ((focused.getDay() - weekStartsOn + 7) % 7)),
    }
    if (map[e.key]) {
      e.preventDefault()
      moveTo(map[e.key]())
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      select(focused)
    }
  }

  const prevDisabled = !!minD && new Date(focused.getFullYear(), focused.getMonth(), 0) < minD
  const nextDisabled = !!maxD && new Date(focused.getFullYear(), focused.getMonth() + 1, 1) > maxD
  const labelId = React.useId()

  return (
    <div className={cn('mgs-calendar', className)} {...rest}>
      <div className="mgs-calendar__header">
        <button
          type="button"
          className="mgs-calendar__nav"
          aria-label="Previous month"
          disabled={prevDisabled}
          onClick={() => setFocused(clamp(addMonths(focused, -1)))}
          data-mgs-sound="cursor"
        >
          ◀
        </button>
        <div className="mgs-calendar__month" id={labelId} aria-live="polite">
          {monthLabel}
        </div>
        <button
          type="button"
          className="mgs-calendar__nav"
          aria-label="Next month"
          disabled={nextDisabled}
          onClick={() => setFocused(clamp(addMonths(focused, 1)))}
          data-mgs-sound="cursor"
        >
          ▶
        </button>
      </div>
      <table ref={gridRef} role="grid" aria-labelledby={labelId} className="mgs-calendar__grid" onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {weekdays.map((w) => (
              <th key={w} scope="col" className="mgs-calendar__weekday" abbr={w}>
                {w.slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((d) => {
                const outside = d.getMonth() !== focused.getMonth()
                const isSel = isSameDay(d, selected)
                const isFocused = isSameDay(d, focused)
                const isDisabled = disabled(d)
                return (
                  <td key={d.getTime()} role="gridcell" aria-selected={isSel}>
                    <button
                      type="button"
                      tabIndex={isFocused ? 0 : -1}
                      data-focused={isFocused}
                      aria-label={fullFmt.format(d)}
                      aria-disabled={isDisabled || undefined}
                      aria-current={isSameDay(d, today) ? 'date' : undefined}
                      className={cn(
                        'mgs-calendar__day',
                        outside && 'is-outside',
                        isSel && 'is-selected',
                        isSameDay(d, today) && 'is-today',
                        isDisabled && 'is-disabled',
                      )}
                      onClick={() => select(d)}
                      onFocus={() => {
                        // Not for days of a neighbouring month: switching month on pointer-down would move
                        // the pressed button away before its click fires. The click handler follows instead.
                        if (!isFocused && !outside) setFocused(d)
                      }}
                    >
                      {d.getDate()}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

import * as React from 'react'
import { cn, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface SliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** Fired when the user releases the thumb or commits with the keyboard. */
  onValueCommit?: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  /** Number of tick marks drawn on the track (0 = none). */
  ticks?: number
  /** Show the numeric value next to the track. */
  showValue?: boolean
  name?: string
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    disabled,
    ticks = 0,
    showValue,
    name,
    className,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    ...rest
  },
  ref,
) {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? min,
    onChange: onValueChange,
  })
  const trackRef = React.useRef<HTMLDivElement>(null)
  const { play } = useSound()
  const pct = max === min ? 0 : ((current - min) / (max - min)) * 100

  const snap = (raw: number) => {
    const stepped = Math.round((raw - min) / step) * step + min
    const decimals = (String(step).split('.')[1] ?? '').length
    return clamp(Number(stepped.toFixed(decimals)), min, max)
  }
  const set = (v: number) => {
    const next = snap(v)
    if (next !== current) play('cursor')
    setCurrent(next)
    return next
  }
  const fromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return current
    return set(min + ((clientX - rect.left) / rect.width) * (max - min))
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    const big = Math.max(step, (max - min) / 10)
    const map: Record<string, number> = {
      ArrowRight: current + step,
      ArrowUp: current + step,
      ArrowLeft: current - step,
      ArrowDown: current - step,
      PageUp: current + big,
      PageDown: current - big,
      Home: min,
      End: max,
    }
    if (!(e.key in map)) return
    e.preventDefault()
    const next = set(map[e.key])
    onValueCommit?.(next)
  }

  return (
    <div
      ref={ref}
      className={cn('mgs-slider', disabled && 'mgs-slider--disabled', className)}
      data-disabled={disabled || undefined}
      {...rest}
    >
      <div
        ref={trackRef}
        className="mgs-slider__track"
        onPointerDown={(e) => {
          if (disabled) return
          ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
          fromPointer(e.clientX)
          ;(e.currentTarget.querySelector('[role="slider"]') as HTMLElement | null)?.focus()
        }}
        onPointerMove={(e) => {
          if (disabled || !(e.currentTarget as HTMLElement).hasPointerCapture?.(e.pointerId)) return
          fromPointer(e.clientX)
        }}
        onPointerUp={(e) => {
          if (disabled) return
          const next = fromPointer(e.clientX)
          onValueCommit?.(next)
        }}
      >
        <div className="mgs-slider__range" style={{ width: `${pct}%` }} />
        {ticks > 1 && (
          <div className="mgs-slider__ticks" aria-hidden="true">
            {Array.from({ length: ticks }, (_, i) => (
              <span key={i} style={{ left: `${(i / (ticks - 1)) * 100}%` }} />
            ))}
          </div>
        )}
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={current}
          aria-disabled={disabled || undefined}
          aria-orientation="horizontal"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          className="mgs-slider__thumb"
          style={{ left: `${pct}%` }}
          onKeyDown={onKeyDown}
        />
      </div>
      {showValue && <output className="mgs-slider__value">{current}</output>}
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  )
})

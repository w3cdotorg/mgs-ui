import * as React from 'react'
import { cn, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface InputOTPProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Number of character slots. */
  length?: number
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called once every slot is filled. */
  onComplete?: (value: string) => void
  /** Allowed characters (default: digits). */
  pattern?: RegExp
  /** Slot indexes after which a separator is drawn (e.g. [2] → "123.45"). */
  separators?: number[]
  /** Separator glyph. */
  separator?: React.ReactNode
  disabled?: boolean
  name?: string
  'aria-label'?: string
}

/**
 * One-time-code style entry made of character slots, backed by a single
 * native input (so paste, autofill and screen readers just work).
 */
export const InputOTP = React.forwardRef<HTMLInputElement, InputOTPProps>(function InputOTP(
  {
    length = 6,
    value,
    defaultValue = '',
    onValueChange,
    onComplete,
    pattern = /\d/,
    separators = [],
    separator = '-',
    disabled,
    name,
    className,
    'aria-label': ariaLabel = 'One-time code',
    ...rest
  },
  ref,
) {
  const [current, setCurrent] = useControllableState({ value, defaultValue, onChange: onValueChange })
  const [focused, setFocused] = React.useState(false)
  const { play } = useSound()
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  const sanitize = (raw: string) =>
    raw
      .split('')
      .filter((c) => pattern.test(c))
      .join('')
      .slice(0, length)

  const slots = Array.from({ length }, (_, i) => current[i] ?? '')
  const activeIndex = Math.min(current.length, length - 1)

  return (
    <div
      className={cn('mgs-otp', focused && 'mgs-otp--focused', disabled && 'mgs-otp--disabled', className)}
      onClick={() => inputRef.current?.focus()}
      {...rest}
    >
      <input
        ref={(node) => {
          inputRef.current = node
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        className="mgs-otp__input"
        inputMode={pattern.source === '\\d' ? 'numeric' : 'text'}
        autoComplete="one-time-code"
        aria-label={ariaLabel}
        name={name}
        disabled={disabled}
        value={current}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const next = sanitize(e.target.value)
          if (next !== current) play(next.length > current.length ? 'type' : 'cursor')
          setCurrent(next)
          if (next.length === length && current.length !== length) onComplete?.(next)
        }}
      />
      {slots.map((ch, i) => (
        <React.Fragment key={i}>
          <span
            aria-hidden="true"
            className={cn(
              'mgs-otp__slot',
              ch && 'mgs-otp__slot--filled',
              focused && i === activeIndex && 'mgs-otp__slot--active',
            )}
          >
            {ch}
            {focused && i === activeIndex && !ch && <span className="mgs-otp__caret" />}
          </span>
          {separators.includes(i) && i < length - 1 && (
            <span aria-hidden="true" className="mgs-otp__separator">
              {separator}
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  )
})

export interface FrequencyInputProps extends Omit<InputOTPProps, 'length' | 'separators' | 'separator' | 'pattern'> {
  /** Digits before the decimal point (default 3). */
  integerDigits?: number
  /** Digits after the decimal point (default 2). */
  decimalDigits?: number
  /** Show the "MHz" unit (default true). */
  unit?: React.ReactNode
}

/**
 * Codec-style radio frequency entry, e.g. "140.85".
 * `value` / `onValueChange` use the formatted string with the dot; partial values have no dot until the decimals start.
 */
export const FrequencyInput = React.forwardRef<HTMLInputElement, FrequencyInputProps>(function FrequencyInput(
  {
    integerDigits = 3,
    decimalDigits = 2,
    unit = 'MHz',
    value,
    defaultValue,
    onValueChange,
    onComplete,
    className,
    'aria-label': ariaLabel = 'Frequency',
    ...rest
  },
  ref,
) {
  const strip = (v?: string) => (v === undefined ? undefined : v.replace(/\D/g, ''))
  const format = (digits: string) =>
    digits.length > integerDigits ? `${digits.slice(0, integerDigits)}.${digits.slice(integerDigits)}` : digits
  return (
    <div className={cn('mgs-frequency', className)}>
      <InputOTP
        ref={ref}
        length={integerDigits + decimalDigits}
        separators={[integerDigits - 1]}
        separator="."
        value={strip(value)}
        defaultValue={strip(defaultValue)}
        onValueChange={onValueChange && ((d) => onValueChange(format(d)))}
        onComplete={onComplete && ((d) => onComplete(format(d)))}
        aria-label={ariaLabel}
        className="mgs-otp--frequency"
        {...rest}
      />
      {unit && <span className="mgs-frequency__unit">{unit}</span>}
    </div>
  )
})

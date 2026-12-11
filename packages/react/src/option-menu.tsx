import * as React from 'react'
import { cn, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface OptionMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Filled title bar ("Option"). */
  title?: React.ReactNode
  children?: React.ReactNode
}

const ROW = '[data-mgs-option-row]'

function rowTarget(row: Element): HTMLElement | null {
  if (row.matches('button')) return row as HTMLElement
  return (
    row.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]') ??
    row.querySelector<HTMLElement>('[role="radio"]')
  )
}

/**
 * Options screen: a title bar and a column of rows. Up / Down move between rows;
 * Left / Right change the value of an `OptionRow`.
 */
export function OptionMenu({ title, className, children, onKeyDown, ...rest }: OptionMenuProps) {
  const { play } = useSound()
  const titleId = React.useId()
  return (
    // The group only routes Up / Down between its rows; the rows themselves are the controls.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="group"
      aria-labelledby={title != null ? titleId : undefined}
      className={cn('mgs-option-menu', className)}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return
        const rows = Array.from(e.currentTarget.querySelectorAll(ROW)).filter(
          (r) => !r.matches('[aria-disabled="true"],:disabled'),
        )
        const at = rows.findIndex((r) => r.contains(document.activeElement))
        if (at < 0 || rows.length === 0) return
        e.preventDefault()
        const next = (at + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length
        rowTarget(rows[next])?.focus()
        play('cursor')
      }}
      {...rest}
    >
      {title != null && (
        <div className="mgs-option-menu__title" id={titleId}>
          {title}
        </div>
      )}
      <div className="mgs-option-menu__rows">{children}</div>
    </div>
  )
}

export type OptionChoice = string | { value: string; label: React.ReactNode }

export interface OptionRowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Option name, drawn inside the hexagon. */
  label: React.ReactNode
  /** Two or more values. The first sits on the left, the others on the right. */
  options: OptionChoice[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
}

/** One setting: hexagonal caption flanked by its values; the chosen value is boxed and wired to it. */
export function OptionRow({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  disabled,
  className,
  ...rest
}: OptionRowProps) {
  const { play } = useSound()
  const labelId = React.useId()
  const choices = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? choices[0]?.value ?? '',
    onChange: onValueChange,
  })
  const index = Math.max(
    0,
    choices.findIndex((c) => c.value === current),
  )
  const refs = React.useRef<Array<HTMLSpanElement | null>>([])

  const choose = (i: number, focus = true) => {
    if (disabled) return
    const c = choices[i]
    if (!c) return
    if (c.value !== current) play(i > index ? 'toggleOn' : 'toggleOff')
    setCurrent(c.value)
    if (focus) refs.current[i]?.focus()
  }

  const renderChoice = (i: number) => {
    const c = choices[i]
    const checked = i === index
    return (
      <span
        key={c.value}
        ref={(el) => {
          refs.current[i] = el
        }}
        role="radio"
        aria-checked={checked}
        aria-disabled={disabled || undefined}
        tabIndex={checked && !disabled ? 0 : -1}
        className={cn('mgs-option-row__value', checked && 'is-checked')}
        onClick={() => choose(i)}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            choose(i)
          }
        }}
      >
        {c.label}
      </span>
    )
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelId}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-mgs-option-row=""
      className={cn('mgs-option-row', index === 0 ? 'is-left' : 'is-right', disabled && 'is-disabled', className)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          const n = (index + (e.key === 'ArrowRight' ? 1 : -1) + choices.length) % choices.length
          choose(n)
        }
      }}
      {...rest}
    >
      <div className="mgs-option-row__side mgs-option-row__side--left">
        {choices.length > 0 && renderChoice(0)}
        <span className="mgs-option-row__wire" aria-hidden="true" />
      </div>
      <div className="mgs-option-row__hex">
        <span className="mgs-option-row__label" id={labelId}>
          {label}
        </span>
      </div>
      <div className="mgs-option-row__side mgs-option-row__side--right">
        <span className="mgs-option-row__wire" aria-hidden="true" />
        {choices.slice(1).map((_, i) => renderChoice(i + 1))}
      </div>
    </div>
  )
}

export interface OptionActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Draw the boxed variant (e.g. EXIT). */
  boxed?: boolean
}

/** Plain action row of an OptionMenu (Screen, Key config, Exit...). */
export const OptionAction = React.forwardRef<HTMLButtonElement, OptionActionProps>(function OptionAction(
  { boxed, className, onClick, type = 'button', ...rest },
  ref,
) {
  const { play } = useSound()
  return (
    <button
      ref={ref}
      type={type}
      data-mgs-option-row=""
      data-mgs-sound="cursor"
      className={cn('mgs-option-action', boxed && 'mgs-option-action--boxed', className)}
      onClick={(e) => {
        play('confirm')
        onClick?.(e)
      }}
      {...rest}
    />
  )
})

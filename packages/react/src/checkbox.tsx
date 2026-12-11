import * as React from 'react'
import { cn, useControllableState } from './lib/utils'
import { useSound } from './sound'

export type CheckedState = boolean | 'indeterminate'

export interface CheckboxProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'value' | 'defaultChecked'
> {
  checked?: CheckedState
  defaultChecked?: CheckedState
  onCheckedChange?: (checked: CheckedState) => void
  /** Submitted in forms via a hidden input when set. */
  name?: string
  value?: string
}

export const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  { checked, defaultChecked = false, onCheckedChange, name, value = 'on', disabled, className, onClick, ...rest },
  ref,
) {
  const [state, setState] = useControllableState<CheckedState>({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  })
  const { play } = useSound()
  return (
    <>
      <button
        ref={ref}
        type="button"
        role="checkbox"
        aria-checked={state === 'indeterminate' ? 'mixed' : state}
        data-state={state === 'indeterminate' ? 'indeterminate' : state ? 'checked' : 'unchecked'}
        data-mgs-sound="cursor"
        disabled={disabled}
        className={cn('mgs-checkbox', className)}
        onClick={(e) => {
          onClick?.(e)
          if (e.defaultPrevented) return
          const next = state === 'indeterminate' ? true : !state
          setState(next)
          play(next ? 'toggleOn' : 'toggleOff')
        }}
        {...rest}
      >
        <span className="mgs-checkbox__mark" aria-hidden="true" />
      </button>
      {name && state === true && <input type="hidden" name={name} value={value} />}
    </>
  )
})

import * as React from 'react'
import { cn, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface SwitchProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'value' | 'defaultChecked'
> {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  /** Text labels drawn inside the track. */
  onLabel?: string
  offLabel?: string
  name?: string
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    onLabel = 'ON',
    offLabel = 'OFF',
    name,
    className,
    onClick,
    ...rest
  },
  ref,
) {
  const [on, setOn] = useControllableState({ value: checked, defaultValue: defaultChecked, onChange: onCheckedChange })
  const { play } = useSound()
  return (
    <>
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={on}
        data-state={on ? 'checked' : 'unchecked'}
        data-mgs-sound="cursor"
        className={cn('mgs-switch', className)}
        onClick={(e) => {
          onClick?.(e)
          if (e.defaultPrevented) return
          // Play before toggling so enabling sound via this switch is still audible next time.
          play(on ? 'toggleOff' : 'toggleOn')
          setOn(!on)
        }}
        {...rest}
      >
        <span className="mgs-switch__text mgs-switch__text--on" aria-hidden="true">
          {onLabel}
        </span>
        <span className="mgs-switch__text mgs-switch__text--off" aria-hidden="true">
          {offLabel}
        </span>
        <span className="mgs-switch__thumb" aria-hidden="true" />
      </button>
      {name && <input type="hidden" name={name} value={on ? 'on' : 'off'} />}
    </>
  )
})

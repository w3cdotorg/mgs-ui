import * as React from 'react'
import { cn, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface ToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  size?: 'sm' | 'md'
}

export const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  { pressed, defaultPressed = false, onPressedChange, size = 'md', className, onClick, ...rest },
  ref,
) {
  const [on, setOn] = useControllableState({ value: pressed, defaultValue: defaultPressed, onChange: onPressedChange })
  const { play } = useSound()
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={on}
      data-state={on ? 'on' : 'off'}
      data-mgs-sound="cursor"
      className={cn('mgs-toggle', `mgs-toggle--${size}`, className)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        setOn(!on)
        play(on ? 'toggleOff' : 'toggleOn')
      }}
      {...rest}
    />
  )
})

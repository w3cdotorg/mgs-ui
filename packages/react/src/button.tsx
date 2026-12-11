import * as React from 'react'
import { cn } from './lib/utils'
import { useSound } from './sound'

export type ButtonVariant = 'default' | 'primary' | 'ghost' | 'danger' | 'outline'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Do not play the confirm sound on click. */
  silent?: boolean
  /** Show the blinking selection cursor before the label. */
  cursor?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'default', size = 'md', silent, cursor, className, onClick, type = 'button', children, ...rest },
  ref,
) {
  const { play } = useSound()
  return (
    <button
      ref={ref}
      type={type}
      data-mgs-sound="cursor"
      className={cn(
        'mgs-button',
        `mgs-button--${variant}`,
        `mgs-button--${size}`,
        cursor && 'mgs-button--cursor',
        className,
      )}
      onClick={(e) => {
        if (!silent) play(variant === 'danger' ? 'cancel' : 'confirm')
        onClick?.(e)
      }}
      {...rest}
    >
      {children}
    </button>
  )
})

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
}

export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { orientation = 'horizontal', className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      aria-orientation={orientation}
      className={cn('mgs-button-group', orientation === 'vertical' && 'mgs-button-group--vertical', className)}
      {...rest}
    />
  )
})

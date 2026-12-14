import * as React from 'react'
import { ChoiceList, type ChoiceOption } from './choice-list'
import { cn } from './lib/utils'

export interface GameOverProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'onSelect'> {
  /** Headline (default "Game over"). */
  title?: React.ReactNode
  /** Smaller line under the headline, e.g. the cause. */
  subtitle?: React.ReactNode
  /** Actions (default Continue / Exit). */
  options?: ChoiceOption[]
  /** Highlighted action (controlled). */
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Enter, Space or click on an action. */
  onSelect?: (id: string) => void
  /** Extra content between the headline and the actions, e.g. a results list. */
  children?: React.ReactNode
}

const DEFAULT_OPTIONS: ChoiceOption[] = [
  { id: 'continue', label: 'Continue' },
  { id: 'exit', label: 'Exit' },
]

/**
 * End-of-mission screen: a headline over a line of actions. The look follows the era: an
 * outlined slanted headline (mgs1), a plain results layout (mgs2), widely spaced letters over a
 * dark band (mgs3).
 */
export const GameOver = React.forwardRef<HTMLDivElement, GameOverProps>(function GameOver(
  {
    title = 'Game over',
    subtitle,
    options = DEFAULT_OPTIONS,
    value,
    defaultValue,
    onValueChange,
    onSelect,
    className,
    children,
    ...rest
  },
  ref,
) {
  const titleId = React.useId()
  return (
    <div ref={ref} role="group" aria-labelledby={titleId} className={cn('mgs-game-over', className)} {...rest}>
      <div className="mgs-game-over__head">
        <h2 className="mgs-game-over__title" id={titleId}>
          {title}
        </h2>
        {subtitle != null && <p className="mgs-game-over__subtitle">{subtitle}</p>}
      </div>
      {children != null && <div className="mgs-game-over__body">{children}</div>}
      <ChoiceList
        className="mgs-game-over__options"
        aria-labelledby={titleId}
        orientation="both"
        options={options}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        onSelect={onSelect}
      />
    </div>
  )
})

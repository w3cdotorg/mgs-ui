import * as React from 'react'
import { cn } from './lib/utils'
import { useSound } from './sound'

export interface TitleScreenProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Small line above the title. */
  kicker?: React.ReactNode
  /** Your own title: text or artwork. Wrap a part in `<em>` to tint it (e.g. a numeral). */
  title: React.ReactNode
  /** Second line of the title, set under it (spaced caps, in a bar in MGS1). */
  subtitle?: React.ReactNode
  /** Blinking call to action (default "Press start button"). */
  prompt?: React.ReactNode
  /** Small print at the bottom. */
  footer?: React.ReactNode
  /** Called on click, Enter or Space on the prompt. Without it the prompt is plain text. */
  onStart?: () => void
}

/**
 * Attract screen: a title over a backdrop of scrolling "data" lines, with a blinking prompt.
 * The title is set in the title lettering of the era: slanted in MGS1, tall and condensed in MGS2
 * and MGS3 (`--mgs-font-title`, `--mgs-font-title-sub`, `--mgs-font-kicker`). Use it for your own
 * title, not to reproduce the games' logos. The backdrop is drawn entirely with CSS gradients:
 * scrolling data lines in MGS1 and MGS2, a camouflage pattern in MGS3.
 */
export const TitleScreen = React.forwardRef<HTMLDivElement, TitleScreenProps>(function TitleScreen(
  { kicker, title, subtitle, prompt = 'Press start button', footer, onStart, className, children, ...rest },
  ref,
) {
  const { play } = useSound()
  return (
    <div ref={ref} className={cn('mgs-title-screen', className)} {...rest}>
      <div className="mgs-title-screen__backdrop" aria-hidden="true">
        <span className="mgs-title-screen__lines mgs-title-screen__lines--a" />
        <span className="mgs-title-screen__lines mgs-title-screen__lines--b" />
        <span className="mgs-title-screen__box mgs-title-screen__box--a" />
        <span className="mgs-title-screen__box mgs-title-screen__box--b" />
        <span className="mgs-title-screen__box mgs-title-screen__box--c" />
      </div>
      <div className="mgs-title-screen__content">
        {kicker != null && <div className="mgs-title-screen__kicker">{kicker}</div>}
        <div className="mgs-title-screen__title">{title}</div>
        {subtitle != null && <div className="mgs-title-screen__subtitle">{subtitle}</div>}
        {children}
      </div>
      {onStart ? (
        <button
          type="button"
          className="mgs-title-screen__prompt"
          onClick={() => {
            play('confirm')
            onStart()
          }}
        >
          {prompt}
        </button>
      ) : (
        <div className="mgs-title-screen__prompt">{prompt}</div>
      )}
      {footer != null && <div className="mgs-title-screen__footer">{footer}</div>}
    </div>
  )
})

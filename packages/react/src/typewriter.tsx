import * as React from 'react'
import { cn } from './lib/utils'
import { useSound } from './sound'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export interface TypewriterProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Full text to reveal. */
  text: string
  /** Milliseconds per character (default 32). */
  speed?: number
  /** Delay before starting, in ms. */
  delay?: number
  /** Called once the whole text is visible (typed or skipped). */
  onDone?: () => void
  /** Play the 'type' blip while revealing (throttled). Default true. */
  sound?: boolean
  /** Show a blinking caret while typing. Default true. */
  caret?: boolean
  /** Allow Enter / click to reveal everything at once. Default true. */
  skippable?: boolean
}

/** Reveals text character by character. The full text is always exposed to assistive tech. */
export function Typewriter({
  text,
  speed = 32,
  delay = 0,
  onDone,
  sound = true,
  caret = true,
  skippable = true,
  className,
  onClick,
  onKeyDown,
  ...rest
}: TypewriterProps) {
  const [count, setCount] = React.useState(() => (prefersReducedMotion() ? text.length : 0))
  const { play } = useSound()
  const doneRef = React.useRef(onDone)
  doneRef.current = onDone
  const lastBlip = React.useRef(0)

  React.useEffect(() => {
    if (prefersReducedMotion()) {
      setCount(text.length)
      return
    }
    setCount(0)
    let i = 0
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      i += 1
      setCount(i)
      if (sound && text[i - 1] && text[i - 1] !== ' ') {
        const now = Date.now()
        if (now - lastBlip.current > 60) {
          lastBlip.current = now
          play('type')
        }
      }
      if (i < text.length) timer = setTimeout(tick, speed)
    }
    timer = setTimeout(tick, delay + speed)
    return () => clearTimeout(timer)
  }, [text, speed, delay, sound, play])

  const done = count >= text.length
  const firedFor = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (done && firedFor.current !== text) {
      firedFor.current = text
      doneRef.current?.()
    }
  }, [done, text])

  const skip = () => {
    if (skippable && !done) setCount(text.length)
  }

  return (
    // Skippable text, not a control: it stays plain text for assistive tech (which already
    // gets the full line) and only takes a temporary tab stop while it is still typing.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <span
      className={cn('mgs-typewriter', done && 'is-done', className)}
      tabIndex={skippable && !done ? 0 : undefined}
      onClick={(e) => {
        skip()
        onClick?.(e)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (!done) e.preventDefault()
          skip()
        }
        onKeyDown?.(e)
      }}
      {...rest}
    >
      <span className="mgs-sr-only">{text}</span>
      <span className="mgs-typewriter__visible" aria-hidden="true">
        {text.slice(0, count)}
        {caret && !done && <span className="mgs-typewriter__caret" />}
      </span>
    </span>
  )
}

export interface SubtitleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Speaker callsign shown before the line. */
  speaker?: React.ReactNode
  /** Line to reveal. When omitted, children are rendered as-is. */
  text?: string
  speed?: number
  onDone?: () => void
  sound?: boolean
}

/** A subtitle line (speaker + typed text) in a polite live region. */
export function Subtitle({ speaker, text, speed, onDone, sound, className, children, ...rest }: SubtitleProps) {
  return (
    <div className={cn('mgs-subtitle', className)} aria-live="polite" {...rest}>
      {speaker != null && <span className="mgs-subtitle__speaker">{speaker}</span>}
      <span className="mgs-subtitle__text">
        {text != null ? <Typewriter key={text} text={text} speed={speed} onDone={onDone} sound={sound} /> : children}
      </span>
    </div>
  )
}

import * as React from 'react'
import { cn } from './lib/utils'
import { useSound } from './sound'

export type AlertMode = 'alert' | 'evasion' | 'caution' | 'clear'

export interface AlertStatusProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  mode: AlertMode
  /** Countdown start in seconds. Restarts when mode or seconds change. */
  seconds?: number
  /** Controlled remaining time in seconds (disables the internal countdown). */
  remaining?: number
  /** Called when the internal countdown reaches 0. */
  onExpire?: () => void
  /** Play the alert stinger when entering 'alert' (default true). */
  sound?: boolean
  /** Custom label (defaults to the mode name). */
  label?: React.ReactNode
}

/** Original exclamation marker (a tall block "!" in a burst frame). */
export function AlertMark({ className, ...rest }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 48" className={cn('mgs-alert-mark', className)} aria-hidden="true" focusable="false" {...rest}>
      <path className="mgs-alert-mark__burst" d="M20 1l5 8 9-3-2 9 7 5-7 5 2 9-9-3-5 8-5-8-9 3 2-9-7-5 7-5-2-9 9 3z" />
      <path className="mgs-alert-mark__bang" d="M16.5 9h7l-1.4 21h-4.2zM17 34h6v6h-6z" />
    </svg>
  )
}

function format(s: number) {
  const clamped = Math.max(0, s)
  const whole = Math.floor(clamped)
  const cs = Math.floor((clamped - whole) * 100)
  return `${String(whole).padStart(2, '0')}.${String(cs).padStart(2, '0')}`
}

/** HUD status banner with countdown: ALERT / EVASION / CAUTION / CLEAR. */
export function AlertStatus({
  mode,
  seconds = 99.99,
  remaining: remainingProp,
  onExpire,
  sound = true,
  label,
  className,
  ...rest
}: AlertStatusProps) {
  const { play } = useSound()
  const [inner, setInner] = React.useState(seconds)
  const expireRef = React.useRef(onExpire)
  expireRef.current = onExpire
  const prevMode = React.useRef<AlertMode | null>(null)

  React.useEffect(() => {
    if (sound && mode === 'alert' && prevMode.current !== null && prevMode.current !== 'alert') play('alert')
    prevMode.current = mode
  }, [mode, sound, play])

  React.useEffect(() => {
    setInner(seconds)
    if (remainingProp !== undefined || mode === 'clear') return
    const start = performance.now()
    let expired = false
    const id = setInterval(() => {
      const left = seconds - (performance.now() - start) / 1000
      setInner(Math.max(0, left))
      if (left <= 0 && !expired) {
        expired = true
        clearInterval(id)
        expireRef.current?.()
      }
    }, 50)
    return () => clearInterval(id)
  }, [mode, seconds, remainingProp])

  const remaining = remainingProp ?? inner
  const text = label ?? mode

  return (
    <div className={cn('mgs-alert-status', `mgs-alert-status--${mode}`, className)} role="status" {...rest}>
      {mode === 'alert' && <AlertMark />}
      <span className="mgs-alert-status__label">{text}</span>
      {mode !== 'clear' && (
        <span className="mgs-alert-status__timer" aria-label={`${Math.ceil(remaining)} seconds`}>
          {format(remaining)}
        </span>
      )}
    </div>
  )
}

import * as React from 'react'
import { cn } from './lib/utils'
import { useSound } from './sound'

/** Original generic head-and-shoulders outline. Deliberately featureless. */
export function DefaultSilhouette({ variant = 0 }: { variant?: 0 | 1 }) {
  return (
    <svg className="mgs-codec-portrait__silhouette" viewBox="0 0 100 120" aria-hidden="true" focusable="false">
      {variant === 0 ? (
        <path d="M50 18c-13 0-21 10-21 24 0 10 4 19 10 24l-2 8c-15 4-27 12-29 26v20h84v-20c-2-14-14-22-29-26l-2-8c6-5 10-14 10-24 0-14-8-24-21-24z" />
      ) : (
        <path d="M50 22c-12 0-19 9-19 21 0 9 3 17 8 22l-1 9c-16 3-28 12-30 26v20h84v-20c-2-14-14-23-30-26l-1-9c5-5 8-13 8-22 0-12-7-21-19-21zM30 40c3-14 12-22 20-22s17 8 20 22c-6-6-13-8-20-8s-14 2-20 8z" />
      )}
    </svg>
  )
}

export interface CodecPortraitProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Callsign shown under the frame. */
  name?: React.ReactNode
  /** Custom portrait (image, svg...). Falls back to an abstract silhouette. */
  portrait?: React.ReactNode
  /** Highlighted while this side is talking. */
  speaking?: boolean
  /** Heavy static, no picture. */
  noSignal?: boolean
  /** Silhouette variant for the default portrait. */
  variant?: 0 | 1
}

/** Portrait frame with CSS-only static / flicker. */
export function CodecPortrait({
  name,
  portrait,
  speaking,
  noSignal,
  variant = 0,
  className,
  ...rest
}: CodecPortraitProps) {
  return (
    <div
      className={cn('mgs-codec-portrait', speaking && 'is-speaking', noSignal && 'is-no-signal', className)}
      {...rest}
    >
      <div className="mgs-codec-portrait__frame">
        {!noSignal && (portrait ?? <DefaultSilhouette variant={variant} />)}
        <span className="mgs-codec-portrait__static" aria-hidden="true" />
        {noSignal && <span className="mgs-codec-portrait__nosignal">No signal</span>}
      </div>
      {name != null && <div className="mgs-codec-portrait__name">{name}</div>}
    </div>
  )
}

export interface CodecParty {
  name: React.ReactNode
  portrait?: React.ReactNode
}

export type CodecStatus = 'ringing' | 'connected' | 'idle'

export interface CodecProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Frequency, e.g. 140.85 or "140.85". */
  frequency: number | string
  left?: CodecParty
  /** Second party. Omit for a single-portrait call (the MGS3 layout expects one portrait). */
  right?: CodecParty
  /** Which side is talking. */
  speaker?: 'left' | 'right' | null
  status?: CodecStatus
  /** Signal strength, 0..5 (default 5 when connected). */
  signal?: number
  /** Play ring / open sounds on status change (default true). */
  sound?: boolean
  /** Draw the names under the portraits (they are always exposed to assistive tech). Default false. */
  showNames?: boolean
  /** Small pager caption under the left portrait, e.g. "02/04". */
  pager?: React.ReactNode
  /** Subtitle area content (e.g. <Subtitle/> or <Typewriter/>). */
  children?: React.ReactNode
}

const SIGNAL_ROWS = 8
/** The two top rows are the unlit header of the meter; signal fills the rows below. */
const SIGNAL_LIVE_ROWS = 6

/**
 * Radio-call screen: portraits, tuner (signal bars + frequency readout) and subtitles.
 * The layout follows the active theme: twin tall portraits around a framed tuner (mgs1),
 * bracketed portraits with a separate subtitle box (mgs2), or a single portrait over a
 * meter band (mgs3).
 */
export function Codec({
  frequency,
  left,
  right,
  speaker = null,
  status = 'connected',
  signal,
  sound = true,
  showNames = false,
  pager,
  className,
  children,
  ...rest
}: CodecProps) {
  const { play } = useSound()
  const prev = React.useRef<CodecStatus | null>(null)

  React.useEffect(() => {
    if (!sound) return
    if (status === 'ringing') {
      play('codecRing')
      const id = setInterval(() => play('codecRing'), 1400)
      return () => clearInterval(id)
    }
    if (status === 'connected' && prev.current !== null && prev.current !== 'connected') play('codecOpen')
  }, [status, sound, play])
  React.useEffect(() => {
    prev.current = status
  }, [status])

  const freq = typeof frequency === 'number' ? frequency.toFixed(2) : frequency
  const bars = Math.max(0, Math.min(5, signal ?? (status === 'connected' ? 5 : status === 'ringing' ? 3 : 0)))
  const lit = Math.round((bars / 5) * SIGNAL_LIVE_ROWS)
  const connected = status === 'connected'
  // In single-portrait calls the missing side is simply not rendered.
  const single = right === undefined && left !== undefined

  return (
    <div
      className={cn(
        'mgs-codec',
        `mgs-codec--${status}`,
        single && 'mgs-codec--single',
        showNames && 'mgs-codec--names',
        className,
      )}
      role="group"
      aria-label={`Codec ${freq}`}
      {...rest}
    >
      <div className="mgs-codec__screen">
        <div className="mgs-codec__party mgs-codec__left">
          <CodecPortrait
            name={left?.name}
            portrait={left?.portrait}
            speaking={connected && speaker === 'left'}
            noSignal={!left}
            variant={0}
          />
          {pager != null && (
            <div className="mgs-codec__pager">
              <span aria-hidden="true">◄</span> {pager} <span aria-hidden="true">►</span>
            </div>
          )}
        </div>
        <div className="mgs-codec__center">
          <div className={cn('mgs-codec__ptt', connected && speaker != null && 'is-on')}>PTT</div>
          <div className="mgs-codec__tuner">
            <div className="mgs-codec__signal" aria-label={`Signal ${bars} of 5`} role="img">
              {Array.from({ length: SIGNAL_ROWS }, (_, i) => (
                <span key={i} className={cn('mgs-codec__bar', SIGNAL_ROWS - i <= lit && 'is-on')} />
              ))}
            </div>
            <div className="mgs-codec__freq">
              <span className="mgs-codec__freq-ghost" aria-hidden="true">
                {freq.replace(/\d/g, '8')}
              </span>
              <span className="mgs-codec__freq-value" aria-live="polite">
                {freq}
              </span>
            </div>
          </div>
          <div className="mgs-codec__meter" aria-hidden="true" />
          <div className="mgs-codec__memory">Memory</div>
          <div className="mgs-codec__captions" aria-hidden="true">
            <span>▼Mem.</span>
            <span className="mgs-codec__caption-send">◄Send</span>
            <span>◄ Tune ►</span>
          </div>
          <div className="mgs-codec__state">
            {status === 'ringing' ? (
              <span className="mgs-codec__call">Call</span>
            ) : status === 'idle' ? (
              'Standby'
            ) : (
              'Connected'
            )}
          </div>
        </div>
        {!single && (
          <div className="mgs-codec__party mgs-codec__right">
            <CodecPortrait
              name={right?.name}
              portrait={right?.portrait}
              speaking={connected && speaker === 'right'}
              noSignal={!right || status === 'ringing'}
              variant={1}
            />
          </div>
        )}
      </div>
      {children != null && <div className="mgs-codec__subtitles">{children}</div>}
    </div>
  )
}

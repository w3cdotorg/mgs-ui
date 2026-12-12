import * as React from 'react'
import { cn } from './lib/utils'

export interface PanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Title strip rendered at the top of the panel. */
  title?: React.ReactNode
  /** Tighter inner padding. */
  compact?: boolean
  /** No inner padding. */
  flush?: boolean
  /** Lighter surface. */
  raised?: boolean
  /** Accent glow around the frame. */
  glow?: boolean
  /** Red frame (alert state). */
  danger?: boolean
  /** Hide the scanline overlay. */
  clean?: boolean
  /** Force corner brackets (on by default in the MGS3 theme). */
  brackets?: boolean
}

/** The base window of the kit. Every other surface builds on it. */
export const Panel = React.forwardRef<HTMLDivElement, PanelProps>(function Panel(
  { title, compact, flush, raised, glow, danger, clean, brackets, className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'mgs-panel',
        compact && 'mgs-panel--compact',
        flush && 'mgs-panel--flush',
        raised && 'mgs-panel--raised',
        glow && 'mgs-panel--glow',
        danger && 'mgs-panel--danger',
        clean && 'mgs-panel--clean',
        brackets && 'mgs-panel--brackets',
        className,
      )}
      {...rest}
    >
      <span className="mgs-panel__brackets" aria-hidden="true" />
      {title != null && <div className="mgs-panel__title">{title}</div>}
      {children}
    </div>
  )
})

export type MgsTheme = 'mgs1' | 'mgs2' | 'mgs3'

export const MGS_THEMES: ReadonlyArray<{ value: MgsTheme; label: string; year: number; description: string }> = [
  {
    value: 'mgs1',
    label: 'Metal Gear Solid',
    year: 1998,
    description: "PS1 · mint-on-black codec, the game's pixel caps, 7-segment readouts",
  },
  {
    value: 'mgs2',
    label: 'MGS2: Sons of Liberty',
    year: 2001,
    description: 'PS2 · steel-teal frames, translucent chamfered panels',
  },
  {
    value: 'mgs3',
    label: 'MGS3: Snake Eater',
    year: 2004,
    description: 'PS2 · olive drab field viewer, cream selection bars',
  },
]

export interface ThemeRootProps extends React.HTMLAttributes<HTMLDivElement> {
  theme?: MgsTheme
  /** Full-screen CRT scanlines overlay. */
  crt?: boolean
}

/** Applies the base layer and an era theme to its subtree. */
export const ThemeRoot = React.forwardRef<HTMLDivElement, ThemeRootProps>(function ThemeRoot(
  { theme = 'mgs1', crt, className, ...rest },
  ref,
) {
  return <div ref={ref} data-mgs-theme={theme} className={cn('mgs-root', crt && 'mgs-crt', className)} {...rest} />
})

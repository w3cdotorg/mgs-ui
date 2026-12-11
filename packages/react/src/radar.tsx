import * as React from 'react'
import { cn } from './lib/utils'

export type RadarEnemyState = 'patrol' | 'alert' | 'caution'

export interface RadarEnemy {
  id?: string | number
  /** Position relative to the player, in world units (+x right, +y down). */
  x: number
  y: number
  /** Facing in degrees (0 = up / north, clockwise). */
  angle?: number
  state?: RadarEnemyState
  /** Draw a vision cone (default true). */
  cone?: boolean
}

export interface RadarProps extends Omit<React.SVGProps<SVGSVGElement>, 'ref'> {
  enemies?: RadarEnemy[]
  /** World units from center to edge (default 100). */
  range?: number
  /** Pixel size (default 220). */
  size?: number
  /** Player facing in degrees. */
  facing?: number
  /** Radar disabled: shows static and a JAMMING label. */
  jammed?: boolean
  /** Show the rotating sweep line (default true). */
  sweep?: boolean
  /** Accessible label. */
  label?: string
}

function conePath(cx: number, cy: number, angle: number, length: number, spread: number) {
  const toXY = (deg: number) => {
    const r = ((deg - 90) * Math.PI) / 180
    return [cx + Math.cos(r) * length, cy + Math.sin(r) * length]
  }
  const [x1, y1] = toXY(angle - spread)
  const [x2, y2] = toXY(angle + spread)
  return `M${cx} ${cy}L${x1.toFixed(2)} ${y1.toFixed(2)}A${length} ${length} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z`
}

/** Top-down minimap with enemy markers and vision cones. */
export function Radar({
  enemies = [],
  range = 100,
  size = 220,
  facing = 0,
  jammed = false,
  sweep = true,
  label = 'Radar',
  className,
  ...rest
}: RadarProps) {
  const half = 50
  const scale = half / range
  const visible = enemies.filter((e) => Math.abs(e.x) <= range && Math.abs(e.y) <= range)
  const alerts = visible.filter((e) => e.state === 'alert').length
  const desc = jammed ? 'Radar jammed' : `${visible.length} contacts${alerts ? `, ${alerts} on alert` : ''}`

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={`${label}: ${desc}`}
      className={cn('mgs-radar', jammed && 'is-jammed', className)}
      {...rest}
    >
      <rect className="mgs-radar__bg" x="0" y="0" width="100" height="100" />
      <g className="mgs-radar__grid">
        {[12.5, 25, 37.5, 62.5, 75, 87.5].map((p) => (
          <React.Fragment key={p}>
            <line x1={p} y1="0" x2={p} y2="100" />
            <line x1="0" y1={p} x2="100" y2={p} />
          </React.Fragment>
        ))}
        <line className="mgs-radar__axis" x1="50" y1="0" x2="50" y2="100" />
        <line className="mgs-radar__axis" x1="0" y1="50" x2="100" y2="50" />
      </g>
      {jammed ? (
        <g className="mgs-radar__jam">
          <rect className="mgs-radar__noise" x="0" y="0" width="100" height="100" />
          <text x="50" y="53" textAnchor="middle" className="mgs-radar__jam-text">
            JAMMING
          </text>
        </g>
      ) : (
        <>
          {sweep && (
            <g className="mgs-radar__sweep">
              <path d="M50 50L50 0A50 50 0 0 1 85.36 14.64Z" />
            </g>
          )}
          {visible.map((e, i) => {
            const cx = half + e.x * scale
            const cy = half + e.y * scale
            const state = e.state ?? 'patrol'
            return (
              <g key={e.id ?? i} className={cn('mgs-radar__enemy', `is-${state}`)}>
                {e.cone !== false && (
                  <path className="mgs-radar__cone" d={conePath(cx, cy, e.angle ?? 0, state === 'alert' ? 22 : 16, 28)} />
                )}
                <rect x={cx - 2} y={cy - 2} width="4" height="4" className="mgs-radar__dot" />
              </g>
            )
          })}
          <g className="mgs-radar__player" transform={`rotate(${facing} 50 50)`}>
            <path d="M50 45L54 54L50 52L46 54Z" />
          </g>
        </>
      )}
      <rect className="mgs-radar__frame" x="0.5" y="0.5" width="99" height="99" />
    </svg>
  )
}

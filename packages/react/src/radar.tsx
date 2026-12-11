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
  /** Show a rotating sweep line (default false). */
  sweep?: boolean
  /**
   * Room outline drawn as a wireframe: a list of polylines, each a list of [x, y]
   * points in world units relative to the player. Defaults to a sample floor plan;
   * pass [] for an empty radar.
   */
  walls?: ReadonlyArray<ReadonlyArray<readonly [number, number]>>
  /** Draw the faint background grid (default true). */
  grid?: boolean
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

/** Sample floor plan: a room, a corridor going east and a side passage. */
export const RADAR_SAMPLE_WALLS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [
    [-70, -55],
    [20, -55],
    [20, -20],
    [95, -20],
  ],
  [
    [95, 15],
    [20, 15],
    [20, 60],
    [-25, 60],
    [-25, 95],
  ],
  [
    [-60, 95],
    [-60, 60],
    [-70, 60],
    [-70, -55],
  ],
  [
    [45, -95],
    [45, -55],
  ],
  [
    [70, -95],
    [70, -20],
  ],
  [
    [-40, -25],
    [-10, -25],
    [-10, 5],
    [-40, 5],
    [-40, -25],
  ],
]

/** Top-down soliton-style minimap: wireframe walls, enemy markers and vision cones. */
export function Radar({
  enemies = [],
  range = 100,
  size = 220,
  facing = 0,
  jammed = false,
  sweep = false,
  walls = RADAR_SAMPLE_WALLS,
  grid = true,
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
      {grid && (
        <g className="mgs-radar__grid">
          {[25, 50, 75].map((p) => (
            <React.Fragment key={p}>
              <line x1={p} y1="0" x2={p} y2="100" />
              <line x1="0" y1={p} x2="100" y2={p} />
            </React.Fragment>
          ))}
        </g>
      )}
      {jammed ? (
        <g className="mgs-radar__jam">
          <rect className="mgs-radar__noise" x="0" y="0" width="100" height="100" />
          <text x="50" y="53" textAnchor="middle" className="mgs-radar__jam-text">
            JAMMING
          </text>
        </g>
      ) : (
        <>
          <g className="mgs-radar__walls">
            {walls.map((line, i) => (
              <polyline key={i} points={line.map(([x, y]) => `${half + x * scale},${half + y * scale}`).join(' ')} />
            ))}
          </g>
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
                  <path
                    className="mgs-radar__cone"
                    d={conePath(cx, cy, e.angle ?? 0, state === 'alert' ? 22 : 16, 28)}
                  />
                )}
                <circle cx={cx} cy={cy} r="2.2" className="mgs-radar__dot" />
              </g>
            )
          })}
          <g className="mgs-radar__player" transform={`rotate(${facing} 50 50)`}>
            <path className="mgs-radar__player-cone" d="M50 50L44 36A16 16 0 0 1 56 36Z" />
            <circle cx="50" cy="50" r="2.4" />
          </g>
        </>
      )}
      <rect className="mgs-radar__frame" x="0.5" y="0.5" width="99" height="99" />
    </svg>
  )
}

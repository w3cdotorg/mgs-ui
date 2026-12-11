import * as React from 'react'
import { cn } from './lib/utils'

export interface ChartSeries {
  name: string
  values: number[]
  /** CSS color (default: theme accent palette). */
  color?: string
}

export interface ChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  type?: 'bar' | 'line' | 'sparkline'
  labels?: string[]
  series: ChartSeries[]
  /** Accessible title (required for screen readers). */
  title: string
  description?: string
  /** Chart height in px (default 220). The width always follows the container. */
  height?: number
  /** Fixed y max (default: data max, rounded up). */
  max?: number
  showGrid?: boolean
  showLegend?: boolean
  /** Formats values in the tooltip and hidden table. */
  format?: (value: number) => string
}

const PALETTE = [
  'var(--mgs-accent)',
  'var(--mgs-warning)',
  'var(--mgs-info)',
  'var(--mgs-danger)',
  'var(--mgs-success)',
]

function niceMax(v: number) {
  if (v <= 0) return 1
  const mag = 10 ** Math.floor(Math.log10(v))
  const n = v / mag
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag
}

/** Dependency-free SVG chart: bar, line or sparkline. */
export function Chart({
  type = 'bar',
  labels = [],
  series,
  title,
  description,
  height = 220,
  max,
  showGrid = true,
  showLegend,
  format = (v) => String(v),
  className,
  ...rest
}: ChartProps) {
  const id = React.useId()
  const [hover, setHover] = React.useState<number | null>(null)
  const spark = type === 'sparkline'
  // Responsive: the viewBox follows the measured container width, so text and strokes
  // keep their size instead of scaling with the chart. 600 is the unmeasured fallback (SSR).
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const [measured, setMeasured] = React.useState(0)
  React.useLayoutEffect(() => {
    const node = wrapRef.current
    if (!node || spark) return
    const read = () => {
      const w = Math.round(node.getBoundingClientRect().width)
      if (w > 0) setMeasured((prev) => (prev === w ? prev : w))
    }
    read()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(read)
    ro.observe(node)
    return () => ro.disconnect()
  }, [spark])
  const count = Math.max(labels.length, ...series.map((s) => s.values.length))
  const dataMax = Math.max(0, ...series.flatMap((s) => s.values))
  const yMax = max ?? (spark ? dataMax || 1 : niceMax(dataMax))
  const W = spark ? 120 : Math.max(160, measured || 600)
  const H = spark ? 32 : height
  const pad = spark ? { t: 2, r: 2, b: 2, l: 2 } : { t: 12, r: 12, b: 28, l: 40 }
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b
  const y = (v: number) => pad.t + ih - (Math.max(0, v) / yMax) * ih
  const colorOf = (i: number) => series[i].color ?? PALETTE[i % PALETTE.length]
  const showLeg = showLegend ?? series.length > 1
  const ticks = spark ? [] : [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax)

  const xLine = (i: number) => pad.l + (count <= 1 ? iw / 2 : (i / (count - 1)) * iw)
  const band = iw / Math.max(1, count)
  const barW = (band * 0.7) / Math.max(1, series.length)
  // Thin out x labels when they would collide on narrow charts.
  const labelRoom = type === 'bar' ? band : iw / Math.max(1, count - 1)
  const longest = Math.max(1, ...labels.map((l) => l.length))
  const labelStep = Math.max(1, Math.ceil((longest * 7.5 + 8) / Math.max(1, labelRoom)))

  return (
    <div ref={wrapRef} className={cn('mgs-chart', spark && 'mgs-chart--sparkline', className)} {...rest}>
      <svg
        className="mgs-chart__svg"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        role="img"
        aria-labelledby={`${id}-title${description ? ` ${id}-desc` : ''}`}
        onMouseLeave={() => setHover(null)}
        style={{ height: H }}
      >
        <title id={`${id}-title`}>{title}</title>
        {description && <desc id={`${id}-desc`}>{description}</desc>}
        {showGrid &&
          ticks.map((t) => (
            <g key={t} className="mgs-chart__grid">
              <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} />
              <text x={pad.l - 6} y={y(t)} dy="0.32em" textAnchor="end" className="mgs-chart__tick">
                {format(Math.round(t * 100) / 100)}
              </text>
            </g>
          ))}
        {!spark && <line className="mgs-chart__axis" x1={pad.l} x2={W - pad.r} y1={pad.t + ih} y2={pad.t + ih} />}
        {!spark &&
          labels.map((l, i) =>
            i % labelStep !== 0 ? null : (
              <text
                key={i}
                className="mgs-chart__label"
                x={type === 'bar' ? pad.l + band * i + band / 2 : xLine(i)}
                y={H - 8}
                textAnchor="middle"
              >
                {l}
              </text>
            ),
          )}
        {type === 'bar'
          ? series.map((s, si) =>
              s.values.map((v, i) => (
                <rect
                  key={`${si}-${i}`}
                  className={cn('mgs-chart__bar', hover === i && 'is-hover')}
                  x={pad.l + band * i + band * 0.15 + barW * si}
                  y={y(v)}
                  width={Math.max(1, barW - 2)}
                  height={pad.t + ih - y(v)}
                  fill={colorOf(si)}
                  onMouseEnter={() => setHover(i)}
                />
              )),
            )
          : series.map((s, si) => {
              const pts = s.values.map((v, i) => `${xLine(i)},${y(v)}`).join(' ')
              return (
                <g key={si} className="mgs-chart__series">
                  {!spark && (
                    <polygon
                      className="mgs-chart__area"
                      points={`${xLine(0)},${pad.t + ih} ${pts} ${xLine(s.values.length - 1)},${pad.t + ih}`}
                      fill={colorOf(si)}
                    />
                  )}
                  <polyline
                    className="mgs-chart__line"
                    points={pts}
                    stroke={colorOf(si)}
                    vectorEffect="non-scaling-stroke"
                  />
                  {!spark &&
                    s.values.map((v, i) => (
                      <rect
                        key={i}
                        className={cn('mgs-chart__point', hover === i && 'is-hover')}
                        x={xLine(i) - 3}
                        y={y(v) - 3}
                        width={6}
                        height={6}
                        fill={colorOf(si)}
                      />
                    ))}
                </g>
              )
            })}
        {type === 'line' &&
          Array.from({ length: count }, (_, i) => (
            <rect
              key={i}
              className="mgs-chart__hit"
              x={xLine(i) - iw / Math.max(1, count - 1) / 2}
              y={pad.t}
              width={iw / Math.max(1, count - 1)}
              height={ih}
              onMouseEnter={() => setHover(i)}
            />
          ))}
        {hover != null && type === 'line' && (
          <line className="mgs-chart__crosshair" x1={xLine(hover)} x2={xLine(hover)} y1={pad.t} y2={pad.t + ih} />
        )}
      </svg>
      {hover != null && !spark && (
        <div className="mgs-chart__tooltip" aria-hidden="true">
          <span className="mgs-chart__tooltip-label">{labels[hover] ?? `#${hover + 1}`}</span>
          {series.map((s, si) => (
            <span key={si} className="mgs-chart__tooltip-row">
              <i style={{ background: colorOf(si) }} />
              {s.name}: {s.values[hover] != null ? format(s.values[hover]) : '—'}
            </span>
          ))}
        </div>
      )}
      {showLeg && !spark && (
        <ul className="mgs-chart__legend">
          {series.map((s, si) => (
            <li key={si}>
              <i style={{ background: colorOf(si) }} aria-hidden="true" />
              {s.name}
            </li>
          ))}
        </ul>
      )}
      {/* A table ignores height/overflow, so the visually hidden box must be a wrapper. */}
      <div className="mgs-sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Label</th>
              {series.map((s) => (
                <th key={s.name} scope="col">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: count }, (_, i) => (
              <tr key={i}>
                <th scope="row">{labels[i] ?? i + 1}</th>
                {series.map((s) => (
                  <td key={s.name}>{s.values[i] != null ? format(s.values[i]) : ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

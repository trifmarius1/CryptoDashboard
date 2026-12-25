import { useId, useMemo, useRef, useState } from 'react'
import type { ChartPoint, Currency } from '../types/market'
import { formatChartTime, formatPct, formatPrice, formatTooltipTime } from '../utils/format'

interface InteractiveAreaChartProps {
  points: ChartPoint[]
  currency: Currency
  eurRate: number
  timeframe: '24H' | '7D' | '30D' | '90D' | '1Y' | '5Y'
  loading?: boolean
  height?: number
  isIndexPoints?: boolean
}

export function InteractiveAreaChart({
  points,
  currency,
  eurRate,
  timeframe,
  loading = false,
  height = 310,
  isIndexPoints = false,
}: InteractiveAreaChartProps) {
  const gradId = useId().replace(/:/g, '')
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const width = 760
  const pad = { top: 18, right: 16, bottom: 32, left: 68 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  const stats = useMemo(() => {
    if (points.length < 2) return null
    const first = points[0].price
    const last = points[points.length - 1].price
    let min = Infinity
    let max = -Infinity
    for (const p of points) {
      if (p.price < min) min = p.price
      if (p.price > max) max = p.price
    }
    const spread = max - min || max * 0.01 || 1
    const yMin = min - spread * 0.08
    const yMax = max + spread * 0.08
    const isUp = last >= first
    const pctChange = first > 0 ? ((last - first) / first) * 100 : 0

    const coords = points.map((pt, i) => {
      const x = pad.left + (i / (points.length - 1)) * plotW
      const y = pad.top + (1 - (pt.price - yMin) / (yMax - yMin)) * plotH
      return { x, y, pt }
    })

    const linePath = coords
      .map((c, i) => (i === 0 ? 'M' : 'L') + c.x.toFixed(1) + ',' + c.y.toFixed(1))
      .join(' ')

    const areaPath =
      linePath +
      ' L' +
      coords[coords.length - 1].x.toFixed(1) +
      ',' +
      (pad.top + plotH).toFixed(1) +
      ' L' +
      coords[0].x.toFixed(1) +
      ',' +
      (pad.top + plotH).toFixed(1) +
      ' Z'

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const val = yMax - t * (yMax - yMin)
      const y = pad.top + t * plotH
      return { val, y }
    })

    const xTickIndices = [
      0,
      Math.floor((points.length - 1) * 0.25),
      Math.floor((points.length - 1) * 0.5),
      Math.floor((points.length - 1) * 0.75),
      points.length - 1,
    ]

    return {
      first,
      last,
      min,
      max,
      isUp,
      pctChange,
      coords,
      linePath,
      areaPath,
      yTicks,
      xTickIndices,
    }
  }, [points, plotW, plotH, pad.left, pad.top])

  const formatVal = (v: number) =>
    isIndexPoints
      ? v.toLocaleString('en-US', { maximumFractionDigits: 1 })
      : formatPrice(v, currency, eurRate)

  const handlePointerMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!stats || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const relX = ((e.clientX - rect.left) / rect.width) * width
    const clamped = Math.max(pad.left, Math.min(pad.left + plotW, relX))
    const ratio = (clamped - pad.left) / plotW
    const idx = Math.round(ratio * (stats.coords.length - 1))
    setHoverIdx(Math.max(0, Math.min(stats.coords.length - 1, idx)))
  }

  if (loading || !stats) {
    return (
      <div
        className="skeleton w-full rounded-xl"
        style={{ height: height + 'px' }}
        aria-label="Loading chart"
      />
    )
  }

  const strokeColor = stats.isUp ? '#10B981' : '#F43F5E'
  const hovered = hoverIdx !== null ? stats.coords[hoverIdx] : null
  const hoverPctFromStart =
    hovered && stats.first > 0 ? ((hovered.pt.price - stats.first) / stats.first) * 100 : 0

  return (
    <div className="relative w-full select-none">
      {/* Floating Hover Tooltip */}
      {hovered && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 px-3 py-2 shadow-lg backdrop-blur-md"
          style={{
            left: hovered.x > width * 0.62 ? 'auto' : '76px',
            right: hovered.x > width * 0.62 ? '20px' : 'auto',
          }}
        >
          <div className="text-[11px] font-medium text-[var(--text-muted)]">
            {formatTooltipTime(hovered.pt.time, timeframe === '24H' || timeframe === '7D')}
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-mono-num text-sm font-bold text-[var(--text-primary)]">
              {formatVal(hovered.pt.price)}
            </span>
            <span
              className={
                'font-mono-num text-[11px] font-semibold ' +
                (hoverPctFromStart >= 0 ? 'text-emerald-500' : 'text-rose-500')
              }
            >
              {formatPct(hoverPctFromStart)}
            </span>
          </div>
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox={'0 0 ' + width + ' ' + height}
        className="w-full h-auto overflow-visible cursor-crosshair"
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setHoverIdx(null)}
        role="img"
        aria-label="Interactive price trend chart"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.26" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal dashed gridlines & Y labels */}
        {stats.yTicks.map((tick, idx) => (
          <g key={idx}>
            <line
              x1={pad.left}
              y1={tick.y}
              x2={width - pad.right}
              y2={tick.y}
              stroke="currentColor"
              className="text-[var(--border-hairline)]"
              strokeDasharray="3 4"
              strokeWidth="1"
            />
            <text
              x={pad.left - 10}
              y={tick.y + 4}
              textAnchor="end"
              className="fill-[var(--text-muted)] text-[10px] font-mono-num"
            >
              {formatVal(tick.val)}
            </text>
          </g>
        ))}

        {/* X axis time labels */}
        {stats.xTickIndices.map((ptIdx, idx) => {
          const c = stats.coords[ptIdx]
          if (!c) return null
          return (
            <text
              key={idx}
              x={c.x}
              y={height - 8}
              textAnchor={idx === 0 ? 'start' : idx === stats.xTickIndices.length - 1 ? 'end' : 'middle'}
              className="fill-[var(--text-muted)] text-[10px] font-mono-num"
            >
              {formatChartTime(c.pt.time, timeframe)}
            </text>
          )
        })}

        {/* Area fill */}
        <path d={stats.areaPath} fill={'url(#' + gradId + ')'} />

        {/* Price line */}
        <path
          d={stats.linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hover crosshair */}
        {hovered && (
          <g>
            <line
              x1={hovered.x}
              y1={pad.top}
              x2={hovered.x}
              y2={pad.top + plotH}
              stroke={strokeColor}
              strokeOpacity="0.45"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
            <circle
              cx={hovered.x}
              cy={hovered.y}
              r="5"
              fill={strokeColor}
              stroke="var(--bg-surface)"
              strokeWidth="2.5"
            />
          </g>
        )}
      </svg>
    </div>
  )
}

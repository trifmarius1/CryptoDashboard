import clsx from 'clsx'

/** Classic Crypto Fear & Greed zones (0–100). */
const ZONES = [
  {
    key: 'ef',
    label: 'Extreme Fear',
    from: 0,
    to: 24,
    color: '#ef4444',
    meaning: 'People are panicking. This is a mood of fear — not a buy or sell order.',
  },
  {
    key: 'f',
    label: 'Fear',
    from: 25,
    to: 44,
    color: '#f97316',
    meaning: 'The crowd is worried. Prices may already include that caution.',
  },
  {
    key: 'n',
    label: 'Neutral',
    from: 45,
    to: 55,
    color: '#eab308',
    meaning: 'The crowd is not clearly fearful or greedy. Mood is mixed.',
  },
  {
    key: 'g',
    label: 'Greed',
    from: 56,
    to: 74,
    color: '#84cc16',
    meaning: 'Traders are confident and buying. Crowded optimism can reverse quickly.',
  },
  {
    key: 'eg',
    label: 'Extreme Greed',
    from: 75,
    to: 100,
    color: '#22c55e',
    meaning: 'Euphoria. The crowd is very sure of itself — that has often faded fast.',
  },
] as const

function zoneFor(value: number) {
  const v = Math.min(100, Math.max(0, value))
  return ZONES.find((z) => v >= z.from && v <= z.to) ?? ZONES[2]
}

interface Props {
  value: number
  className?: string
  /** Kept for call-site compatibility; the meter is fluid. */
  size?: number
}

/**
 * Live market-mood meter for the Fear & Greed index.
 * A 0–100 score on a fear→greed track — not a pie (the index is one number, not slices).
 */
export function FearGreedPie({ value, className }: Props) {
  const score = Number.isFinite(value) ? Math.round(Math.min(100, Math.max(0, value))) : 0
  const zone = zoneFor(score)
  const markerPct = `${score}%`

  return (
    <div
      className={clsx(
        'min-w-0 rounded-2xl bg-surface-elevated/50 p-3 ring-1 ring-border/60 sm:p-4',
        className,
      )}
    >
      <div className="flex min-w-0 flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
            Market mood right now
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span
              className="font-mono text-4xl font-bold tabular-nums leading-none tracking-tight sm:text-5xl"
              style={{ color: zone.color }}
            >
              {score}
            </span>
            <span className="font-display text-xl font-semibold text-text sm:text-2xl">
              {zone.label}
            </span>
          </div>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-text-secondary">{zone.meaning}</p>
      </div>

      <div className="mt-5 min-w-0">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
          <span style={{ color: '#ef4444' }}>Fear</span>
          <span className="font-medium normal-case tracking-normal text-muted">
            0 = panic · 100 = euphoria
          </span>
          <span style={{ color: '#22c55e' }}>Greed</span>
        </div>

        <div className="relative mx-3 pt-8 sm:mx-4">
          <div
            role="img"
            aria-label={`Fear and Greed index ${score}, ${zone.label}. Zero is extreme fear, one hundred is extreme greed.`}
            className="relative"
          >
            <div
              className="pointer-events-none absolute -top-8 z-10 -translate-x-1/2"
              style={{ left: markerPct }}
            >
              <div
                className="rounded-full px-2.5 py-0.5 font-mono text-sm font-bold tabular-nums text-ink shadow-md"
                style={{ background: zone.color }}
              >
                {score}
              </div>
            </div>
            <div
              className="h-3.5 w-full overflow-hidden rounded-full ring-1 ring-black/40"
              style={{
                background:
                  'linear-gradient(90deg, #ef4444 0%, #f97316 25%, #eab308 50%, #84cc16 75%, #22c55e 100%)',
              }}
            />
            <div
              className="absolute top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-text ring-2 ring-surface"
              style={{ left: markerPct, boxShadow: `0 0 0 3px ${zone.color}` }}
              aria-hidden
            />
          </div>

          <div className="mt-1.5 flex justify-between font-mono text-[10px] tabular-nums text-muted">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
        {ZONES.map((z) => {
          const active = zone.key === z.key
          return (
            <li
              key={z.key}
              className={clsx(
                'min-w-0 rounded-xl px-2 py-1.5 text-center text-[11px] leading-tight ring-1',
                active
                  ? 'font-semibold text-ink'
                  : 'bg-white/[0.03] font-medium text-muted ring-border/50',
              )}
              style={
                active
                  ? { background: z.color, boxShadow: `0 0 16px ${z.color}55` }
                  : undefined
              }
            >
              <span className="block truncate">{z.label}</span>
              <span
                className={clsx(
                  'mt-0.5 block font-mono tabular-nums text-[10px]',
                  active ? 'text-ink/80' : 'opacity-80',
                )}
              >
                {z.from}–{z.to}
              </span>
            </li>
          )
        })}
      </ul>

      <p className="mt-3 text-[11px] leading-relaxed text-muted sm:text-xs">
        This is a <strong className="font-semibold text-text-secondary">mood score</strong> from
        news and market data — not a price forecast and not financial advice. The chart below
        shows how that mood moved over time.
      </p>
    </div>
  )
}

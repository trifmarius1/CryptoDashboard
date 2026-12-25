import { useMemo, useState } from 'react'
import { CalendarClock, Info, Landmark, Sparkles } from 'lucide-react'
import type { ChartPoint, Currency, FearGreedData, SpxSnapshot, SpxTimeframe } from '../types/market'
import { formatPct } from '../utils/format'
import { InteractiveAreaChart } from './InteractiveAreaChart'

interface MacroCyclesViewProps {
  spx: SpxSnapshot | null
  fng: FearGreedData | null
  currency: Currency
  eurRate: number
}

const SPX_TIMEFRAMES: SpxTimeframe[] = ['30D', '90D', '1Y', '5Y']

const SHEMITAH_MILESTONES = [
  { year: '2001', event: 'Dot-com unwind & Sept 2001 shock', drawdown: '-36%' },
  { year: '2008', event: 'Global Financial Crisis (Lehman)', drawdown: '-56%' },
  { year: '2015', event: 'China devaluation & global equity selloff', drawdown: '-14%' },
  { year: '2022', event: 'Fed rate-hike cycle & crypto winter', drawdown: '-25%' },
  { year: '2028–2029', event: 'Next scheduled 7-year sabbatical window', drawdown: 'Upcoming' },
]

const HALVING_TIMELINE = [
  { cycle: '3rd Halving', date: 'May 2020', reward: '6.25 BTC', status: 'Completed' },
  { cycle: '4th Halving', date: 'April 2024', reward: '3.125 BTC', status: 'Current Cycle' },
  { cycle: '5th Halving', date: 'Est. April 2028', reward: '1.5625 BTC', status: 'Upcoming' },
]

export function MacroCyclesView({ spx, fng, currency, eurRate }: MacroCyclesViewProps) {
  const [spxTf, setSpxTf] = useState<SpxTimeframe>('1Y')

  const spxPoints: ChartPoint[] = useMemo(() => {
    if (!spx || spx.daily.length === 0) return []
    const countMap: Record<SpxTimeframe, number> = {
      '30D': 22,
      '90D': 65,
      '1Y': 252,
      '5Y': 1260,
    }
    const slice = spx.daily.slice(-countMap[spxTf])
    return slice.map((d) => ({
      time: d.time,
      price: d.close,
      high: d.high,
      low: d.low,
      volume: d.volume,
    }))
  }, [spx, spxTf])

  const spxPeriodPct = useMemo(() => {
    if (spxPoints.length < 2) return 0
    const first = spxPoints[0].price
    const last = spxPoints[spxPoints.length - 1].price
    return first > 0 ? ((last - first) / first) * 100 : 0
  }, [spxPoints])

  const fngHistory = useMemo(() => {
    return [...(fng?.history ?? [])].reverse()
  }, [fng])

  return (
    <div className="space-y-6">
      {/* Intro */}
      <section className="surface-card rounded-2xl p-5 sm:p-6">
        <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          Macro Context &amp; Market Cycles
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-3xl">
          Crypto rarely moves in isolation. This view pairs US equity risk appetite (S&amp;P 500), 7-day market psychology, and multi-year structural cycles in plain English.
        </p>
      </section>

      {/* S&P 500 + Fear & Greed Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <section className="surface-card rounded-2xl p-5 sm:p-6 lg:col-span-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-500">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  S&amp;P 500 Index (SPX)
                </h2>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono-num text-xl font-bold text-[var(--text-primary)]">
                    {spx
                      ? spx.latestPrice.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : '—'}
                  </span>
                  <span
                    className={
                      'font-mono-num text-xs font-semibold ' +
                      (spxPeriodPct >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400')
                    }
                  >
                    {formatPct(spxPeriodPct)} ({spxTf})
                  </span>
                </div>
              </div>
            </div>

            <div className="inline-flex self-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] p-1">
              {SPX_TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setSpxTf(tf)}
                  className={
                    'rounded-lg px-3 py-1 text-xs font-semibold transition-colors ' +
                    (spxTf === tf
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]')
                  }
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <InteractiveAreaChart
              points={spxPoints}
              currency={currency}
              eurRate={eurRate}
              timeframe={spxTf}
              loading={!spx}
              height={260}
              isIndexPoints
            />
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
            <strong>Why it matters:</strong> When the S&amp;P 500 trends upward calmly, institutional liquidity tends to support Bitcoin and major crypto assets. Sharp equity selloffs usually spill over into crypto within hours.
          </p>
        </section>

        {/* 7-Day Sentiment Card */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                7-Day Fear &amp; Greed
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {fng?.source ?? 'Sentiment gauge'}
              </p>
            </div>
            <span className="font-mono-num text-2xl font-bold text-[var(--text-primary)]">
              {fng?.current.value ?? 50}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
            {fngHistory.map((item, idx) => {
              const barColor =
                item.value >= 60
                  ? 'bg-emerald-500'
                  : item.value <= 35
                    ? 'bg-rose-500'
                    : 'bg-indigo-500'
              const dayLabel = new Date(item.timestamp * 1000).toLocaleDateString('en-US', {
                weekday: 'short',
              })
              return (
                <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="font-mono-num text-[10px] font-semibold text-[var(--text-secondary)]">
                    {item.value}
                  </span>
                  <div className="w-full flex-1 flex items-end rounded-md bg-[var(--bg-surface-2)] overflow-hidden">
                    <div
                      className={'w-full rounded-md transition-all ' + barColor}
                      style={{ height: Math.max(12, item.value) + '%' }}
                    />
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)]">{dayLabel}</span>
                </div>
              )
            })}
          </div>

          <div className="surface-subtle rounded-xl p-3.5 text-xs leading-relaxed text-[var(--text-secondary)] space-y-1.5">
            <div>
              <strong className="text-rose-500">0–35 Fear:</strong> Crowd is anxious; historically better for gradual patience than panic selling.
            </div>
            <div>
              <strong className="text-indigo-500">36–59 Neutral:</strong> Balanced positioning without crowd extremes.
            </div>
            <div>
              <strong className="text-emerald-500">60–100 Greed:</strong> High optimism; good time to tighten risk or take partial profits.
            </div>
          </div>
        </section>
      </div>

      {/* Structural Cycles: Bitcoin Halving + Shemitah 7-Year Cycle */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Bitcoin 4-Year Halving Cycle */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/12 text-amber-500">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Bitcoin 4-Year Halving Cycle
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Programmatic supply reduction every 210,000 blocks
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {HALVING_TIMELINE.map((h) => (
              <div
                key={h.cycle}
                className="surface-subtle flex items-center justify-between rounded-xl px-4 py-3"
              >
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{h.cycle}</div>
                  <div className="text-xs text-[var(--text-muted)]">{h.date} · Block reward {h.reward}</div>
                </div>
                <span
                  className={
                    'rounded-full px-2.5 py-0.5 text-[11px] font-semibold ' +
                    (h.status === 'Current Cycle'
                      ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                      : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-hairline)]')
                  }
                >
                  {h.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Shemitah 7-Year Macro Cycle Reference */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-500">
                <CalendarClock className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Shemitah 7-Year Macro Cycle
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Current phase: <strong className="text-[var(--text-primary)]">Expansion</strong> · Next window 2028–2029
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {SHEMITAH_MILESTONES.map((m) => (
              <div
                key={m.year}
                className="surface-subtle flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-num font-bold text-indigo-500 dark:text-indigo-400 shrink-0">
                    {m.year}
                  </span>
                  <span className="truncate text-[var(--text-secondary)]">{m.event}</span>
                </div>
                <span className="font-mono-num font-semibold text-[var(--text-primary)] shrink-0">
                  {m.drawdown}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-2)]/60 p-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-indigo-500" />
            <span>
              <strong>Educational context only:</strong> The 7-year sabbatical cycle is a historical calendar observation, not a guaranteed trading signal. Always rely on real liquidity, position sizing, and personal risk limits.
            </span>
          </div>
        </section>
      </div>
    </div>
  )
}

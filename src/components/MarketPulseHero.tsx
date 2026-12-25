import { ShieldAlert, Sparkles, Scale } from 'lucide-react'
import type { FearGreedData, MarketRegime } from '../types/market'

interface MarketPulseHeroProps {
  regime: MarketRegime | null
  fng: FearGreedData | null
  loading: boolean
}

export function MarketPulseHero({ regime, fng, loading }: MarketPulseHeroProps) {
  if (loading || !regime) {
    return (
      <section className="surface-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5 flex-1">
            <div className="skeleton h-5 w-32 rounded-full" />
            <div className="skeleton h-7 w-3/4 max-w-md rounded-lg" />
            <div className="skeleton h-4 w-full max-w-xl rounded-md" />
          </div>
          <div className="skeleton h-16 w-48 rounded-xl" />
        </div>
      </section>
    )
  }

  const toneStyles =
    regime.tone === 'emerald'
      ? {
          badge: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
          glow: 'from-emerald-500/8 via-transparent to-transparent',
          Icon: Sparkles,
        }
      : regime.tone === 'amber'
        ? {
            badge: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
            glow: 'from-amber-500/8 via-transparent to-transparent',
            Icon: ShieldAlert,
          }
        : {
            badge: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 border-indigo-500/25',
            glow: 'from-indigo-500/8 via-transparent to-transparent',
            Icon: Scale,
          }

  const RegimeIcon = toneStyles.Icon
  const fngVal = fng?.current.value ?? 50
  const fngLabel = fng?.current.classification ?? 'Neutral'
  const fngBarColor =
    fngVal >= 60 ? 'bg-emerald-500' : fngVal <= 35 ? 'bg-rose-500' : 'bg-indigo-500'

  return (
    <section
      className={
        'surface-card relative overflow-hidden rounded-2xl p-5 sm:p-6 bg-gradient-to-r ' +
        toneStyles.glow
      }
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-3xl space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ' +
                toneStyles.badge
              }
            >
              <RegimeIcon className="h-3.5 w-3.5" />
              Market Regime: {regime.label}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              Updated live from BTC, ETH, SOL &amp; macro sentiment
            </span>
          </div>

          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {regime.headline}
          </h1>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {regime.explanation}
          </p>
        </div>

        {/* Compact Sentiment Pill */}
        <div className="surface-subtle shrink-0 rounded-xl p-4 lg:w-60">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)]">
            <span>Market Mood</span>
            <span className="text-[var(--text-secondary)] font-semibold">{fngLabel}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono-num text-2xl font-bold text-[var(--text-primary)]">
              {fngVal}
            </span>
            <span className="text-xs text-[var(--text-muted)]">/ 100</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-hairline)]">
            <div
              className={'h-full rounded-full transition-all duration-500 ' + fngBarColor}
              style={{ width: Math.min(100, Math.max(4, fngVal)) + '%' }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-[var(--text-muted)]">
            <span>Fear</span>
            <span>Neutral</span>
            <span>Greed</span>
          </div>
        </div>
      </div>
    </section>
  )
}

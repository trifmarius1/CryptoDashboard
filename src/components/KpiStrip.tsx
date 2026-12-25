import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { Currency, GlobalMarketSnapshot, SpxSnapshot } from '../types/market'
import { formatCompactCurrency, formatPct } from '../utils/format'

interface KpiStripProps {
  global: GlobalMarketSnapshot | null
  spx: SpxSnapshot | null
  currency: Currency
  eurRate: number
  loading: boolean
}

export function KpiStrip({ global, spx, currency, eurRate, loading }: KpiStripProps) {
  if (loading && !global && !spx) {
    return (
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="surface-card rounded-xl p-4 space-y-2.5">
            <div className="skeleton h-3.5 w-28 rounded" />
            <div className="skeleton h-7 w-32 rounded" />
            <div className="skeleton h-3 w-24 rounded" />
          </div>
        ))}
      </section>
    )
  }

  const mcapPct = global?.marketCapChange24hPct ?? 0
  const spxPct = spx?.change24hPct ?? 0
  const btcDom = global?.btcDominance ?? 0

  const cards = [
    {
      label: 'Total Market Cap',
      value: global ? formatCompactCurrency(global.totalMarketCapUsd, currency, eurRate) : '—',
      badge: global ? formatPct(mcapPct) : null,
      positive: mcapPct >= 0,
      sub: 'All crypto assets combined',
    },
    {
      label: 'BTC Dominance',
      value: global ? btcDom.toFixed(1) + '%' : '—',
      badge: null,
      positive: true,
      sub: btcDom >= 56 ? 'Capital favors Bitcoin' : 'Healthy altcoin rotation',
    },
    {
      label: '24h Global Volume',
      value: global ? formatCompactCurrency(global.totalVolume24hUsd, currency, eurRate) : '—',
      badge: null,
      positive: true,
      sub: global ? global.source : 'Spot + derivatives liquidity',
    },
    {
      label: 'S&P 500 Benchmark',
      value: spx
        ? spx.latestPrice.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        : '—',
      badge: spx ? formatPct(spxPct) : null,
      positive: spxPct >= 0,
      sub: 'US equities risk-on gauge',
    },
  ]

  return (
    <section aria-label="Key market metrics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="surface-card rounded-xl p-4 transition-colors hover:border-[var(--border-strong)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">{card.label}</span>
            {card.badge && (
              <span
                className={
                  'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-mono-num text-[11px] font-semibold ' +
                  (card.positive
                    ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/12 text-rose-600 dark:text-rose-400')
                }
              >
                {card.positive ? (
                  <ArrowUpRight className="h-3 w-3" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" />
                )}
                {card.badge}
              </span>
            )}
          </div>
          <div className="mt-2 font-mono-num text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {card.value}
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)]">{card.sub}</div>
        </div>
      ))}
    </section>
  )
}

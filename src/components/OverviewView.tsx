import { useMemo } from 'react'
import { ArrowDownRight, ArrowUpRight, BarChart3, Gauge, TrendingUp } from 'lucide-react'
import type {
  ChartPoint,
  ChartTimeframe,
  CoinMeta,
  Currency,
  FearGreedData,
  GlobalMarketSnapshot,
  MarketRegime,
  SpxSnapshot,
  TickerQuote,
} from '../types/market'
import { formatCompactCurrency, formatPct, formatPrice } from '../utils/format'
import { InteractiveAreaChart } from './InteractiveAreaChart'
import { KpiStrip } from './KpiStrip'
import { MarketPulseHero } from './MarketPulseHero'
import { WatchlistPanel } from './WatchlistPanel'

interface OverviewViewProps {
  coins: CoinMeta[]
  quotes: Record<string, TickerQuote>
  selectedCoin: CoinMeta
  onSelectCoin: (id: string) => void
  onOpenAddModal: () => void
  onRemoveCoin: (id: string) => void
  timeframe: ChartTimeframe
  onTimeframeChange: (tf: ChartTimeframe) => void
  candles: ChartPoint[]
  candlesLoading: boolean
  global: GlobalMarketSnapshot | null
  fng: FearGreedData | null
  spx: SpxSnapshot | null
  regime: MarketRegime | null
  currency: Currency
  eurRate: number
  initialLoading: boolean
}

const TIMEFRAMES: ChartTimeframe[] = ['24H', '7D', '30D', '90D']

export function OverviewView({
  coins,
  quotes,
  selectedCoin,
  onSelectCoin,
  onOpenAddModal,
  onRemoveCoin,
  timeframe,
  onTimeframeChange,
  candles,
  candlesLoading,
  global,
  fng,
  spx,
  regime,
  currency,
  eurRate,
  initialLoading,
}: OverviewViewProps) {
  const quote = quotes[selectedCoin.id]

  const chartInsights = useMemo(() => {
    if (candles.length < 2) return null
    const first = candles[0].price
    const last = candles[candles.length - 1].price
    const pct = first > 0 ? ((last - first) / first) * 100 : 0
    let low = Infinity
    let high = -Infinity
    for (const p of candles) {
      if (p.low < low) low = p.low
      if (p.high > high) high = p.high
    }
    const rangePct = low > 0 ? ((high - low) / low) * 100 : 0
    const volatilityLabel =
      rangePct < 6 ? 'Calm' : rangePct < 16 ? 'Moderate' : 'Elevated'
    const positionInRange =
      high > low ? Math.min(100, Math.max(0, ((last - low) / (high - low)) * 100)) : 50

    return {
      pct,
      low,
      high,
      rangePct,
      volatilityLabel,
      positionInRange,
    }
  }, [candles])

  const isUp24h = (quote?.change24hPct ?? 0) >= 0

  return (
    <div className="space-y-6">
      <MarketPulseHero regime={regime} fng={fng} loading={initialLoading} />

      <KpiStrip
        global={global}
        spx={spx}
        currency={currency}
        eurRate={eurRate}
        loading={initialLoading}
      />

      {/* Primary Workspace: Chart + Watchlist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Main Interactive Chart Card */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 lg:col-span-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-3.5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-sm"
                style={{ backgroundColor: selectedCoin.accent }}
              >
                {selectedCoin.symbol.slice(0, 3)}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                    {selectedCoin.name}
                  </h2>
                  <span className="rounded-md bg-[var(--bg-surface-2)] px-2 py-0.5 text-xs font-semibold text-[var(--text-muted)]">
                    {selectedCoin.symbol}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                  {quote ? (
                    <>
                      <span className="font-mono-num text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                        {formatPrice(quote.price, currency, eurRate)}
                      </span>
                      <span
                        className={
                          'inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 font-mono-num text-xs font-semibold ' +
                          (isUp24h
                            ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/12 text-rose-600 dark:text-rose-400')
                        }
                      >
                        {isUp24h ? (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDownRight className="h-3.5 w-3.5" />
                        )}
                        {formatPct(quote.change24hPct)} (24h)
                      </span>
                    </>
                  ) : (
                    <div className="skeleton h-8 w-40 rounded-lg" />
                  )}
                </div>
              </div>
            </div>

            {/* Timeframe Selector */}
            <div
              role="group"
              aria-label="Chart timeframe"
              className="inline-flex self-start rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] p-1"
            >
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => onTimeframeChange(tf)}
                  className={
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ' +
                    (timeframe === tf
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]')
                  }
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SVG Chart */}
          <div className="mt-5">
            <InteractiveAreaChart
              points={candles}
              currency={currency}
              eurRate={eurRate}
              timeframe={timeframe}
              loading={candlesLoading}
              height={310}
            />
          </div>

          {/* Plain-English Chart Summary Tiles */}
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-4 sm:grid-cols-3">
            <div className="surface-subtle rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <TrendingUp className="h-3.5 w-3.5 text-indigo-500" />
                <span>{timeframe} Trend</span>
              </div>
              <div
                className={
                  'mt-1.5 font-mono-num text-base font-bold ' +
                  ((chartInsights?.pct ?? 0) >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400')
                }
              >
                {chartInsights ? formatPct(chartInsights.pct) : '—'}
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {quote ? '24h Vol: ' + formatCompactCurrency(quote.volume24hUsd, currency, eurRate) : 'Price movement'}
              </div>
            </div>

            <div className="surface-subtle rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <BarChart3 className="h-3.5 w-3.5 text-indigo-500" />
                <span>{timeframe} Range</span>
              </div>
              <div className="mt-1.5 font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {chartInsights
                  ? formatPrice(chartInsights.low, currency, eurRate) +
                    ' – ' +
                    formatPrice(chartInsights.high, currency, eurRate)
                  : '—'}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-hairline)]">
                <div
                  className="h-full rounded-full bg-indigo-500 transition-all"
                  style={{ width: (chartInsights?.positionInRange ?? 50) + '%' }}
                />
              </div>
            </div>

            <div className="surface-subtle rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <Gauge className="h-3.5 w-3.5 text-indigo-500" />
                <span>Volatility Read</span>
              </div>
              <div className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                {chartInsights ? chartInsights.volatilityLabel : '—'}
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                {chartInsights ? chartInsights.rangePct.toFixed(1) + '% high-to-low swing' : 'Price swing'}
              </div>
            </div>
          </div>
        </section>

        {/* Watchlist Side Column */}
        <div className="lg:col-span-4">
          <WatchlistPanel
            coins={coins}
            quotes={quotes}
            selectedCoinId={selectedCoin.id}
            onSelectCoin={onSelectCoin}
            onOpenAddModal={onOpenAddModal}
            onRemoveCoin={onRemoveCoin}
            currency={currency}
            eurRate={eurRate}
            loading={initialLoading}
          />
        </div>
      </div>
    </div>
  )
}

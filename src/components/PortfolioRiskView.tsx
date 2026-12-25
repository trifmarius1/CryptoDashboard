import { useMemo, useState } from 'react'
import { Lock, RotateCcw, Shield, Sparkles, TrendingDown, TrendingUp } from 'lucide-react'
import type { CoinMeta, Currency, TickerQuote } from '../types/market'
import { formatPrice, formatSignedCurrency, currencySymbol, convertCurrency } from '../utils/format'

interface PortfolioRiskViewProps {
  coins: CoinMeta[]
  quotes: Record<string, TickerQuote>
  holdings: Record<string, number>
  onUpdateHolding: (id: string, amount: number) => void
  onLoadSample: () => void
  onClearHoldings: () => void
  currency: Currency
  eurRate: number
}

const SCENARIO_PRESETS = [
  { label: '-30% Crash', value: -30 },
  { label: '-15% Pullback', value: -15 },
  { label: '+25% Rally', value: 25 },
  { label: '+50% Bull', value: 50 },
]

export function PortfolioRiskView({
  coins,
  quotes,
  holdings,
  onUpdateHolding,
  onLoadSample,
  onClearHoldings,
  currency,
  eurRate,
}: PortfolioRiskViewProps) {
  const [marketMovePct, setMarketMovePct] = useState(-15)
  const [rotateToUsdcPct, setRotateToUsdcPct] = useState(35)

  const summary = useMemo(() => {
    let cryptoValueUsd = 0
    let dailyPnlUsd = 0
    const breakdown: Array<{ id: string; symbol: string; name: string; accent: string; valueUsd: number }> = []

    for (const coin of coins) {
      const qty = holdings[coin.id] ?? 0
      const price = quotes[coin.id]?.price ?? 0
      const pct24h = quotes[coin.id]?.change24hPct ?? 0
      const val = qty * price
      if (val > 0) {
        cryptoValueUsd += val
        const prevVal = pct24h !== -100 ? val / (1 + pct24h / 100) : val
        dailyPnlUsd += val - prevVal
        breakdown.push({
          id: coin.id,
          symbol: coin.symbol,
          name: coin.name,
          accent: coin.accent,
          valueUsd: val,
        })
      }
    }

    const usdcValueUsd = Math.max(0, holdings['usdc'] ?? 0)
    if (usdcValueUsd > 0) {
      breakdown.push({
        id: 'usdc',
        symbol: 'USDC',
        name: 'USD Coin (Cash)',
        accent: '#2775CA',
        valueUsd: usdcValueUsd,
      })
    }

    const totalUsd = cryptoValueUsd + usdcValueUsd
    const cryptoSharePct = totalUsd > 0 ? (cryptoValueUsd / totalUsd) * 100 : 0
    const stableSharePct = totalUsd > 0 ? (usdcValueUsd / totalUsd) * 100 : 0

    // Scenario math
    const moveFactor = 1 + marketMovePct / 100
    const stayInvestedUsd = cryptoValueUsd * moveFactor + usdcValueUsd
    const stayDeltaUsd = stayInvestedUsd - totalUsd

    const rotatedToUsdcUsd = cryptoValueUsd * (rotateToUsdcPct / 100)
    const remainingCryptoUsd = cryptoValueUsd - rotatedToUsdcUsd
    const shieldedTotalUsd = remainingCryptoUsd * moveFactor + usdcValueUsd + rotatedToUsdcUsd
    const shieldedDeltaUsd = shieldedTotalUsd - totalUsd
    const shieldDifferenceUsd = shieldedTotalUsd - stayInvestedUsd

    return {
      cryptoValueUsd,
      usdcValueUsd,
      totalUsd,
      dailyPnlUsd,
      cryptoSharePct,
      stableSharePct,
      breakdown: breakdown.sort((a, b) => b.valueUsd - a.valueUsd),
      stayInvestedUsd,
      stayDeltaUsd,
      shieldedTotalUsd,
      shieldedDeltaUsd,
      shieldDifferenceUsd,
    }
  }, [coins, quotes, holdings, marketMovePct, rotateToUsdcPct])

  const formatMoney = (usd: number) => {
    const val = convertCurrency(usd, currency, eurRate)
    return (
      currencySymbol(currency) +
      val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    )
  }

  return (
    <div className="space-y-6">
      {/* Privacy Header */}
      <section className="surface-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/12 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Lock className="h-3 w-3" />
            100% Private · Stored only in this browser
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
            Portfolio &amp; Downside Protection Planner
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Enter your quantities below to see your live total and test how rotating into USDC cushions a drawdown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Try Sample Portfolio
          </button>
          <button
            type="button"
            onClick={onClearHoldings}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Holdings Editor */}
        <section className="surface-card rounded-2xl p-5 lg:col-span-5 space-y-4">
          <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-3.5">
            <div>
              <div className="text-xs font-medium text-[var(--text-muted)]">Total Portfolio Value</div>
              <div className="mt-1 font-mono-num text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                {formatMoney(summary.totalUsd)}
              </div>
            </div>
            {summary.totalUsd > 0 && (
              <div className="text-right">
                <div className="text-[11px] text-[var(--text-muted)]">Est. 24h Change</div>
                <div
                  className={
                    'font-mono-num text-sm font-semibold ' +
                    (summary.dailyPnlUsd >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400')
                  }
                >
                  {formatSignedCurrency(summary.dailyPnlUsd, currency, eurRate)}
                </div>
              </div>
            )}
          </div>

          {/* Allocation Bar */}
          {summary.totalUsd > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-[var(--text-secondary)]">
                  Crypto Exposure: <strong className="font-mono-num">{summary.cryptoSharePct.toFixed(0)}%</strong>
                </span>
                <span className="text-[var(--text-secondary)]">
                  USDC Reserve: <strong className="font-mono-num">{summary.stableSharePct.toFixed(0)}%</strong>
                </span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-2)]">
                {summary.breakdown.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      width: (item.valueUsd / summary.totalUsd) * 100 + '%',
                      backgroundColor: item.accent,
                    }}
                    title={item.symbol + ': ' + formatMoney(item.valueUsd)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Quantity Inputs */}
          <div className="space-y-2.5 pt-1">
            {coins.map((coin) => {
              const qty = holdings[coin.id] ?? 0
              const price = quotes[coin.id]?.price ?? 0
              const rowVal = qty * price
              return (
                <div
                  key={coin.id}
                  className="surface-subtle flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                      style={{ backgroundColor: coin.accent }}
                    >
                      {coin.symbol.slice(0, 3)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">{coin.symbol}</div>
                      <div className="font-mono-num text-[11px] text-[var(--text-muted)]">
                        {price > 0 ? formatPrice(price, currency, eurRate) : '—'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      aria-label={coin.name + ' quantity'}
                      value={qty === 0 ? '' : qty}
                      placeholder="0"
                      onChange={(e) => {
                        const n = parseFloat(e.target.value)
                        onUpdateHolding(coin.id, Number.isFinite(n) && n >= 0 ? n : 0)
                      }}
                      className="w-24 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-right font-mono-num text-sm font-semibold text-[var(--text-primary)] focus:border-indigo-500 focus:outline-none"
                    />
                    <div className="w-24 text-right font-mono-num text-xs font-medium text-[var(--text-secondary)]">
                      {formatMoney(rowVal)}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* USDC Stable Reserve Row */}
            <div className="surface-subtle flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2775CA] text-[10px] font-bold text-white">
                  USD
                </span>
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">USDC</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Stable cash reserve</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="0"
                  step="any"
                  aria-label="USDC cash reserve"
                  value={(holdings['usdc'] ?? 0) === 0 ? '' : holdings['usdc']}
                  placeholder="0"
                  onChange={(e) => {
                    const n = parseFloat(e.target.value)
                    onUpdateHolding('usdc', Number.isFinite(n) && n >= 0 ? n : 0)
                  }}
                  className="w-24 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-right font-mono-num text-sm font-semibold text-[var(--text-primary)] focus:border-indigo-500 focus:outline-none"
                />
                <div className="w-24 text-right font-mono-num text-xs font-medium text-[var(--text-secondary)]">
                  {formatMoney(holdings['usdc'] ?? 0)}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right: What-If & Downside Protection Simulator */}
        <section className="surface-card rounded-2xl p-5 sm:p-6 lg:col-span-7 space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-500">
              <Shield className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                What-If &amp; Capital Protection Simulator
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Test market swings before they happen — see the exact dollar impact of rotating to USDC
              </p>
            </div>
          </div>

          {/* Slider 1: Market Move */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="market-move-slider" className="text-sm font-semibold text-[var(--text-primary)]">
                1. If crypto prices move by
              </label>
              <span
                className={
                  'font-mono-num text-base font-bold ' +
                  (marketMovePct >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400')
                }
              >
                {marketMovePct > 0 ? '+' : ''}
                {marketMovePct}%
              </span>
            </div>
            <input
              id="market-move-slider"
              type="range"
              min={-50}
              max={100}
              step={5}
              value={marketMovePct}
              onChange={(e) => setMarketMovePct(Number(e.target.value))}
              className="clarity-slider w-full"
            />
            <div className="flex flex-wrap gap-2">
              {SCENARIO_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setMarketMovePct(p.value)}
                  className={
                    'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ' +
                    (marketMovePct === p.value
                      ? 'bg-indigo-600 text-white'
                      : 'surface-subtle text-[var(--text-secondary)] hover:text-[var(--text-primary)]')
                  }
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Slider 2: USDC Shield */}
          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
            <div className="flex items-center justify-between">
              <label htmlFor="usdc-shield-slider" className="text-sm font-semibold text-[var(--text-primary)]">
                2. Rotate crypto into USDC beforehand
              </label>
              <span className="font-mono-num text-base font-bold text-indigo-500 dark:text-indigo-400">
                {rotateToUsdcPct}%
              </span>
            </div>
            <input
              id="usdc-shield-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={rotateToUsdcPct}
              onChange={(e) => setRotateToUsdcPct(Number(e.target.value))}
              className="clarity-slider w-full"
            />
            <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
              <span>0% (Stay 100% exposed)</span>
              <span>50% (Balanced hedge)</span>
              <span>100% (Full capital preservation)</span>
            </div>
          </div>

          {/* Side-by-side outcome comparison */}
          {summary.totalUsd <= 0 ? (
            <div className="surface-subtle rounded-xl p-6 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Add at least one holding on the left to run a live scenario.
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Or click "Try Sample Portfolio" above to see how the simulator works instantly.
              </p>
            </div>
          ) : (
            <div className="space-y-4 border-t border-[var(--border-hairline)] pt-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="surface-subtle rounded-xl p-4">
                  <div className="text-xs font-medium text-[var(--text-muted)]">
                    Current Allocation (No Change)
                  </div>
                  <div className="mt-1.5 font-mono-num text-2xl font-bold text-[var(--text-primary)]">
                    {formatMoney(summary.stayInvestedUsd)}
                  </div>
                  <div
                    className={
                      'mt-1 inline-flex items-center gap-1 font-mono-num text-xs font-semibold ' +
                      (summary.stayDeltaUsd >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400')
                    }
                  >
                    {summary.stayDeltaUsd >= 0 ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5" />
                    )}
                    {formatSignedCurrency(summary.stayDeltaUsd, currency, eurRate)}
                  </div>
                </div>

                <div className="rounded-xl border border-indigo-500/35 bg-indigo-500/8 p-4">
                  <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    With {rotateToUsdcPct}% Rotated to USDC
                  </div>
                  <div className="mt-1.5 font-mono-num text-2xl font-bold text-[var(--text-primary)]">
                    {formatMoney(summary.shieldedTotalUsd)}
                  </div>
                  <div
                    className={
                      'mt-1 inline-flex items-center gap-1 font-mono-num text-xs font-semibold ' +
                      (summary.shieldedDeltaUsd >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400')
                    }
                  >
                    {summary.shieldedDeltaUsd >= 0 ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5" />
                    )}
                    {formatSignedCurrency(summary.shieldedDeltaUsd, currency, eurRate)}
                  </div>
                </div>
              </div>

              <div className="surface-subtle rounded-xl p-4 text-sm text-[var(--text-secondary)]">
                {marketMovePct < 0 ? (
                  <p>
                    <strong className="text-emerald-600 dark:text-emerald-400">
                      Capital Preserved: {formatMoney(Math.max(0, summary.shieldDifferenceUsd))}
                    </strong>{' '}
                    — rotating {rotateToUsdcPct}% of your crypto into USDC before a {marketMovePct}% drop keeps{' '}
                    <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                      {formatMoney(summary.shieldedTotalUsd)}
                    </span>{' '}
                    intact instead of riding the full drawdown.
                  </p>
                ) : (
                  <p>
                    <strong className="text-[var(--text-primary)]">
                      Upside Trade-Off: {formatMoney(Math.abs(summary.shieldDifferenceUsd))}
                    </strong>{' '}
                    — if the market rallies +{marketMovePct}%, holding {rotateToUsdcPct}% in USDC still grows your portfolio to{' '}
                    <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                      {formatMoney(summary.shieldedTotalUsd)}
                    </span>{' '}
                    while keeping dry powder ready for dips.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

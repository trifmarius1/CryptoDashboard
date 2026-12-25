import { Plus, X } from 'lucide-react'
import type { CoinMeta, Currency, TickerQuote } from '../types/market'
import { formatPct, formatPrice } from '../utils/format'

interface WatchlistPanelProps {
  coins: CoinMeta[]
  quotes: Record<string, TickerQuote>
  selectedCoinId: string
  onSelectCoin: (id: string) => void
  onOpenAddModal: () => void
  onRemoveCoin: (id: string) => void
  currency: Currency
  eurRate: number
  loading: boolean
}

export function WatchlistPanel({
  coins,
  quotes,
  selectedCoinId,
  onSelectCoin,
  onOpenAddModal,
  onRemoveCoin,
  currency,
  eurRate,
  loading,
}: WatchlistPanelProps) {
  return (
    <aside className="surface-card flex flex-col rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Watchlist
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Click any asset to inspect its chart
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Coin
        </button>
      </div>

      <div className="mt-3 space-y-1.5">
        {coins.map((coin) => {
          const q = quotes[coin.id]
          const selected = coin.id === selectedCoinId
          const isUp = (q?.change24hPct ?? 0) >= 0

          return (
            <div
              key={coin.id}
              className={
                'group relative flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-all ' +
                (selected
                  ? 'border-indigo-500/50 bg-indigo-500/8'
                  : 'border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface-2)]/70')
              }
            >
              <button
                type="button"
                onClick={() => onSelectCoin(coin.id)}
                className="flex flex-1 items-center justify-between gap-3 text-left focus:outline-none"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-2xs"
                    style={{ backgroundColor: coin.accent }}
                  >
                    {coin.symbol.slice(0, 3)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {coin.name}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {coin.symbol} · {coin.category}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {loading && !q ? (
                    <div className="space-y-1.5">
                      <div className="skeleton h-4 w-20 rounded ml-auto" />
                      <div className="skeleton h-3.5 w-12 rounded ml-auto" />
                    </div>
                  ) : (
                    <>
                      <div className="font-mono-num text-sm font-semibold text-[var(--text-primary)]">
                        {q ? formatPrice(q.price, currency, eurRate) : '—'}
                      </div>
                      <div
                        className={
                          'font-mono-num text-xs font-semibold ' +
                          (isUp
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400')
                        }
                      >
                        {q ? formatPct(q.change24hPct) : '—'}
                      </div>
                    </>
                  )}
                </div>
              </button>

              {!coin.isDefault && (
                <button
                  type="button"
                  onClick={() => onRemoveCoin(coin.id)}
                  aria-label={'Remove ' + coin.name}
                  title={'Remove ' + coin.name}
                  className="ml-1 rounded-md p-1 text-[var(--text-muted)] opacity-70 transition hover:bg-rose-500/15 hover:text-rose-500 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </aside>
  )
}

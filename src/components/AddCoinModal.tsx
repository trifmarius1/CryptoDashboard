import { useEffect, useMemo, useState } from 'react'
import { Check, Plus, Search, X } from 'lucide-react'
import { COIN_CATALOG } from '../data/coins'
import type { CoinMeta } from '../types/market'

interface AddCoinModalProps {
  open: boolean
  onClose: () => void
  trackedIds: string[]
  onToggleCoin: (coin: CoinMeta) => void
}

const CATEGORIES = ['All', 'Layer 1', 'Layer 2', 'DeFi', 'AI & Infra', 'Payments', 'Meme'] as const

export function AddCoinModal({ open, onClose, trackedIds, onToggleCoin }: AddCoinModalProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return COIN_CATALOG.filter((c) => {
      if (category !== 'All' && c.category !== category) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      )
    })
  }, [query, category])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Add coin to watchlist"
      onClick={onClose}
    >
      <div
        className="surface-card flex max-h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              Add Coins to Watchlist
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Live prices streamed via Binance Vision · saved in this browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 border-b border-[var(--border-hairline)] px-5 py-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Bitcoin, XRP, Chainlink, SUI..."
              autoFocus
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={
                  'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ' +
                  (category === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]')
                }
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-1.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              No coins match "{query}".
            </div>
          ) : (
            filtered.map((coin) => {
              const isTracked = trackedIds.includes(coin.id)
              return (
                <div
                  key={coin.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-2)]/40 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                      style={{ backgroundColor: coin.accent }}
                    >
                      {coin.symbol.slice(0, 3)}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {coin.name}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {coin.symbol} · {coin.category}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={coin.isDefault}
                    onClick={() => onToggleCoin(coin)}
                    className={
                      'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ' +
                      (coin.isDefault
                        ? 'bg-[var(--bg-surface-2)] text-[var(--text-muted)] cursor-default'
                        : isTracked
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-rose-500/15 hover:text-rose-500'
                          : 'bg-indigo-600 text-white hover:bg-indigo-500')
                    }
                  >
                    {coin.isDefault ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Core
                      </>
                    ) : isTracked ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Added
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" /> Add
                      </>
                    )}
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AddCoinModal } from './components/AddCoinModal'
import { Header, MobileBottomNav } from './components/Header'
import { MacroCyclesView } from './components/MacroCyclesView'
import { OverviewView } from './components/OverviewView'
import { PortfolioRiskView } from './components/PortfolioRiskView'
import { COIN_CATALOG, DEFAULT_COINS } from './data/coins'
import {
  computeMarketRegime,
  fetchCandles,
  fetchEurRate,
  fetchFearGreed,
  fetchGlobalMarket,
  fetchSpxSnapshot,
  fetchTickers,
  subscribeLiveTicks,
} from './services/marketApi'
import type {
  ActiveTab,
  ChartPoint,
  ChartTimeframe,
  CoinMeta,
  ConnectionState,
  Currency,
  FearGreedData,
  GlobalMarketSnapshot,
  SpxSnapshot,
  ThemeMode,
  TickerQuote,
} from './types/market'

const LS_THEME = 'cd2026_theme'
const LS_CURRENCY = 'cd2026_currency'
const LS_COINS = 'cd2026_watchlist_ids'
const LS_HOLDINGS = 'cd2026_holdings_v1'

function loadStoredTheme(): ThemeMode {
  try {
    const v = localStorage.getItem(LS_THEME)
    if (v === 'light' || v === 'dark') return v
  } catch {
    // ignore
  }
  return 'dark'
}

function loadStoredCurrency(): Currency {
  try {
    const v = localStorage.getItem(LS_CURRENCY)
    if (v === 'EUR' || v === 'USD') return v
  } catch {
    // ignore
  }
  return 'USD'
}

function loadStoredCoinIds(): string[] {
  const defaults = DEFAULT_COINS.map((c) => c.id)
  try {
    const raw = localStorage.getItem(LS_COINS)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as string[]
    if (!Array.isArray(parsed)) return defaults
    const valid = parsed.filter((id) => COIN_CATALOG.some((c) => c.id === id))
    const merged = Array.from(new Set([...defaults, ...valid]))
    return merged
  } catch {
    return defaults
  }
}

function loadStoredHoldings(): Record<string, number> {
  try {
    const raw = localStorage.getItem(LS_HOLDINGS)
    return raw ? (JSON.parse(raw) as Record<string, number>) : {}
  } catch {
    return {}
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadStoredTheme)
  const [currency, setCurrency] = useState<Currency>(loadStoredCurrency)
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview')
  const [trackedIds, setTrackedIds] = useState<string[]>(loadStoredCoinIds)
  const [selectedCoinId, setSelectedCoinId] = useState<string>('btc')
  const [timeframe, setTimeframe] = useState<ChartTimeframe>('7D')
  const [addModalOpen, setAddModalOpen] = useState(false)

  const [quotes, setQuotes] = useState<Record<string, TickerQuote>>({})
  const [global, setGlobal] = useState<GlobalMarketSnapshot | null>(null)
  const [fng, setFng] = useState<FearGreedData | null>(null)
  const [spx, setSpx] = useState<SpxSnapshot | null>(null)
  const [eurRate, setEurRate] = useState<number>(0.92)
  const [initialLoading, setInitialLoading] = useState(true)
  const [wsConnected, setWsConnected] = useState(false)
  const [restSynced, setRestSynced] = useState(false)

  const [candles, setCandles] = useState<ChartPoint[]>([])
  const [candlesLoading, setCandlesLoading] = useState(true)

  const [holdings, setHoldings] = useState<Record<string, number>>(loadStoredHoldings)

  const coins = useMemo(
    () =>
      trackedIds
        .map((id) => COIN_CATALOG.find((c) => c.id === id))
        .filter((c): c is CoinMeta => Boolean(c)),
    [trackedIds],
  )

  const selectedCoin = useMemo(
    () => coins.find((c) => c.id === selectedCoinId) ?? DEFAULT_COINS[0],
    [coins, selectedCoinId],
  )

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem(LS_THEME, theme)
    } catch {
      // ignore
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(LS_CURRENCY, currency)
    } catch {
      // ignore
    }
  }, [currency])

  useEffect(() => {
    try {
      localStorage.setItem(LS_COINS, JSON.stringify(trackedIds))
    } catch {
      // ignore
    }
  }, [trackedIds])

  useEffect(() => {
    try {
      localStorage.setItem(LS_HOLDINGS, JSON.stringify(holdings))
    } catch {
      // ignore
    }
  }, [holdings])

  // Initial macro + FX + SPX load
  useEffect(() => {
    let cancelled = false
    Promise.allSettled([
      fetchGlobalMarket(),
      fetchFearGreed(),
      fetchEurRate(),
      fetchSpxSnapshot(),
    ]).then(([gRes, fRes, fxRes, spxRes]) => {
      if (cancelled) return
      if (gRes.status === 'fulfilled') setGlobal(gRes.value)
      if (fRes.status === 'fulfilled') setFng(fRes.value)
      if (fxRes.status === 'fulfilled') setEurRate(fxRes.value)
      if (spxRes.status === 'fulfilled') setSpx(spxRes.value)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Fetch 24h tickers whenever watchlist changes + refresh every 45s
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const data = await fetchTickers(coins)
      if (cancelled) return
      if (Object.keys(data).length > 0) {
        setQuotes((prev) => ({ ...prev, ...data }))
        setRestSynced(true)
      }
      setInitialLoading(false)
    }
    load()
    const timer = setInterval(load, 45_000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [coins])

  // Live WebSocket stream for tracked coins
  const wsSymbolsKey = useMemo(() => coins.map((c) => c.binanceSymbol).join(','), [coins])

  useEffect(() => {
    const syms = wsSymbolsKey ? wsSymbolsKey.split(',').filter(Boolean) : []
    return subscribeLiveTicks(
      syms,
      (binanceSymbol, price, change24hPct) => {
        const coin = COIN_CATALOG.find((c) => c.binanceSymbol === binanceSymbol)
        if (!coin) return
        setQuotes((prev) => {
          const existing = prev[coin.id]
          if (!existing) return prev
          if (existing.price === price) return prev
          return {
            ...prev,
            [coin.id]: {
              ...existing,
              price,
              change24hPct: change24hPct ?? existing.change24hPct,
              updatedAt: Date.now(),
            },
          }
        })
      },
      setWsConnected,
    )
  }, [wsSymbolsKey])

  // Fetch interactive chart candles when selected coin or timeframe changes
  useEffect(() => {
    let cancelled = false
    setCandlesLoading(true)
    fetchCandles(selectedCoin.binanceSymbol, timeframe)
      .then((pts) => {
        if (!cancelled) {
          setCandles(pts)
          setCandlesLoading(false)
        }
      })
      .catch(() => {
        if (!cancelled) setCandlesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedCoin.binanceSymbol, timeframe])

  const connection: ConnectionState = wsConnected ? 'live' : restSynced ? 'synced' : 'cached'

  const regime = useMemo(
    () => (Object.keys(quotes).length > 0 ? computeMarketRegime(quotes, global, fng, spx) : null),
    [quotes, global, fng, spx],
  )

  const handleToggleCoin = useCallback((coin: CoinMeta) => {
    if (coin.isDefault) return
    setTrackedIds((prev) => {
      if (prev.includes(coin.id)) {
        return prev.filter((id) => id !== coin.id)
      }
      return [...prev, coin.id]
    })
  }, [])

  const handleRemoveCoin = useCallback(
    (id: string) => {
      setTrackedIds((prev) => prev.filter((x) => x !== id))
      if (selectedCoinId === id) setSelectedCoinId('btc')
    },
    [selectedCoinId],
  )

  const handleUpdateHolding = useCallback((id: string, amount: number) => {
    setHoldings((prev) => ({ ...prev, [id]: amount }))
  }, [])

  const handleLoadSample = useCallback(() => {
    setHoldings({
      btc: 0.25,
      eth: 2.5,
      sol: 40,
      ada: 1500,
      usdc: 5000,
    })
  }, [])

  const handleClearHoldings = useCallback(() => {
    setHoldings({})
  }, [])

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-10">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currency={currency}
        onCurrencyChange={setCurrency}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        connection={connection}
      />

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === 'overview' && (
          <OverviewView
            coins={coins}
            quotes={quotes}
            selectedCoin={selectedCoin}
            onSelectCoin={setSelectedCoinId}
            onOpenAddModal={() => setAddModalOpen(true)}
            onRemoveCoin={handleRemoveCoin}
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            candles={candles}
            candlesLoading={candlesLoading}
            global={global}
            fng={fng}
            spx={spx}
            regime={regime}
            currency={currency}
            eurRate={eurRate}
            initialLoading={initialLoading}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioRiskView
            coins={coins}
            quotes={quotes}
            holdings={holdings}
            onUpdateHolding={handleUpdateHolding}
            onLoadSample={handleLoadSample}
            onClearHoldings={handleClearHoldings}
            currency={currency}
            eurRate={eurRate}
          />
        )}

        {activeTab === 'macro' && (
          <MacroCyclesView spx={spx} fng={fng} currency={currency} eurRate={eurRate} />
        )}
      </main>

      <footer className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 border-t border-[var(--border-hairline)]">
        <div className="flex flex-col gap-2 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            CryptoDashboard · Live spot feeds via Binance Vision, global metrics via CoinLore, FX via Frankfurter.
          </div>
          <div>Informational tool only · Not financial advice.</div>
        </div>
      </footer>

      <MobileBottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      <AddCoinModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        trackedIds={trackedIds}
        onToggleCoin={handleToggleCoin}
      />
    </div>
  )
}

import type {
  ChartPoint,
  ChartTimeframe,
  CoinMeta,
  FearGreedData,
  GlobalMarketSnapshot,
  MarketRegime,
  SpxDailyPoint,
  SpxSnapshot,
  TickerQuote,
} from '../types/market'

const BINANCE_REST = 'https://data-api.binance.vision'
const BINANCE_WS = 'wss://data-stream.binance.vision:9443'
const COINBASE_REST = 'https://api.exchange.coinbase.com'
const COINLORE_GLOBAL = 'https://api.coinlore.net/api/global/'
const FNG_URL = 'https://api.alternative.me/fng/?limit=7'
const FX_PRIMARY = 'https://api.frankfurter.dev/v1/latest?from=USD&to=EUR'
const FX_BACKUP = 'https://open.er-api.com/v6/latest/USD'

const LS_GLOBAL_KEY = 'cd2026_global_v1'
const LS_FNG_KEY = 'cd2026_fng_v1'
const LS_FX_KEY = 'cd2026_fx_v1'

const FALLBACK_GLOBAL: GlobalMarketSnapshot = {
  totalMarketCapUsd: 3_180_000_000_000,
  marketCapChange24hPct: 1.15,
  totalVolume24hUsd: 98_500_000_000,
  btcDominance: 57.8,
  ethDominance: 11.9,
  activeCoins: 14800,
  source: 'Cached Snapshot',
  updatedAt: Date.now(),
}

const FALLBACK_FNG: FearGreedData = {
  current: { value: 52, classification: 'Neutral', timestamp: Math.floor(Date.now() / 1000) },
  history: [
    { value: 52, classification: 'Neutral', timestamp: Math.floor(Date.now() / 1000) },
    { value: 49, classification: 'Neutral', timestamp: Math.floor(Date.now() / 1000) - 86400 },
    { value: 46, classification: 'Neutral', timestamp: Math.floor(Date.now() / 1000) - 86400 * 2 },
    { value: 54, classification: 'Neutral', timestamp: Math.floor(Date.now() / 1000) - 86400 * 3 },
    { value: 58, classification: 'Greed', timestamp: Math.floor(Date.now() / 1000) - 86400 * 4 },
    { value: 55, classification: 'Greed', timestamp: Math.floor(Date.now() / 1000) - 86400 * 5 },
    { value: 50, classification: 'Neutral', timestamp: Math.floor(Date.now() / 1000) - 86400 * 6 },
  ],
  source: 'Cached Snapshot',
}

async function fetchJson<T>(url: string, timeoutMs = 7000): Promise<T> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    return (await res.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeCache<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore quota errors
  }
}

interface BinanceTicker24h {
  symbol: string
  lastPrice: string
  priceChangePercent: string
  highPrice: string
  lowPrice: string
  quoteVolume: string
}

export async function fetchTickers(coins: CoinMeta[]): Promise<Record<string, TickerQuote>> {
  const out: Record<string, TickerQuote> = {}
  if (coins.length === 0) return out

  const symbolsParam = encodeURIComponent(JSON.stringify(coins.map((c) => c.binanceSymbol)))
  try {
    const data = await fetchJson<BinanceTicker24h[]>(
      BINANCE_REST + '/api/v3/ticker/24hr?symbols=' + symbolsParam,
      7000,
    )
    const now = Date.now()
    for (const row of data) {
      const coin = coins.find((c) => c.binanceSymbol === row.symbol)
      if (!coin) continue
      out[coin.id] = {
        symbol: coin.symbol,
        binanceSymbol: row.symbol,
        price: Number(row.lastPrice),
        change24hPct: Number(row.priceChangePercent),
        high24h: Number(row.highPrice),
        low24h: Number(row.lowPrice),
        volume24hUsd: Number(row.quoteVolume),
        updatedAt: now,
      }
    }
    return out
  } catch {
    // Fallback to Coinbase Exchange per-coin for coins that support it
    const results = await Promise.allSettled(
      coins
        .filter((c) => Boolean(c.coinbaseProduct))
        .map(async (coin) => {
          const stats = await fetchJson<{
            last: string
            open: string
            high: string
            low: string
            volume: string
          }>(COINBASE_REST + '/products/' + coin.coinbaseProduct + '/stats', 6000)
          const price = Number(stats.last)
          const open = Number(stats.open) || price
          const pct = open > 0 ? ((price - open) / open) * 100 : 0
          return {
            id: coin.id,
            quote: {
              symbol: coin.symbol,
              binanceSymbol: coin.binanceSymbol,
              price,
              change24hPct: pct,
              high24h: Number(stats.high) || price,
              low24h: Number(stats.low) || price,
              volume24hUsd: (Number(stats.volume) || 0) * price,
              updatedAt: Date.now(),
            } satisfies TickerQuote,
          }
        }),
    )
    for (const r of results) {
      if (r.status === 'fulfilled') {
        out[r.value.id] = r.value.quote
      }
    }
    return out
  }
}

const candleCache = new Map<string, { at: number; points: ChartPoint[] }>()

const TIMEFRAME_CONFIG: Record<ChartTimeframe, { interval: string; limit: number }> = {
  '24H': { interval: '15m', limit: 96 },
  '7D': { interval: '1h', limit: 168 },
  '30D': { interval: '4h', limit: 180 },
  '90D': { interval: '1d', limit: 90 },
}

export async function fetchCandles(
  binanceSymbol: string,
  timeframe: ChartTimeframe,
): Promise<ChartPoint[]> {
  const key = binanceSymbol + '::' + timeframe
  const cached = candleCache.get(key)
  if (cached && Date.now() - cached.at < 60_000) {
    return cached.points
  }

  const cfg = TIMEFRAME_CONFIG[timeframe]
  const url =
    BINANCE_REST +
    '/api/v3/klines?symbol=' +
    encodeURIComponent(binanceSymbol) +
    '&interval=' +
    cfg.interval +
    '&limit=' +
    cfg.limit

  const raw = await fetchJson<unknown[][]>(url, 8000)
  const points: ChartPoint[] = raw.map((k) => ({
    time: Math.floor(Number(k[0]) / 1000),
    high: Number(k[2]),
    low: Number(k[3]),
    price: Number(k[4]),
    volume: Number(k[5]),
  }))
  candleCache.set(key, { at: Date.now(), points })
  return points
}

export function subscribeLiveTicks(
  binanceSymbols: string[],
  onTick: (binanceSymbol: string, price: number, change24hPct?: number) => void,
  onOpenState: (connected: boolean) => void,
): () => void {
  if (binanceSymbols.length === 0 || typeof WebSocket === 'undefined') {
    onOpenState(false)
    return () => {}
  }

  let closed = false
  let ws: WebSocket | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let attempt = 0

  const streams = binanceSymbols.map((s) => s.toLowerCase() + '@miniTicker').join('/')
  const url = BINANCE_WS + '/stream?streams=' + streams

  const connect = () => {
    if (closed) return
    try {
      ws = new WebSocket(url)
      ws.onopen = () => {
        attempt = 0
        onOpenState(true)
      }
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data)) as {
            data?: { s?: string; c?: string; o?: string }
          }
          const d = msg.data
          if (!d?.s || !d?.c) return
          const price = Number(d.c)
          const open = Number(d.o)
          if (!Number.isFinite(price) || price <= 0) return
          const pct = Number.isFinite(open) && open > 0 ? ((price - open) / open) * 100 : undefined
          onTick(d.s, price, pct)
        } catch {
          // ignore malformed frame
        }
      }
      ws.onclose = () => {
        onOpenState(false)
        if (!closed && attempt < 5) {
          attempt += 1
          reconnectTimer = setTimeout(connect, Math.min(1500 * attempt, 8000))
        }
      }
      ws.onerror = () => {
        ws?.close()
      }
    } catch {
      onOpenState(false)
    }
  }

  connect()

  return () => {
    closed = true
    if (reconnectTimer) clearTimeout(reconnectTimer)
    onOpenState(false)
    try {
      ws?.close()
    } catch {
      // ignore
    }
  }
}

export async function fetchGlobalMarket(): Promise<GlobalMarketSnapshot> {
  try {
    const arr = await fetchJson<
      Array<{
        total_mcap?: number
        total_volume?: number
        btc_d?: string | number
        eth_d?: string | number
        mcap_change?: string | number
        coins_count?: number
      }>
    >(COINLORE_GLOBAL, 6000)
    const g = arr?.[0]
    if (!g || !g.total_mcap) throw new Error('Invalid CoinLore payload')
    const snap: GlobalMarketSnapshot = {
      totalMarketCapUsd: Number(g.total_mcap),
      marketCapChange24hPct: Number(g.mcap_change ?? 0),
      totalVolume24hUsd: Number(g.total_volume ?? 0),
      btcDominance: Number(g.btc_d ?? 55),
      ethDominance: Number(g.eth_d ?? 12),
      activeCoins: Number(g.coins_count ?? 14000),
      source: 'CoinLore Live',
      updatedAt: Date.now(),
    }
    writeCache(LS_GLOBAL_KEY, snap)
    return snap
  } catch {
    const cached = readCache<GlobalMarketSnapshot>(LS_GLOBAL_KEY)
    if (cached) return { ...cached, source: 'Cached Snapshot' }
    return FALLBACK_GLOBAL
  }
}

export async function fetchFearGreed(): Promise<FearGreedData> {
  try {
    const res = await fetchJson<{
      data?: Array<{ value: string; value_classification: string; timestamp: string }>
    }>(FNG_URL, 6000)
    const rows = res.data ?? []
    if (rows.length === 0) throw new Error('Empty FNG')
    const history = rows.map((r) => ({
      value: Number(r.value),
      classification: r.value_classification,
      timestamp: Number(r.timestamp),
    }))
    const data: FearGreedData = {
      current: history[0],
      history,
      source: 'Alternative.me Live',
    }
    writeCache(LS_FNG_KEY, data)
    return data
  } catch {
    const cached = readCache<FearGreedData>(LS_FNG_KEY)
    if (cached) return { ...cached, source: 'Cached Snapshot' }
    return FALLBACK_FNG
  }
}

export async function fetchEurRate(): Promise<number> {
  try {
    const res = await fetchJson<{ rates?: { EUR?: number } }>(FX_PRIMARY, 5000)
    const rate = res.rates?.EUR
    if (rate && Number.isFinite(rate)) {
      writeCache(LS_FX_KEY, rate)
      return rate
    }
  } catch {
    // try backup
  }
  try {
    const res = await fetchJson<{ rates?: { EUR?: number } }>(FX_BACKUP, 5000)
    const rate = res.rates?.EUR
    if (rate && Number.isFinite(rate)) {
      writeCache(LS_FX_KEY, rate)
      return rate
    }
  } catch {
    // fall through
  }
  return readCache<number>(LS_FX_KEY) ?? 0.92
}

export async function fetchSpxSnapshot(): Promise<SpxSnapshot> {
  const url = import.meta.env.BASE_URL + 'data/spx.json'
  const raw = await fetchJson<{
    symbol?: string
    source?: string
    savedAt?: number
    daily?: SpxDailyPoint[]
  }>(url, 6000)

  const daily = (raw.daily ?? []).filter((d) => Number.isFinite(d.close) && d.close > 0)
  const latest = daily[daily.length - 1]
  const prev = daily[daily.length - 2] ?? latest
  const latestPrice = latest?.close ?? 6000
  const change24hPct = prev?.close ? ((latestPrice - prev.close) / prev.close) * 100 : 0

  return {
    latestPrice,
    change24hPct,
    daily,
    savedAt: raw.savedAt ?? Date.now(),
    source: raw.source ?? 'S&P 500 Snapshot',
  }
}

export function computeMarketRegime(
  quotes: Record<string, TickerQuote>,
  global: GlobalMarketSnapshot | null,
  fng: FearGreedData | null,
  spx: SpxSnapshot | null,
): MarketRegime {
  const btc = quotes['btc']
  const eth = quotes['eth']
  const sol = quotes['sol']
  const changes = [btc?.change24hPct, eth?.change24hPct, sol?.change24hPct].filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v),
  )
  const avgMove = changes.length ? changes.reduce((a, b) => a + b, 0) / changes.length : 0
  const fngVal = fng?.current.value ?? 50
  const btcDom = global?.btcDominance ?? 56
  const spxMove = spx?.change24hPct ?? 0

  if (avgMove >= 1.5 && fngVal >= 45) {
    return {
      label: 'Risk-On',
      tone: 'emerald',
      headline: 'Broad buying momentum across major crypto assets',
      explanation:
        'Bitcoin and large-cap majors are up ' +
        avgMove.toFixed(1) +
        '% over the last 24h with sentiment at ' +
        fngVal +
        '/100 (' +
        (fng?.current.classification ?? 'Neutral') +
        ') and S&P 500 ' +
        (spxMove >= 0 ? 'steady' : 'soft') +
        ' (' +
        (spxMove >= 0 ? '+' : '') +
        spxMove.toFixed(2) +
        '%).',
    }
  }

  if (avgMove <= -1.5 || fngVal < 35) {
    return {
      label: 'Defensive',
      tone: 'amber',
      headline: 'Caution favored — downside pressure across majors',
      explanation:
        'Major coins averaged ' +
        avgMove.toFixed(1) +
        '% over the past 24h while Bitcoin dominance sits at ' +
        btcDom.toFixed(1) +
        '%. Sentiment is ' +
        (fng?.current.classification ?? 'Cautious') +
        ' (' +
        fngVal +
        '/100) — prioritize capital preservation over chasing rebounds.',
    }
  }

  return {
    label: 'Balanced',
    tone: 'indigo',
    headline: 'Range-bound session with calm volatility',
    explanation:
      'BTC, ETH, and SOL are trading near flat (' +
      (avgMove >= 0 ? '+' : '') +
      avgMove.toFixed(1) +
      '% 24h avg) with Fear & Greed at ' +
      fngVal +
      '/100 and BTC dominance at ' +
      btcDom.toFixed(1) +
      '%. Good conditions to review allocations without rushing.',
  }
}

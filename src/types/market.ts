export type Currency = 'USD' | 'EUR'
export type ThemeMode = 'dark' | 'light'
export type ActiveTab = 'overview' | 'portfolio' | 'macro'
export type ChartTimeframe = '24H' | '7D' | '30D' | '90D'
export type SpxTimeframe = '30D' | '90D' | '1Y' | '5Y'
export type ConnectionState = 'live' | 'synced' | 'cached'

export interface CoinMeta {
  id: string
  symbol: string
  name: string
  binanceSymbol: string
  coinbaseProduct?: string
  accent: string
  category: 'Layer 1' | 'Layer 2' | 'DeFi' | 'AI & Infra' | 'Payments' | 'Meme'
  isDefault?: boolean
}

export interface TickerQuote {
  symbol: string
  binanceSymbol: string
  price: number
  change24hPct: number
  high24h: number
  low24h: number
  volume24hUsd: number
  updatedAt: number
}

export interface ChartPoint {
  time: number // unix seconds
  price: number
  high: number
  low: number
  volume: number
}

export interface GlobalMarketSnapshot {
  totalMarketCapUsd: number
  marketCapChange24hPct: number
  totalVolume24hUsd: number
  btcDominance: number
  ethDominance: number
  activeCoins: number
  source: 'CoinLore Live' | 'Cached Snapshot'
  updatedAt: number
}

export interface FearGreedReading {
  value: number
  classification: string
  timestamp: number
}

export interface FearGreedData {
  current: FearGreedReading
  history: FearGreedReading[]
  source: 'Alternative.me Live' | 'Cached Snapshot'
}

export interface SpxDailyPoint {
  time: number // unix seconds
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface SpxSnapshot {
  latestPrice: number
  change24hPct: number
  daily: SpxDailyPoint[]
  savedAt: number
  source: string
}

export interface MarketRegime {
  label: 'Risk-On' | 'Balanced' | 'Defensive'
  tone: 'emerald' | 'indigo' | 'amber'
  headline: string
  explanation: string
}

import type { CoinMeta } from '../types/market'

export const DEFAULT_COINS: CoinMeta[] = [
  {
    id: 'btc',
    symbol: 'BTC',
    name: 'Bitcoin',
    binanceSymbol: 'BTCUSDT',
    coinbaseProduct: 'BTC-USD',
    accent: '#F7931A',
    category: 'Layer 1',
    isDefault: true,
  },
  {
    id: 'eth',
    symbol: 'ETH',
    name: 'Ethereum',
    binanceSymbol: 'ETHUSDT',
    coinbaseProduct: 'ETH-USD',
    accent: '#627EEA',
    category: 'Layer 1',
    isDefault: true,
  },
  {
    id: 'sol',
    symbol: 'SOL',
    name: 'Solana',
    binanceSymbol: 'SOLUSDT',
    coinbaseProduct: 'SOL-USD',
    accent: '#14F195',
    category: 'Layer 1',
    isDefault: true,
  },
  {
    id: 'ada',
    symbol: 'ADA',
    name: 'Cardano',
    binanceSymbol: 'ADAUSDT',
    coinbaseProduct: 'ADA-USD',
    accent: '#0066FF',
    category: 'Layer 1',
    isDefault: true,
  },
]

export const COIN_CATALOG: CoinMeta[] = [
  ...DEFAULT_COINS,
  { id: 'xrp', symbol: 'XRP', name: 'XRP', binanceSymbol: 'XRPUSDT', coinbaseProduct: 'XRP-USD', accent: '#38BDF8', category: 'Payments' },
  { id: 'bnb', symbol: 'BNB', name: 'BNB', binanceSymbol: 'BNBUSDT', accent: '#F3BA2F', category: 'Layer 1' },
  { id: 'doge', symbol: 'DOGE', name: 'Dogecoin', binanceSymbol: 'DOGEUSDT', coinbaseProduct: 'DOGE-USD', accent: '#C2A633', category: 'Meme' },
  { id: 'avax', symbol: 'AVAX', name: 'Avalanche', binanceSymbol: 'AVAXUSDT', coinbaseProduct: 'AVAX-USD', accent: '#E84142', category: 'Layer 1' },
  { id: 'link', symbol: 'LINK', name: 'Chainlink', binanceSymbol: 'LINKUSDT', coinbaseProduct: 'LINK-USD', accent: '#375BD2', category: 'AI & Infra' },
  { id: 'sui', symbol: 'SUI', name: 'Sui', binanceSymbol: 'SUIUSDT', coinbaseProduct: 'SUI-USD', accent: '#4DA2FF', category: 'Layer 1' },
  { id: 'dot', symbol: 'DOT', name: 'Polkadot', binanceSymbol: 'DOTUSDT', coinbaseProduct: 'DOT-USD', accent: '#E6007A', category: 'Layer 1' },
  { id: 'near', symbol: 'NEAR', name: 'NEAR Protocol', binanceSymbol: 'NEARUSDT', coinbaseProduct: 'NEAR-USD', accent: '#00EC97', category: 'AI & Infra' },
  { id: 'arb', symbol: 'ARB', name: 'Arbitrum', binanceSymbol: 'ARBUSDT', coinbaseProduct: 'ARB-USD', accent: '#28A0F0', category: 'Layer 2' },
  { id: 'op', symbol: 'OP', name: 'Optimism', binanceSymbol: 'OPUSDT', coinbaseProduct: 'OP-USD', accent: '#FF0420', category: 'Layer 2' },
  { id: 'uni', symbol: 'UNI', name: 'Uniswap', binanceSymbol: 'UNIUSDT', coinbaseProduct: 'UNI-USD', accent: '#FF007A', category: 'DeFi' },
  { id: 'aave', symbol: 'AAVE', name: 'Aave', binanceSymbol: 'AAVEUSDT', coinbaseProduct: 'AAVE-USD', accent: '#B6509E', category: 'DeFi' },
  { id: 'ltc', symbol: 'LTC', name: 'Litecoin', binanceSymbol: 'LTCUSDT', coinbaseProduct: 'LTC-USD', accent: '#94A3B8', category: 'Payments' },
  { id: 'trx', symbol: 'TRX', name: 'TRON', binanceSymbol: 'TRXUSDT', accent: '#EF0027', category: 'Payments' },
  { id: 'ton', symbol: 'TON', name: 'Toncoin', binanceSymbol: 'TONUSDT', accent: '#0098EA', category: 'Layer 1' },
  { id: 'hbar', symbol: 'HBAR', name: 'Hedera', binanceSymbol: 'HBARUSDT', coinbaseProduct: 'HBAR-USD', accent: '#A855F7', category: 'Layer 1' },
  { id: 'render', symbol: 'RENDER', name: 'Render', binanceSymbol: 'RENDERUSDT', coinbaseProduct: 'RENDER-USD', accent: '#EC4899', category: 'AI & Infra' },
  { id: 'fet', symbol: 'FET', name: 'Artificial Superintelligence', binanceSymbol: 'FETUSDT', coinbaseProduct: 'FET-USD', accent: '#818CF8', category: 'AI & Infra' },
  { id: 'inj', symbol: 'INJ', name: 'Injective', binanceSymbol: 'INJUSDT', coinbaseProduct: 'INJ-USD', accent: '#00F2FE', category: 'DeFi' },
  { id: 'atom', symbol: 'ATOM', name: 'Cosmos', binanceSymbol: 'ATOMUSDT', coinbaseProduct: 'ATOM-USD', accent: '#6F7390', category: 'Layer 1' },
  { id: 'xlm', symbol: 'XLM', name: 'Stellar', binanceSymbol: 'XLMUSDT', coinbaseProduct: 'XLM-USD', accent: '#64748B', category: 'Payments' },
  { id: 'apt', symbol: 'APT', name: 'Aptos', binanceSymbol: 'APTUSDT', coinbaseProduct: 'APT-USD', accent: '#2DD4BF', category: 'Layer 1' },
]

export function findCoinById(id: string): CoinMeta | undefined {
  return COIN_CATALOG.find((c) => c.id === id)
}

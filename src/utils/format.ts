import type { Currency } from '../types/market'

export function currencySymbol(currency: Currency): string {
  return currency === 'EUR' ? '€' : '$'
}

export function convertCurrency(usd: number, currency: Currency, eurRate: number): number {
  return currency === 'EUR' ? usd * eurRate : usd
}

export function formatPrice(
  usd: number,
  currency: Currency,
  eurRate: number,
): string {
  const val = convertCurrency(usd, currency, eurRate)
  const sym = currencySymbol(currency)
  if (!Number.isFinite(val) || val <= 0) return sym + '0.00'
  if (val >= 1000) {
    return (
      sym +
      val.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    )
  }
  if (val >= 1) {
    return (
      sym +
      val.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 3,
      })
    )
  }
  return (
    sym +
    val.toLocaleString('en-US', {
      minimumFractionDigits: 4,
      maximumFractionDigits: 5,
    })
  )
}

export function formatCompactCurrency(
  usd: number,
  currency: Currency,
  eurRate: number,
): string {
  const val = convertCurrency(usd, currency, eurRate)
  const sym = currencySymbol(currency)
  const abs = Math.abs(val)
  const sign = val < 0 ? '-' : ''
  if (abs >= 1e12) return sign + sym + (abs / 1e12).toFixed(2) + 'T'
  if (abs >= 1e9) return sign + sym + (abs / 1e9).toFixed(2) + 'B'
  if (abs >= 1e6) return sign + sym + (abs / 1e6).toFixed(2) + 'M'
  if (abs >= 1e3) return sign + sym + (abs / 1e3).toFixed(1) + 'K'
  return sign + sym + abs.toFixed(2)
}

export function formatSignedCurrency(
  usd: number,
  currency: Currency,
  eurRate: number,
): string {
  const val = convertCurrency(usd, currency, eurRate)
  const sym = currencySymbol(currency)
  const sign = val > 0 ? '+' : val < 0 ? '-' : ''
  return (
    sign +
    sym +
    Math.abs(val).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  )
}

export function formatPct(pct: number): string {
  if (!Number.isFinite(pct)) return '0.00%'
  const sign = pct > 0 ? '+' : ''
  return sign + pct.toFixed(2) + '%'
}

export function formatChartTime(unixSec: number, timeframe: '24H' | '7D' | '30D' | '90D' | '1Y' | '5Y'): string {
  const d = new Date(unixSec * 1000)
  if (timeframe === '24H') {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  }
  if (timeframe === '5Y') {
    return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatTooltipTime(unixSec: number, includeTime: boolean): string {
  const d = new Date(unixSec * 1000)
  if (includeTime) {
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  }
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

import { useMemo, useState } from 'react'
import type { AssetDefinition, Timeframe } from '../types'
import { useAssetQuote, useChartData } from '../hooks/useChartData'
import { useLiveTicks } from '../hooks/useLiveTicks'
import { formatPrice } from '../services/financialApi'
import { FearGreedPie } from './FearGreedPie'
import { InteractiveChart } from './InteractiveChart'
import { MetricBadge } from './MetricBadge'
import { OfflineBanner } from './OfflineBanner'

interface Props {
  asset: AssetDefinition
  defaultTimeframe?: Timeframe
  shemitahCapable?: boolean
  compact?: boolean
  /** Optional DOM id suffix to avoid duplicate ids when the same asset is rendered twice. */
  idSuffix?: string
  /** Show remove control (user-added coins). */
  onRemove?: () => void
}

export function AssetCard({
  asset,
  defaultTimeframe = '1Y',
  shemitahCapable = false,
  compact = false,
  idSuffix = '',
  onRemove,
}: Props) {
  const [timeframe, setTimeframe] = useState<Timeframe>(defaultTimeframe)
  const [shemitahOn, setShemitahOn] = useState(false)
  const { data, isLoading, isFetching } = useChartData(asset.id, timeframe)
  const { data: quote } = useAssetQuote(asset.id)
  const { getLivePrice, wsLive } = useLiveTicks()

  const live = getLivePrice(asset.id)
  const price = live ?? quote?.price ?? data?.candles.at(-1)?.close ?? 0
  const changePct = quote?.changePercent24h ?? 0

  const priceLabel = useMemo(
    () => formatPrice(price, asset.unit, asset.isPercent),
    [price, asset.unit, asset.isPercent],
  )

  const unitHint =
    asset.unit === '%'
      ? 'Share of the market'
      : asset.unit === 'BTC'
        ? 'Priced in Bitcoin'
        : asset.unit === 'INDEX'
          ? 'Score from 0 to 100'
          : 'Price in US dollars'

  return (
    <article
      id={`asset-${asset.id}${idSuffix ? `-${idSuffix}` : ''}`}
      className="card-lift @container min-w-0 max-w-full overflow-x-hidden rounded-[1.25rem] border border-border/70 bg-surface-card/92 p-3 shadow-card backdrop-blur-md sm:p-4"
    >
      <header className="mb-3 flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h3 className="min-w-0 truncate font-display text-base font-semibold tracking-tight text-text sm:text-lg">
              {asset.name}
            </h3>
            <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] font-medium text-muted sm:text-xs">
              {asset.symbol}
            </span>
            {wsLive && asset.binanceSymbol && (
              <span className="hidden rounded-full bg-bullish/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-bullish sm:inline">
                WS
              </span>
            )}
          </div>
          <p className="mt-0.5 max-w-prose text-xs text-muted sm:text-[13px]">
            {asset.description ?? unitHint}
          </p>
        </div>

        <div className="flex min-w-0 flex-col items-end gap-1">
          <div className="flex max-w-full items-center gap-1.5">
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="pressable min-h-9 min-w-9 shrink-0 rounded-lg text-muted hover:bg-bearish/10 hover:text-bearish"
                aria-label={`Remove ${asset.symbol} from dashboard`}
                title="Remove from dashboard"
              >
                ×
              </button>
            )}
            <span className="max-w-full truncate font-mono text-xl font-bold tabular-nums tracking-tight text-text sm:text-2xl">
              {priceLabel}
            </span>
          </div>
          {asset.id !== 'fear-greed' && (
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                24h
              </span>
              <MetricBadge value={changePct} />
            </div>
          )}
        </div>
      </header>

      {asset.category === 'equity' && quote?.high52w != null && quote.low52w != null && (
        <div className="mb-3 grid grid-cols-2 gap-2 rounded-2xl bg-surface-elevated/60 p-2.5 text-xs sm:text-sm">
          <div className="min-w-0">
            <div className="text-muted">52-Week High</div>
            <div className="truncate font-mono font-semibold tabular-nums text-bullish">
              {formatPrice(quote.high52w)}
            </div>
          </div>
          <div className="min-w-0 text-right">
            <div className="text-muted">52-Week Low</div>
            <div className="truncate font-mono font-semibold tabular-nums text-bearish">
              {formatPrice(quote.low52w)}
            </div>
          </div>
        </div>
      )}

      <OfflineBanner status={data?.status} className="mb-2" />

      {asset.id === 'fear-greed' ? (
        <div className="grid min-w-0 gap-4">
          <FearGreedPie value={price} />
          <div className="min-w-0">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              Mood over time
            </p>
            <InteractiveChart
              candles={data?.candles ?? []}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              preferLine={asset.preferLine}
              isPercent={asset.isPercent}
              unit={asset.unit}
              showVolume={false}
              showSMA={false}
              height={compact ? 220 : 260}
              loading={isLoading || (isFetching && !data)}
              className="min-w-0"
            />
          </div>
        </div>
      ) : (
        <InteractiveChart
          candles={data?.candles ?? []}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          preferLine={asset.preferLine}
          isPercent={asset.isPercent}
          unit={asset.unit}
          showVolume={!asset.preferLine}
          showSMA={!asset.preferLine}
          shemitahOverlay={shemitahCapable}
          shemitahEnabled={shemitahOn}
          onToggleShemitah={setShemitahOn}
          height={compact ? 240 : 300}
          loading={isLoading || (isFetching && !data)}
        />
      )}
    </article>
  )
}

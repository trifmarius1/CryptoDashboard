import { useCallback, useEffect, useMemo, useState } from 'react'
import { ASSETS, SECTION_META } from '../constants/assets'
import type { AssetCategory, NavSection } from '../types'
import { useCustomCrypto } from '../hooks/useCustomCrypto'
import { useLiveTicks } from '../hooks/useLiveTicks'
import { isCoreCryptoId } from '../services/customCrypto'
import { AddCryptoModal } from './AddCryptoModal'
import { AssetCard } from './AssetCard'
import { BrandLogo } from './BrandLogo'
import { HeaderTicker } from './HeaderTicker'
import { MobileNav } from './MobileNav'
import { PortfolioTracker } from './PortfolioTracker'
import { ShemitahWidget } from './ShemitahWidget'
import { Sidebar } from './Sidebar'

const SECTION_ORDER: AssetCategory[] = [
  'crypto',
  'equity',
  'aggregate',
  'macro',
  'pair',
]

export function Dashboard() {
  const [section, setSection] = useState<NavSection>('dashboard')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [addCryptoOpen, setAddCryptoOpen] = useState(false)
  const { wsLive } = useLiveTicks()
  const { custom, remove: removeCustom } = useCustomCrypto()

  const scrollToAsset = useCallback((assetId: string) => {
    requestAnimationFrame(() => {
      document
        .getElementById(`asset-${assetId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  const navigate = useCallback(
    (next: NavSection, assetId?: string) => {
      if (assetId) {
        setSection('dashboard')
        setTimeout(() => scrollToAsset(assetId), 60)
        return
      }

      setSection(next)

      try {
        if (next === 'dashboard') {
          const { pathname, search } = window.location
          window.history.replaceState(null, '', `${pathname}${search}`)
        } else {
          window.history.replaceState(null, '', `#${next}`)
        }
      } catch {
        /* ignore */
      }

      requestAnimationFrame(() => {
        if (next === 'macro') {
          document
            .getElementById('section-equity')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          return
        }
        window.scrollTo({ top: 0, behavior: 'smooth' })
      })
    },
    [scrollToAsset],
  )

  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    if (hash === 'shemitah') setSection('shemitah')
    if (hash === 'macro') setSection('macro')
    if (hash === 'portfolio') setSection('portfolio')
  }, [])

  const grouped = useMemo(() => {
    return SECTION_ORDER.map((cat) => {
      const core = ASSETS.filter((a) => a.category === cat)
      const extras = cat === 'crypto' ? custom : []
      return {
        cat,
        meta: SECTION_META[cat],
        assets: [...core, ...extras],
      }
    }).filter((g) => g.assets.length)
  }, [custom])

  const sectionTitle: Record<NavSection, { title: string; subtitle: string; lede: string }> = {
    dashboard: {
      title: 'Market Overview',
      subtitle: 'Live crypto, equity benchmarks & aggregates',
      lede: 'The big number on each card is the current price. Green means it went up in the last 24 hours. Red means it went down. Use Hours / Days / Years under a chart to zoom.',
    },
    macro: {
      title: 'Macro Desk',
      subtitle: 'S&P 500 correlation and market-cap structure',
      lede: 'This page compares crypto to the S&P 500 stock index and shows how large the whole crypto market is.',
    },
    portfolio: {
      title: 'Live Portfolio',
      subtitle: 'Holdings · USD/EUR valuation · local backup',
      lede: 'Add how much you hold. Totals stay on this device — nothing is sent to a server.',
    },
    shemitah: {
      title: 'Shemitah Cycles',
      subtitle: 'Seven-year sabbatical market intelligence',
      lede: 'Historical 7-year bands on Bitcoin and the S&P 500. Educational only — not a forecast or advice.',
    },
  }

  const heading = sectionTitle[section]
  const showMarketFeed = section === 'dashboard' || section === 'macro'

  return (
    <div className="relative flex min-h-dvh w-full max-w-[100vw] overflow-x-hidden text-text">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <div
        className="ambient-orb pointer-events-none fixed left-[18%] top-[10%] h-56 w-56 rounded-full bg-accent/12 blur-3xl"
        aria-hidden
      />
      <div
        className="ambient-orb pointer-events-none fixed bottom-[8%] right-[6%] h-64 w-64 rounded-full bg-amber/10 blur-3xl"
        style={{ animationDelay: '2.5s' }}
        aria-hidden
      />

      <Sidebar
        activeSection={section}
        onNavigate={navigate}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        wsLive={wsLive}
      />

      <div className="relative z-[1] flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border/40 bg-surface/80 backdrop-blur-2xl">
          <div
            className="flex min-h-14 items-center gap-3 px-3 py-2 sm:px-4 lg:px-6"
            style={{
              paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
              paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
              paddingTop: 'max(0.25rem, env(safe-area-inset-top))',
            }}
          >
            <button
              type="button"
              className="pressable flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-2xl bg-white/[0.04] text-text ring-1 ring-border/70 hover:bg-white/[0.07] lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <div className="hidden items-center lg:flex">
              <BrandLogo size={32} compact className="mr-3 opacity-90" />
            </div>

            <div className="min-w-0 flex-1 animate-fade-in" key={section}>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h1 className="font-display min-w-0 truncate text-[1.05rem] font-semibold tracking-tight text-text sm:text-xl">
                  {heading.title}
                </h1>
                <span className="hidden rounded-full bg-accent/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent ring-1 ring-accent/25 sm:inline">
                  Easy read
                </span>
              </div>
              <p className="hidden truncate text-[12px] font-medium text-muted sm:block">
                {heading.subtitle}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('portfolio')}
                className="pressable hidden min-h-10 items-center gap-1.5 rounded-full bg-accent px-3 text-[11px] font-bold text-ink hover:brightness-110 md:inline-flex xl:hidden"
              >
                Portfolio
              </button>
              <span
                className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-bold tracking-wide sm:inline-flex ${
                  wsLive
                    ? 'bg-bullish/12 text-bullish ring-1 ring-bullish/25'
                    : 'bg-white/[0.04] text-muted ring-1 ring-border/60'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${wsLive ? 'bg-bullish animate-soft-pulse' : 'bg-muted'}`}
                />
                {wsLive ? 'WebSocket live' : 'REST mode'}
              </span>
            </div>
          </div>
          <HeaderTicker />
        </header>

        <main
          id="main-content"
          className="page-enter min-w-0 max-w-full flex-1 overflow-x-hidden px-3 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-5 sm:px-4 sm:pt-6 lg:px-6 lg:pb-8"
          key={`main-${section}`}
          style={{
            minHeight: 'calc(100dvh - 7rem)',
            paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
            paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
          }}
        >
          <p className="mb-5 max-w-3xl text-sm leading-relaxed text-text-secondary">
            {heading.lede}
          </p>

          {section === 'shemitah' ? (
            <ShemitahWidget />
          ) : section === 'portfolio' ? (
            <PortfolioTracker variant="page" />
          ) : (
            <div className="space-y-9">
              {showMarketFeed &&
                grouped.map(({ cat, meta, assets }) => {
                  if (
                    section === 'macro' &&
                    cat !== 'equity' &&
                    cat !== 'aggregate' &&
                    cat !== 'macro'
                  ) {
                    return null
                  }
                  return (
                    <section
                      key={cat}
                      id={`section-${cat}`}
                      className="scroll-mt-28"
                      aria-labelledby={`heading-${cat}`}
                    >
                      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 animate-fade-up">
                        <div className="min-w-0 max-w-full">
                          <h2
                            id={`heading-${cat}`}
                            className="font-display text-fluid-lg font-semibold tracking-tight text-text"
                          >
                            {meta.title}
                          </h2>
                          <p className="mt-0.5 max-w-2xl text-xs font-medium text-muted sm:text-sm">
                            {meta.subtitle}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {cat === 'crypto' && section === 'dashboard' && (
                            <button
                              type="button"
                              onClick={() => setAddCryptoOpen(true)}
                              className="pressable inline-flex min-h-10 items-center gap-1.5 rounded-full bg-accent px-3.5 text-xs font-bold text-ink hover:brightness-110"
                            >
                              <span className="text-base leading-none" aria-hidden>
                                +
                              </span>
                              Add crypto
                            </button>
                          )}
                          <span className="rounded-full bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] font-semibold text-muted ring-1 ring-border/50">
                            {assets.length} {assets.length === 1 ? 'chart' : 'charts'}
                          </span>
                        </div>
                      </div>

                      <div
                        className={
                          cat === 'equity' || cat === 'macro'
                            ? 'grid min-w-0 gap-4'
                            : 'grid min-w-0 gap-4 md:grid-cols-2'
                        }
                      >
                        {assets.map((asset) => (
                          <AssetCard
                            key={asset.id}
                            asset={asset}
                            defaultTimeframe="1Y"
                            shemitahCapable={
                              asset.id === 'spx' || asset.id === 'btc-usd'
                            }
                            compact={
                              cat === 'pair' ||
                              cat === 'aggregate' ||
                              cat === 'macro'
                            }
                            onRemove={
                              cat === 'crypto' && !isCoreCryptoId(asset.id)
                                ? () => removeCustom(asset.id)
                                : undefined
                            }
                          />
                        ))}
                      </div>
                    </section>
                  )
                })}

              {(section === 'dashboard' || section === 'macro') && (
                <div className="border-t border-border/60 pt-8">
                  <PortfolioTracker variant="page" />
                </div>
              )}

              {section === 'dashboard' && (
                <div className="border-t border-border/60 pt-8">
                  <ShemitahWidget />
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <MobileNav active={section} onChange={(s) => navigate(s)} />

      <AddCryptoModal
        open={addCryptoOpen}
        onClose={() => setAddCryptoOpen(false)}
        onAdded={(assetId) => {
          setSection('dashboard')
          setTimeout(() => scrollToAsset(assetId), 80)
        }}
      />
    </div>
  )
}

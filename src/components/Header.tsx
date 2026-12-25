import { Activity, Compass, LayoutDashboard, Moon, ShieldCheck, Sun } from 'lucide-react'
import type { ActiveTab, ConnectionState, Currency, ThemeMode } from '../types/market'

interface HeaderProps {
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
  currency: Currency
  onCurrencyChange: (c: Currency) => void
  theme: ThemeMode
  onToggleTheme: () => void
  connection: ConnectionState
}

const TABS: Array<{ id: ActiveTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'portfolio', label: 'Portfolio & Risk', icon: ShieldCheck },
  { id: 'macro', label: 'Macro & Cycles', icon: Compass },
]

export function Header({
  activeTab,
  onTabChange,
  currency,
  onCurrencyChange,
  theme,
  onToggleTheme,
  connection,
}: HeaderProps) {
  const statusConfig =
    connection === 'live'
      ? { label: 'Live', dot: 'bg-emerald-500', ring: 'bg-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400' }
      : connection === 'synced'
        ? { label: 'Synced', dot: 'bg-indigo-500', ring: 'bg-indigo-500/20', text: 'text-indigo-600 dark:text-indigo-400' }
        : { label: 'Cached', dot: 'bg-amber-500', ring: 'bg-amber-500/20', text: 'text-amber-600 dark:text-amber-400' }

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8">
        {/* Brand + Live Pill */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onTabChange('overview')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/12 border border-indigo-500/25">
              <Activity className="h-4.5 w-4.5 text-indigo-500 dark:text-indigo-400" strokeWidth={2.2} />
            </div>
            <div className="leading-tight">
              <div className="font-display text-[14px] sm:text-[15px] font-bold tracking-tight text-[var(--text-primary)] truncate">
                CryptoDashboard
              </div>
              <div className="hidden sm:block text-[11px] font-medium text-[var(--text-muted)]">
                Crypto &amp; Macro Clarity
              </div>
            </div>
          </button>

          <span
            className={
              'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 sm:px-2.5 py-1 text-[11px] font-medium ' +
              statusConfig.text
            }
            title={
              connection === 'live'
                ? 'Live WebSocket prices via Binance Vision'
                : connection === 'synced'
                  ? 'Synced via REST API'
                  : 'Showing cached snapshot'
            }
          >
            <span className="relative flex h-2 w-2">
              {connection === 'live' && (
                <span className={'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ' + statusConfig.dot} />
              )}
              <span className={'relative inline-flex h-2 w-2 rounded-full ' + statusConfig.dot} />
            </span>
            {statusConfig.label}
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={
                  'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ' +
                  (isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]')
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            )
          })}
        </nav>

        {/* Right Controls: USD/EUR + Theme */}
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Display currency"
            className="inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 text-xs font-semibold"
          >
            {(['USD', 'EUR'] as const).map((curr) => {
              const active = currency === curr
              return (
                <button
                  key={curr}
                  type="button"
                  onClick={() => onCurrencyChange(curr)}
                  className={
                    'rounded-md px-2 sm:px-2.5 py-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ' +
                    (active
                      ? 'bg-[var(--bg-surface-2)] text-[var(--text-primary)] shadow-2xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]')
                  }
                >
                  {curr}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  )
}

export function MobileBottomNav({
  activeTab,
  onTabChange,
}: {
  activeTab: ActiveTab
  onTabChange: (tab: ActiveTab) => void
}) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-3 px-2 py-2">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={
                'flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors ' +
                (isActive
                  ? 'text-indigo-500 dark:text-indigo-400'
                  : 'text-[var(--text-muted)]')
              }
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

import clsx from 'clsx'

interface Props {
  size?: number
  className?: string
  /** Show wordmark next to mark */
  withWordmark?: boolean
  compact?: boolean
}

/**
 * CryptoMacro brand — rising chart mark (SVG, sharp at any size).
 */
export function BrandLogo({
  size = 40,
  className,
  withWordmark = false,
  compact = false,
}: Props) {
  return (
    <div className={clsx('flex min-w-0 items-center gap-2.5', className)}>
      <span
        className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl ring-1 ring-accent/35 shadow-lg shadow-accent/10"
        style={{ width: size, height: size }}
      >
        <img
          src={`${import.meta.env.BASE_URL}logo-mark.svg`}
          alt=""
          width={size}
          height={size}
          className="h-full w-full object-cover"
          decoding="async"
        />
      </span>
      {withWordmark && (
        <div className="min-w-0">
          <div
            className={clsx(
              'truncate font-semibold tracking-tight text-text',
              compact ? 'text-sm' : 'font-display text-[1.05rem] leading-tight',
            )}
          >
            CryptoMacro
          </div>
          {!compact && (
            <div className="truncate text-[11px] font-medium text-muted">
              Live prices, explained simply
            </div>
          )}
        </div>
      )}
    </div>
  )
}

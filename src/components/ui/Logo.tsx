import { clsx } from 'clsx'

type Variant = 'customer' | 'partner' | 'rider'

const ART: Record<Variant, { src: string; ratio: number; label: string }> = {
  customer: { src: '/brand/qz-logo', ratio: 149 / 64, label: 'Quick Zaika' },
  partner: { src: '/brand/qz-partner-logo', ratio: 121 / 48, label: 'Zaika Partner' },
  rider: { src: '/brand/qz-rider-logo', ratio: 175 / 64, label: 'Zaika Rider' },
}
const MASCOT_RATIO = 196 / 160

interface LogoProps {
  variant?: Variant
  /** Logo height in px. */
  size?: number
  /** On dark (navy) grounds: mascot + white live-text wordmark. */
  inverse?: boolean
  /** false = panda mascot only (tight spaces). */
  showWordmark?: boolean
  className?: string
}

/**
 * Brand lockup built from the official Quick Zaika PNG artwork.
 * The artwork has a navy wordmark, so dark mode and navy grounds swap to the
 * mascot plus a white live-text wordmark to keep it legible.
 */
export function Logo({ variant = 'customer', size = 40, inverse, showWordmark = true, className }: LogoProps) {
  const art = ART[variant]

  const mascot = (h: number) => (
    <img
      src="/brand/qz-mascot.png"
      srcSet="/brand/qz-mascot.png 1x, /brand/qz-mascot@2x.png 2x"
      alt=""
      height={h}
      width={Math.round(h * MASCOT_RATIO)}
      className="shrink-0"
      style={{ height: h, width: 'auto' }}
    />
  )

  const textMark = (
    <span className="inline-flex items-center gap-2">
      {mascot(size)}
      <span className="font-display font-extrabold leading-none tracking-[-0.02em] whitespace-nowrap text-white" style={{ fontSize: size * 0.5 }}>
        Quick <span className="text-[#5B8CFF]">Zaika</span>
        {variant !== 'customer' && (
          <span className="ms-1.5 rounded-sm bg-saffron-500 px-1.5 py-0.5 align-middle font-sans font-semibold tracking-[0.04em] text-navy-900 uppercase" style={{ fontSize: Math.max(10, size * 0.26) }}>
            {variant === 'partner' ? 'Partner' : 'Rider'}
          </span>
        )}
      </span>
    </span>
  )

  if (!showWordmark)
    return (
      <span className={clsx('inline-flex', className)} dir="ltr">
        {mascot(size)}
        <span className="sr-only">{art.label}</span>
      </span>
    )

  if (inverse)
    return (
      <span className={clsx('inline-flex', className)} dir="ltr">
        {textMark}
        <span className="sr-only">{art.label}</span>
      </span>
    )

  return (
    <span className={clsx('inline-flex items-center', className)} dir="ltr">
      <img
        src={`${art.src}.png`}
        srcSet={`${art.src}.png 1x, ${art.src}@2x.png 2x`}
        alt={art.label}
        height={size}
        width={Math.round(size * art.ratio)}
        className="shrink-0 dark:hidden"
        style={{ height: size, width: 'auto' }}
      />
      <span className="hidden dark:inline-flex" aria-hidden>
        {textMark}
      </span>
    </span>
  )
}

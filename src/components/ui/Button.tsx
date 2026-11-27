import { clsx } from 'clsx'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

// Filled variants get a gradient, a coloured glow on hover and a light sweep (qz-shine needs overflow-hidden).
const FILLED = 'qz-shine relative isolate overflow-hidden hover:-translate-y-px'

const VARIANTS: Record<Variant, string> = {
  primary: clsx(FILLED, 'bg-brand-600 bg-gradient-brand text-ink-inverse shadow-[0_4px_14px_-6px_rgb(40_102_255/0.6)] hover:shadow-glow hover:brightness-110 dark:text-white'),
  // The one saffron action per screen (e.g. Place order). Text on saffron is always navy.
  accent: clsx(FILLED, 'bg-saffron-500 bg-gradient-saffron text-navy-900 shadow-[0_4px_14px_-6px_rgb(255_159_28/0.7)] hover:shadow-glow-saffron hover:brightness-105'),
  secondary: 'border border-border-strong bg-surface-0 text-ink hover:-translate-y-px hover:border-brand-600 hover:bg-brand-50 hover:text-brand-600 hover:shadow-card',
  ghost: 'text-ink hover:bg-surface-100',
  danger: clsx(FILLED, 'bg-danger-600 text-ink-inverse hover:shadow-[0_10px_24px_-8px_rgb(220_38_38/0.55)] hover:brightness-105'),
}

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3 text-body-sm',
  md: 'h-11 px-4 text-body',
  lg: 'h-13 px-6 text-body-lg',
}

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-[background-color,border-color,color,transform,filter,box-shadow] duration-200 ease-out-soft'

/** Button look for links (<Link className={buttonClass('secondary')}>), so we never nest a button in a link. */
export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', className?: string) =>
  clsx(BASE, 'active:translate-y-0 active:scale-[0.97]', VARIANTS[variant], SIZES[size], className)

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  block?: boolean
  loading?: boolean
  icon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  loading,
  icon,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        BASE,
        'enabled:active:translate-y-0 enabled:active:scale-[0.97]',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0',
        VARIANTS[variant],
        SIZES[size],
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-e-transparent" aria-hidden />
      ) : (
        icon
      )}
      {children}
    </button>
  )
}

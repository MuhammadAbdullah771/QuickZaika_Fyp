import { clsx } from 'clsx'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand-600 text-ink-inverse hover:bg-brand-700',
  // The one saffron action per screen (e.g. Place order). Text on saffron is always navy.
  accent: 'bg-saffron-500 text-navy-900 hover:brightness-95',
  secondary: 'border border-border-strong bg-surface-0 text-ink hover:bg-surface-100',
  ghost: 'text-ink hover:bg-surface-100',
  danger: 'bg-danger-600 text-ink-inverse hover:brightness-95',
}

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3 text-body-sm',
  md: 'h-11 px-4 text-body',
  lg: 'h-13 px-6 text-body-lg',
}

/** Button look for links (<Link className={buttonClass('secondary')}>), so we never nest a button in a link. */
export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', className?: string) =>
  clsx('inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-[background-color,color,transform,filter] duration-150 active:scale-[0.97]', VARIANTS[variant], SIZES[size], className)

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
        'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-[background-color,color,transform,filter] duration-150 enabled:active:scale-[0.97]',
        'disabled:cursor-not-allowed disabled:opacity-50',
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

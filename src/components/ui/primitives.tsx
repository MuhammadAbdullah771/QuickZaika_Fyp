import { clsx } from 'clsx'
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { Minus, Plus, Star } from 'lucide-react'

/* ------------------------------------------------------------------ Rating */

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 text-body-sm font-semibold tabular', className)}>
      <Star className="size-4 fill-saffron-500 text-saffron-500" aria-hidden />
      <span>{value.toFixed(1)}</span>
      {count !== undefined && <span className="font-normal text-ink-muted">({count > 999 ? `${(count / 1000).toFixed(1)}k` : count})</span>}
    </span>
  )
}

export function StarInput({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n}`}
          onClick={() => onChange(n)}
          className="rounded-sm p-1 hover:bg-surface-100"
        >
          <Star className={clsx('size-8', n <= value ? 'fill-saffron-500 text-saffron-500' : 'text-border-strong')} />
        </button>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------- Chip */

export function Chip({
  active,
  children,
  className,
  icon,
  ...rest
}: { active?: boolean; icon?: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={clsx(
        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-pill border px-3.5 text-body-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out-soft active:scale-95',
        active
          ? 'border-transparent bg-brand-600 bg-gradient-brand text-ink-inverse shadow-glow dark:text-white'
          : 'border-border bg-surface-0 text-ink hover:-translate-y-px hover:border-brand-600/50 hover:text-brand-600 hover:shadow-card',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}

export function Tag({ tone = 'neutral', children, className }: { tone?: 'neutral' | 'brand' | 'saffron' | 'success' | 'danger'; children: ReactNode; className?: string }) {
  const tones = {
    neutral: 'bg-surface-100 text-ink-muted',
    brand: 'bg-brand-50 text-brand-600',
    saffron: 'bg-saffron-500 text-navy-900',
    success: 'bg-success-50 text-success-600',
    danger: 'bg-danger-50 text-danger-600',
  }
  return <span className={clsx('inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-label font-semibold', tones[tone], className)}>{children}</span>
}

/* ------------------------------------------------------------------- Field */

const control =
  'w-full rounded-md border border-border-strong bg-surface-0 px-3.5 text-body text-ink placeholder:text-ink-muted/70 outline-none transition-[border-color,box-shadow,background-color] duration-200 hover:border-brand-600/60 focus:border-brand-600 focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--qz-brand-600)_16%,transparent)] aria-[invalid=true]:border-danger-600 aria-[invalid=true]:focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--qz-danger-600)_16%,transparent)] disabled:opacity-60'

interface FieldProps {
  label: string
  error?: string | null
  hint?: string
  trailing?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, FieldProps & InputHTMLAttributes<HTMLInputElement>>(function Input(
  { label, error, hint, trailing, className, id, ...rest },
  ref,
) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className={className}>
      <label htmlFor={fid} className="mb-1.5 block text-body-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={fid}
          aria-invalid={!!error || undefined}
          aria-describedby={error || hint ? `${fid}-msg` : undefined}
          className={clsx(control, 'h-12', trailing && 'pe-12')}
          {...rest}
        />
        {trailing && <div className="absolute inset-y-0 end-0 flex items-center pe-1.5">{trailing}</div>}
      </div>
      {(error || hint) && (
        <p id={`${fid}-msg`} className={clsx('mt-1.5 text-body-sm', error ? 'animate-msg text-danger-600' : 'text-ink-muted')}>
          {error || hint}
        </p>
      )}
    </div>
  )
})

export function Textarea({ label, error, hint, className, id, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className={className}>
      <label htmlFor={fid} className="mb-1.5 block text-body-sm font-semibold">
        {label}
      </label>
      <textarea id={fid} aria-invalid={!!error || undefined} className={clsx(control, 'min-h-24 py-3')} {...rest} />
      {(error || hint) && <p className={clsx('mt-1.5 text-body-sm', error ? 'text-danger-600' : 'text-ink-muted')}>{error || hint}</p>}
    </div>
  )
}

export function Select({ label, className, id, children, ...rest }: { label: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className={className}>
      <label htmlFor={fid} className="mb-1.5 block text-body-sm font-semibold">
        {label}
      </label>
      <select id={fid} className={clsx(control, 'h-12')} {...rest}>
        {children}
      </select>
    </div>
  )
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="block text-body font-semibold">{label}</span>
        {description && <span className="block text-body-sm text-ink-muted">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative h-7 w-12 shrink-0 rounded-pill transition-[background-color,box-shadow] duration-300',
          checked ? 'bg-brand-600 bg-gradient-brand shadow-glow' : 'bg-border-strong',
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 size-6 rounded-full bg-white shadow-[0_2px_6px_rgb(11_27_77/0.3)] transition-[inset-inline-start,width] duration-300 ease-spring',
            checked ? 'start-[22px]' : 'start-0.5',
          )}
        />
      </button>
    </label>
  )
}

/* --------------------------------------------------------- QuantityStepper */

export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 20,
  size = 'md',
  label,
  className,
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  size?: 'sm' | 'md'
  label: string
  className?: string
}) {
  const btn = clsx(
    'grid place-items-center rounded-pill text-brand-600 transition-[background-color,color,transform] duration-150 hover:bg-brand-600 hover:text-white enabled:active:scale-85 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-brand-600',
    size === 'sm' ? 'size-8' : 'size-10',
  )
  return (
    <div role="group" aria-label={label} className={clsx('inline-flex items-center rounded-pill border border-brand-600/30 bg-surface-0 shadow-card', className)}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="−">
        <Minus className="size-4" />
      </button>
      <span key={value} className={clsx('min-w-6 animate-pop text-center font-semibold tabular', size === 'sm' ? 'text-body-sm' : 'text-body')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="+">
        <Plus className="size-4" />
      </button>
    </div>
  )
}

/* ---------------------------------------------------------------- Skeleton */

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('skeleton', className)} aria-hidden />
}

/* -------------------------------------------------------------- EmptyState */

export function EmptyState({ icon, title, lead, action }: { icon: ReactNode; title: string; lead?: string; action?: ReactNode }) {
  return (
    <div className="flex animate-rise flex-col items-center px-6 py-14 text-center">
      <div className="relative mb-5 grid size-20 place-items-center">
        <span className="absolute inset-0 rounded-full bg-brand-600/10 motion-safe:animate-ping [animation-duration:2.6s]" aria-hidden />
        <span className="absolute inset-2 rounded-full bg-brand-50 ring-1 ring-brand-100" aria-hidden />
        <span className="relative grid size-12 animate-float-soft place-items-center rounded-full bg-brand-600 bg-gradient-brand text-white shadow-glow [&>svg]:size-6">{icon}</span>
      </div>
      <h3 className="text-h3 font-bold">{title}</h3>
      {lead && <p className="mt-1 max-w-sm text-body-sm text-ink-muted">{lead}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/* -------------------------------------------------------------------- Card */

export function Card({ className, children, as: As = 'div', interactive }: { className?: string; children: ReactNode; as?: 'div' | 'section' | 'article'; interactive?: boolean }) {
  return <As className={clsx('rounded-lg border border-border bg-surface-0 shadow-card', interactive && 'qz-lift', className)}>{children}</As>
}

/* ------------------------------------------------------------------ Avatar */

export function Avatar({ src, name, size = 40 }: { src?: string | null; name: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
  return src ? (
    <img src={src} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span
      className="grid shrink-0 place-items-center rounded-full bg-brand-100 font-semibold text-brand-700"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden
    >
      {initials}
    </span>
  )
}

/* ------------------------------------------------------------------ Alert */

export function Alert({ tone = 'danger', children }: { tone?: 'danger' | 'success' | 'warning' | 'brand'; children: ReactNode }) {
  const tones = {
    danger: 'bg-danger-50 text-danger-600 border-danger-600',
    success: 'bg-success-50 text-success-600 border-success-600',
    warning: 'bg-warning-50 text-warning-600 border-warning-600',
    brand: 'bg-brand-50 text-brand-600 border-brand-600',
  }
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={clsx('animate-msg rounded-md border-s-4 px-4 py-3 text-body-sm font-medium', tones[tone])}>
      {children}
    </div>
  )
}

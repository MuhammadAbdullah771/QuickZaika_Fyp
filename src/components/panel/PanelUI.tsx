import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { Search, TrendingDown, TrendingUp } from 'lucide-react'

/* -------------------------------------------------------------- PageHeader */

export function PageHeader({ title, lead, actions, className }: { title: string; lead?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={clsx('mb-6 flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="min-w-0">
        <h1 className="text-h1 font-extrabold tracking-[-0.01em]">{title}</h1>
        {lead && <p className="mt-1 text-body text-ink-muted">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/* ---------------------------------------------------------------- StatCard */

const ICON_TONES = {
  brand: 'bg-brand-600 bg-gradient-brand text-white shadow-glow',
  saffron: 'bg-saffron-500 bg-gradient-saffron text-navy-900 shadow-glow-saffron',
  success: 'bg-success-50 text-success-600 ring-1 ring-success-600/20',
  danger: 'bg-danger-50 text-danger-600 ring-1 ring-danger-600/20',
  navy: 'bg-navy-900 text-white shadow-raised',
}

// Soft corner wash behind each stat card, matching its icon tone.
const WASH_TONES = {
  brand: 'bg-brand-600/10',
  saffron: 'bg-saffron-500/15',
  success: 'bg-success-600/10',
  danger: 'bg-danger-600/10',
  navy: 'bg-navy-900/10 dark:bg-white/5',
}

export function StatCard({
  icon,
  label,
  value,
  delta,
  deltaLabel,
  tone = 'brand',
  invertDelta,
}: {
  icon: ReactNode
  label: string
  value: ReactNode
  /** Percent change vs the previous period. */
  delta?: number
  deltaLabel?: string
  tone?: keyof typeof ICON_TONES
  /** For metrics where going down is good (e.g. prep time). */
  invertDelta?: boolean
}) {
  const good = delta === undefined ? null : invertDelta ? delta <= 0 : delta >= 0
  return (
    <div className="qz-lift group relative overflow-hidden rounded-lg border border-border bg-surface-0 p-5 shadow-card">
      <span className={clsx('pointer-events-none absolute -end-10 -top-10 size-32 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125', WASH_TONES[tone])} aria-hidden />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-body-sm font-semibold text-ink-muted">{label}</p>
        <span className={clsx('grid size-11 shrink-0 place-items-center rounded-md transition-transform duration-300 ease-spring group-hover:scale-110 group-hover:-rotate-6 [&>svg]:size-5', ICON_TONES[tone])} aria-hidden>
          {icon}
        </span>
      </div>
      <p className="relative mt-1 animate-rise font-display text-h1 font-bold tabular">{value}</p>
      {delta !== undefined && (
        <p className="relative mt-1 flex items-center gap-1.5 text-label font-semibold">
          <span className={clsx('inline-flex items-center gap-0.5 rounded-sm px-1.5 py-0.5', good ? 'bg-success-50 text-success-600' : 'bg-danger-50 text-danger-600')}>
            {delta >= 0 ? <TrendingUp className="size-3.5" aria-hidden /> : <TrendingDown className="size-3.5" aria-hidden />}
            <span className="tabular">
              {delta >= 0 ? '+' : ''}
              {delta}%
            </span>
          </span>
          {deltaLabel && <span className="font-normal text-ink-muted">{deltaLabel}</span>}
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------- Panel */

export function Panel({ title, lead, action, children, className, bodyClassName }: { title?: ReactNode; lead?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <section className={clsx('rounded-lg border border-border bg-surface-0 shadow-card transition-shadow duration-300 hover:shadow-raised', className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-gradient-to-b from-surface-50/60 to-transparent px-5 py-4">
          <div className="min-w-0">
            {title && <h2 className="text-h3 font-bold">{title}</h2>}
            {lead && <p className="text-body-sm text-ink-muted">{lead}</p>}
          </div>
          {action}
        </div>
      )}
      {/* bodyClassName replaces the default padding (no class merging, so p-0 can't lose to p-5). */}
      <div className={bodyClassName ?? 'p-5'}>{children}</div>
    </section>
  )
}

/* ------------------------------------------------------------ Segmented */

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[]; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex max-w-full gap-1 overflow-x-auto rounded-md bg-surface-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={clsx(
            'inline-flex h-9 shrink-0 items-center gap-2 rounded-sm px-3 text-body-sm font-semibold transition-[background-color,color,box-shadow] duration-200',
            value === o.value ? 'bg-surface-0 text-brand-600 shadow-card' : 'text-ink-muted hover:bg-surface-0/50 hover:text-ink',
          )}
        >
          {o.label}
          {o.count !== undefined && (
            <span className={clsx('grid h-5 min-w-5 place-items-center rounded-pill px-1.5 text-[11px] font-bold tabular', value === o.value ? 'bg-brand-600 text-ink-inverse' : 'bg-surface-0 text-ink-muted')}>
              {o.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

/* ---------------------------------------------------------------- BarChart */

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(e!.contentRect.width))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

const niceMax = (v: number) => {
  const p = 10 ** Math.floor(Math.log10(Math.max(1, v)))
  const n = v / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p
}

export interface BarDatum {
  key: string
  label: string
  value: number
  /** Extra tooltip line, e.g. "14 orders". */
  detail?: string
}

/**
 * Single-series bar chart: one hue (brand), recessive grid, 4px rounded tops on the baseline,
 * hover/focus tooltip per bar, the latest bar labelled directly, and a screen-reader table.
 */
export function BarChart({ data, format, height = 240, caption }: { data: BarDatum[]; format: (v: number) => string; height?: number; caption: string }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const pad = { top: 28, right: 8, bottom: 28, left: 52 }
  const max = niceMax(Math.max(...data.map((d) => d.value)) * 1.08)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max)
  const innerW = Math.max(0, width - pad.left - pad.right)
  const innerH = height - pad.top - pad.bottom
  const band = innerW / data.length
  const barW = Math.min(44, band * 0.56)
  const y = (v: number) => pad.top + innerH - (v / max) * innerH
  const short = (v: number) => (v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v))
  const last = data.length - 1
  const active = hover ?? null
  // Thin out axis labels so they never collide; the latest bar always keeps its label.
  const labelStep = Math.max(1, Math.ceil(48 / Math.max(1, band)))

  return (
    <figure className="relative" dir="ltr">
      <div ref={ref} className="w-full" style={{ height }}>
        {width > 0 && (
          <svg width={width} height={height} role="img" aria-label={caption} className="overflow-visible">
            <defs>
              <linearGradient id="qz-bar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--qz-brand-600)" stopOpacity="0.85" />
                <stop offset="100%" stopColor="var(--qz-brand-600)" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="qz-bar-hot" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--qz-brand-600)" />
                <stop offset="100%" stopColor="var(--qz-brand-700)" />
              </linearGradient>
            </defs>
            {ticks.map((tv) => (
              <g key={tv}>
                <line x1={pad.left} x2={width - pad.right} y1={y(tv)} y2={y(tv)} stroke="var(--qz-border)" strokeDasharray={tv === 0 ? undefined : '3 4'} />
                <text x={pad.left - 10} y={y(tv)} dy="0.32em" textAnchor="end" className="fill-[var(--qz-ink-muted)] text-[11px] tabular">
                  {short(tv)}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const cx = pad.left + band * i + band / 2
              const h = Math.max(2, (d.value / max) * innerH)
              const top = pad.top + innerH - h
              const r = Math.min(4, barW / 2, h)
              const x0 = cx - barW / 2
              const dim = active !== null && active !== i
              return (
                <g
                  key={d.key}
                  tabIndex={0}
                  aria-label={`${d.label}: ${format(d.value)}${d.detail ? `, ${d.detail}` : ''}`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="outline-none"
                >
                  {/* Hit target wider and taller than the bar. */}
                  <rect x={pad.left + band * i} y={pad.top} width={band} height={innerH} fill="transparent" />
                  <path
                    d={`M${x0},${pad.top + innerH} V${top + r} Q${x0},${top} ${x0 + r},${top} H${x0 + barW - r} Q${x0 + barW},${top} ${x0 + barW},${top + r} V${pad.top + innerH} Z`}
                    fill={i === last || active === i ? 'url(#qz-bar-hot)' : 'url(#qz-bar)'}
                    opacity={dim ? 0.35 : 1}
                    className="animate-grow-y transition-opacity"
                    style={{ '--d': `${i * 35}ms` } as React.CSSProperties}
                  />
                  {i === last && active === null && (
                    <text x={cx} y={top - 8} textAnchor="middle" className="fill-[var(--qz-ink)] text-[12px] font-semibold tabular">
                      {format(d.value)}
                    </text>
                  )}
                  {((last - i) % labelStep === 0 || active === i) && (
                    <text x={cx} y={height - 8} textAnchor="middle" className={clsx('text-[11px]', active === i ? 'fill-[var(--qz-ink)] font-semibold' : 'fill-[var(--qz-ink-muted)]')}>
                      {d.label}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        )}
      </div>
      {active !== null && width > 0 && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full animate-[qz-fade_0.15s_ease-out] rounded-md border border-border bg-surface-0 px-3 py-2 shadow-raised transition-[left,top] duration-150 ease-out"
          style={{ left: pad.left + band * active + band / 2, top: y(data[active]!.value) - 10 }}
          role="status"
        >
          <p className="text-label text-ink-muted">{data[active]!.label}</p>
          <p className="text-body-sm font-bold tabular">{format(data[active]!.value)}</p>
          {data[active]!.detail && <p className="text-label text-ink-muted">{data[active]!.detail}</p>}
        </div>
      )}
      <table className="sr-only">
        <caption>{caption}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.key}>
              <th scope="row">{d.label}</th>
              <td>{format(d.value)}</td>
              {d.detail && <td>{d.detail}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/* ------------------------------------------------------------- Tables etc. */

const PILL_TONES = {
  neutral: 'bg-surface-100 text-ink-muted',
  brand: 'bg-brand-50 text-brand-600',
  success: 'bg-success-50 text-success-600',
  warning: 'bg-warning-50 text-warning-600',
  danger: 'bg-danger-50 text-danger-600',
}
export type PillTone = keyof typeof PILL_TONES

/** Generic status chip in the same style as the order StatusBadge: dot plus word, never colour alone. */
export function StatusPill({ tone, children, className }: { tone: PillTone; children: ReactNode; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-1 text-label font-semibold uppercase tracking-[0.06em]', PILL_TONES[tone], className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  )
}

/** Horizontally scrollable table with the panel's header style. Pass <tr> rows as children. */
export function Table({ head, children, minWidth = 720 }: { head: { label: ReactNode; end?: boolean; className?: string }[]; children: ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-start text-body-sm" style={{ minWidth }}>
        <thead className="bg-surface-50 text-label font-semibold uppercase tracking-[0.06em] text-ink-muted">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className={clsx('whitespace-nowrap px-5 py-3', h.end ? 'text-end' : 'text-start', h.className)}>
                {h.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  )
}

export function SearchField({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={clsx('relative block', className)}>
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-pill border border-border-strong bg-surface-0 ps-10 pe-4 text-body-sm outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-muted/70 hover:border-brand-600/60 focus:border-brand-600 focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--qz-brand-600)_16%,transparent)]"
      />
    </label>
  )
}

/** Small icon-only action button used in table rows. */
export function IconAction({ label, onClick, children, tone = 'neutral' }: { label: string; onClick: () => void; children: ReactNode; tone?: 'neutral' | 'danger' | 'success' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={clsx(
        'grid size-9 place-items-center rounded-md border border-border bg-surface-0 transition-colors [&>svg]:size-4',
        tone === 'danger' ? 'text-danger-600 hover:bg-danger-50' : tone === 'success' ? 'text-success-600 hover:bg-success-50' : 'text-ink-muted hover:bg-surface-100 hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}

/* ------------------------------------------------------------- MeterBar */

/** Horizontal bar for ranked lists (top items etc.). Single hue, value printed beside it in ink. */
export function MeterBar({ value, max, className }: { value: number; max: number; className?: string }) {
  return (
    <div className={clsx('h-2 w-full overflow-hidden rounded-pill bg-surface-100', className)} aria-hidden>
      <div className="h-full animate-grow-x rounded-pill bg-gradient-to-r from-brand-600 to-brand-700 rtl:bg-gradient-to-l" style={{ width: `${Math.max(3, (value / max) * 100)}%` }} />
    </div>
  )
}

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Bike, Check, Navigation, Star, Store } from 'lucide-react'
import { PageHeader, Panel } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatKm, formatPKR } from '@/lib/format'
import { minutesAgo, useNow } from '@/features/restaurant/orderUtils'
import { RESTAURANT_PINS, adminOrdersStore, assignRider, needsRider, ridersStore, type AdminRider } from '@/mocks/admin'

/** Map units → km. The illustrated map is roughly 12 km across. */
const KM_PER_UNIT = 0.12
const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]) * KM_PER_UNIT

export default function DispatchPage() {
  const { t } = useTranslation()
  const now = useNow()
  const orders = adminOrdersStore.useStore()
  const riders = ridersStore.useStore()
  const queue = orders.filter(needsRider).sort((a, b) => (b.status === 'ready_for_pickup' ? 1 : 0) - (a.status === 'ready_for_pickup' ? 1 : 0))
  const inTransit = orders.filter((o) => o.status === 'picked_up')
  const [selId, setSelId] = useState<number | null>(queue[0]?.id ?? null)
  const [justAssigned, setJustAssigned] = useState<string | null>(null)
  const sel = queue.find((o) => o.id === selId) ?? null
  const pin = sel ? RESTAURANT_PINS[sel.restaurant_id] : undefined

  const candidates = riders
    .filter((r) => r.verified && r.status === 'online')
    .map((r) => ({ r, km: pin ? dist([r.x, r.y], pin) : 0 }))
    .sort((a, b) => a.km - b.km)

  const assign = (rider: AdminRider) => {
    if (!sel) return
    assignRider(sel.id, rider.name)
    setJustAssigned(t('admin.assignedTo', { rider: rider.name, order: sel.order_number.slice(-4) }))
    setTimeout(() => setJustAssigned(null), 2600)
    setSelId(queue.find((o) => o.id !== sel.id)?.id ?? null)
  }

  return (
    <>
      <PageHeader title={t('admin.dispatchTitle')} lead={t('admin.dispatchLead')} />

      {justAssigned && (
        <div role="status" className="mb-4 flex items-center gap-2 rounded-md bg-success-50 px-4 py-3 text-body-sm font-semibold text-success-600">
          <Check className="size-4" aria-hidden />
          {justAssigned}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[360px_1fr] [&>*]:min-w-0">
        <div className="space-y-6">
          <Panel title={t('admin.needsRider')} lead={t('admin.needsRiderLead', { count: queue.length })} bodyClassName="p-3">
            <ul className="space-y-2">
              {queue.map((o) => {
                const mins = minutesAgo(o.placed_at, now)
                return (
                  <li key={o.id}>
                    <button
                      type="button"
                      onClick={() => setSelId(o.id)}
                      aria-pressed={sel?.id === o.id}
                      className={clsx(
                        'w-full rounded-md border p-3 text-start transition-colors',
                        sel?.id === o.id ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-600/20' : 'border-border bg-surface-0 hover:border-border-strong',
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-display text-h3 font-bold tabular">#{o.order_number.slice(-4)}</span>
                        <StatusBadge status={o.status} />
                      </span>
                      <span className="mt-1 block truncate text-body-sm font-semibold">{o.restaurant}</span>
                      <span className="flex items-center justify-between gap-2 text-label text-ink-muted">
                        <span className="truncate">
                          → {o.area} · {formatKm(o.distance_km)}
                        </span>
                        <span className={clsx('shrink-0 font-semibold tabular', mins >= 15 && 'text-danger-600')}>{t('partner.minAgo', { count: mins })}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
              {queue.length === 0 && (
                <li className="grid place-items-center gap-2 px-4 py-10 text-center">
                  <span className="grid size-12 place-items-center rounded-full bg-success-50 text-success-600">
                    <Check className="size-6" aria-hidden />
                  </span>
                  <span className="font-semibold">{t('admin.queueClear')}</span>
                  <span className="text-body-sm text-ink-muted">{t('admin.queueClearLead')}</span>
                </li>
              )}
            </ul>
          </Panel>

          <Panel title={t('admin.inTransit')} lead={t('admin.inTransitLead', { count: inTransit.length })} bodyClassName="p-0">
            <ul className="divide-y divide-border">
              {inTransit.map((o) => {
                const mins = minutesAgo(o.placed_at, now)
                return (
                  <li key={o.id} className="flex items-center gap-3 px-5 py-3">
                    <span className={clsx('grid size-9 shrink-0 place-items-center rounded-full', o.flag ? 'bg-danger-50 text-danger-600' : 'bg-brand-50 text-brand-600')}>
                      <Bike className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body-sm font-semibold">
                        {o.rider} · <span className="tabular">#{o.order_number.slice(-4)}</span>
                      </span>
                      <span className="block truncate text-label text-ink-muted">→ {o.area}</span>
                    </span>
                    <span className={clsx('shrink-0 text-label font-semibold tabular', o.flag ? 'text-danger-600' : 'text-ink-muted')}>{t('partner.minAgo', { count: mins })}</span>
                  </li>
                )
              })}
            </ul>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel bodyClassName="p-0" className="overflow-hidden">
            <CityMap riders={riders} highlight={pin} candidates={candidates.slice(0, 3).map((c) => c.r.id)} selRestaurant={sel?.restaurant_id} />
          </Panel>

          <Panel
            title={sel ? t('admin.nearest', { order: sel.order_number.slice(-4) }) : t('admin.availableRiders')}
            lead={sel ? t('admin.nearestLead', { restaurant: sel.restaurant, total: formatPKR(sel.total) }) : t('admin.pickOrder')}
            bodyClassName="p-0"
          >
            <ul className="divide-y divide-border">
              {candidates.map(({ r, km }, i) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3 sm:flex-nowrap">
                  <span className={clsx('grid size-10 shrink-0 place-items-center rounded-full font-bold', i === 0 && sel ? 'bg-saffron-500 text-navy-900' : 'bg-success-50 text-success-600')}>
                    <Bike className="size-[18px]" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold">{r.name}</span>
                      {i === 0 && sel && <span className="rounded-sm bg-saffron-50 px-1.5 py-0.5 text-label font-semibold text-saffron-700">{t('admin.bestMatch')}</span>}
                    </span>
                    <span className="flex items-center gap-2 text-label text-ink-muted">
                      <span className="inline-flex items-center gap-0.5">
                        <Star className="size-3 fill-saffron-500 text-saffron-500" aria-hidden />
                        {r.rating.toFixed(1)}
                      </span>
                      · {r.area} · {t('admin.cashHeld', { amount: formatPKR(r.cash_in_hand) })}
                    </span>
                  </span>
                  {sel && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-body-sm font-semibold tabular">
                      <Navigation className="size-3.5 text-ink-muted" aria-hidden />
                      {formatKm(km)}
                    </span>
                  )}
                  <Button size="sm" variant={i === 0 ? 'primary' : 'secondary'} disabled={!sel} onClick={() => assign(r)} className="shrink-0">
                    {t('admin.assign')}
                  </Button>
                </li>
              ))}
              {candidates.length === 0 && <li className="px-5 py-8 text-center text-body-sm text-ink-muted">{t('admin.noRidersFree')}</li>}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}

/* ------------------------------------------------------------- City map */

function CityMap({ riders, highlight, candidates, selRestaurant }: { riders: AdminRider[]; highlight?: [number, number]; candidates: number[]; selRestaurant?: number }) {
  const { t } = useTranslation()
  const visible = riders.filter((r) => r.verified && r.status !== 'offline')
  return (
    <div className="relative">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAF0F7] dark:bg-[#0E1A30]" dir="ltr">
        {/* Illustrated city: canal, river, ring road and a street grid. Decorative. */}
        <svg viewBox="0 0 100 62.5" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            <pattern id="qz-grid" width="6" height="6" patternUnits="userSpaceOnUse">
              <path d="M6 0H0V6" fill="none" stroke="currentColor" strokeWidth="0.15" className="text-[#C9D5E6] dark:text-[#1B2C4C]" />
            </pattern>
          </defs>
          <rect width="100" height="62.5" fill="url(#qz-grid)" />
          <rect x="8" y="10" width="14" height="9" rx="1.5" className="fill-[#D7EBDD] dark:fill-[#12301F]" />
          <rect x="70" y="44" width="12" height="8" rx="1.5" className="fill-[#D7EBDD] dark:fill-[#12301F]" />
          <path d="M-2 8 C 20 14, 30 2, 52 10 S 84 4, 104 12" fill="none" strokeWidth="3.2" className="stroke-[#BFD6F2] dark:stroke-[#17325C]" />
          <path d="M18 -2 C 30 20, 40 30, 46 64" fill="none" strokeWidth="1.1" className="stroke-[#A9C8EE] dark:stroke-[#1D3D6E]" />
          <ellipse cx="52" cy="33" rx="34" ry="21" fill="none" strokeWidth="1.3" className="stroke-white dark:stroke-[#22345A]" />
          <path d="M0 33 H100 M52 0 V62.5 M10 56 L92 12" fill="none" strokeWidth="1.6" className="stroke-white dark:stroke-[#22345A]" />
          <path d="M0 22 H100 M0 46 H100 M28 0 V62.5 M76 0 V62.5" fill="none" strokeWidth="0.7" className="stroke-white/90 dark:stroke-[#1B2C4C]" />
        </svg>

        {/* Area labels */}
        {[
          ['Gulberg', 50, 27],
          ['Johar Town', 14, 52],
          ['DHA', 90, 24],
          ['Model Town', 18, 86],
          ['Cantt', 60, 5],
          ['Iqbal Town', 11, 16],
          ['Bahria', 70, 93],
        ].map(([n, x, y]) => (
          <span key={n as string} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.12em] text-[#7D8FAB] dark:text-[#5A6E92]" style={{ left: `${x}%`, top: `${y}%` }}>
            {n}
          </span>
        ))}

        {highlight && <span className="absolute size-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-brand-600/40 bg-brand-600/5" style={{ left: `${highlight[0]}%`, top: `${highlight[1]}%` }} aria-hidden />}

        {Object.entries(RESTAURANT_PINS).map(([id, [x, y]]) => {
          const on = Number(id) === selRestaurant
          return (
            <span
              key={id}
              className={clsx('absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md shadow-raised ring-2 ring-white dark:ring-navy-900', on ? 'z-20 size-9 bg-saffron-500 text-navy-900' : 'z-10 size-6 bg-navy-900 text-saffron-500 dark:bg-saffron-500 dark:text-navy-900')}
              style={{ left: `${x}%`, top: `${y}%` }}
              aria-hidden
            >
              <Store className={on ? 'size-5' : 'size-3.5'} />
            </span>
          )
        })}

        {visible.map((r) => {
          const best = candidates.includes(r.id)
          return (
            <span
              key={r.id}
              className="group absolute z-10 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${r.x}%`, top: `${r.y}%` }}
              title={`${r.name} · ${t(`admin.rs.${r.status}`)}`}
            >
              {best && <span className="absolute inset-0 animate-ping rounded-full bg-success-600/50" aria-hidden />}
              <span className={clsx('relative grid size-7 place-items-center rounded-full text-white shadow-raised ring-2 ring-white dark:ring-navy-900', r.status === 'on_delivery' ? 'bg-brand-600' : 'bg-success-600')}>
                <Bike className="size-3.5" aria-hidden />
              </span>
              <span className="pointer-events-none absolute start-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-sm bg-navy-900/85 px-1.5 py-0.5 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">{r.name}</span>
            </span>
          )
        })}
      </div>

      <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border px-5 py-3 text-label font-semibold text-ink-muted">
        <li className="flex items-center gap-2">
          <span className="grid size-5 place-items-center rounded-full bg-success-600 text-white">
            <Bike className="size-3" aria-hidden />
          </span>
          {t('admin.rs.online')}
        </li>
        <li className="flex items-center gap-2">
          <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-white">
            <Bike className="size-3" aria-hidden />
          </span>
          {t('admin.rs.on_delivery')}
        </li>
        <li className="flex items-center gap-2">
          <span className="grid size-5 place-items-center rounded-sm bg-navy-900 text-saffron-500 dark:bg-saffron-500 dark:text-navy-900">
            <Store className="size-3" aria-hidden />
          </span>
          {t('panel.restaurants')}
        </li>
        <li className="ms-auto text-[11px] font-normal">{t('admin.mapNote')}</li>
      </ul>
    </div>
  )
}

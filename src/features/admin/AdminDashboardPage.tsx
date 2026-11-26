import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { AlarmClock, ArrowRight, Banknote, Bike, Clock, LifeBuoy, ReceiptText, Route, UserPlus, type LucideIcon } from 'lucide-react'
import { BarChart, MeterBar, PageHeader, Panel, StatCard } from '@/components/panel/PanelUI'
import { buttonClass } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatPKR } from '@/lib/format'
import { minutesAgo, useNow } from '@/features/restaurant/orderUtils'
import { CoverImage } from '@/components/ui/FoodImage'
import { REVENUE_30D, TODAY, adminOrdersStore, adminRestaurantsStore, needsRider, ridersStore, ticketsStore } from '@/mocks/admin'

const PIPELINE = ['pending', 'accepted', 'preparing', 'ready_for_pickup', 'picked_up'] as const

export default function AdminDashboardPage() {
  const { t, i18n } = useTranslation()
  const now = useNow()
  const orders = adminOrdersStore.useStore()
  const restaurants = adminRestaurantsStore.useStore()
  const riders = ridersStore.useStore()
  const tickets = ticketsStore.useStore()
  const loc = i18n.language === 'ur' ? 'ur-PK' : 'en-PK'

  const waiting = orders.filter((o) => o.status === 'pending' && minutesAgo(o.placed_at, now) >= 5).length
  const unassigned = orders.filter(needsRider).length
  const applications = restaurants.filter((r) => r.status === 'pending').length + riders.filter((r) => !r.verified).length
  const urgent = tickets.filter((x) => x.status === 'open' && (x.priority === 'urgent' || x.priority === 'high')).length

  const attention: { icon: LucideIcon; count: number; label: string; to: string; tone: 'danger' | 'saffron' | 'brand' }[] = [
    { icon: AlarmClock, count: waiting, label: t('admin.attWaiting'), to: '/admin/orders', tone: 'danger' },
    { icon: Route, count: unassigned, label: t('admin.attUnassigned'), to: '/admin/dispatch', tone: 'saffron' },
    { icon: UserPlus, count: applications, label: t('admin.attApplications'), to: '/admin/restaurants', tone: 'brand' },
    { icon: LifeBuoy, count: urgent, label: t('admin.attTickets'), to: '/admin/support', tone: 'danger' },
  ]

  const chart = REVENUE_30D.slice(-14).map((d) => ({
    key: d.date,
    label: new Date(d.date).toLocaleDateString(loc, { day: 'numeric', month: 'short' }),
    value: d.gmv,
    detail: t('admin.nOrders', { count: d.orders }),
  }))
  const gmv14 = chart.reduce((s, d) => s + d.value, 0)

  const pipeline = PIPELINE.map((s) => ({ status: s, count: orders.filter((o) => o.status === s).length }))
  const pipeMax = Math.max(1, ...pipeline.map((p) => p.count))

  const top = restaurants.filter((r) => r.status !== 'pending').sort((a, b) => b.revenue_30d - a.revenue_30d).slice(0, 5)
  const fleet = {
    busy: riders.filter((r) => r.status === 'on_delivery').length,
    free: riders.filter((r) => r.status === 'online').length,
    off: riders.filter((r) => r.status === 'offline' && r.verified).length,
    cash: riders.reduce((s, r) => s + r.cash_in_hand, 0),
  }
  const fleetTotal = Math.max(1, fleet.busy + fleet.free + fleet.off)

  return (
    <>
      <PageHeader
        title={t('admin.dashTitle')}
        lead={t('admin.dashLead', { date: new Date().toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' }) })}
        actions={
          <Link to="/admin/dispatch" className={buttonClass('primary')}>
            <Route className="size-5" aria-hidden />
            {t('admin.openDispatch')}
          </Link>
        }
      />

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {attention.map((a) => (
          <li key={a.to + a.label}>
            <Link
              to={a.to}
              className={clsx(
                'group flex items-center gap-3 rounded-lg border p-4 transition-colors',
                a.count === 0
                  ? 'border-border bg-surface-0 text-ink-muted'
                  : a.tone === 'danger'
                    ? 'border-danger-600/25 bg-danger-50 hover:border-danger-600/50'
                    : a.tone === 'saffron'
                      ? 'border-saffron-500/40 bg-saffron-50 hover:border-saffron-500'
                      : 'border-brand-600/20 bg-brand-50 hover:border-brand-600/50',
              )}
            >
              <span
                className={clsx(
                  'grid size-11 shrink-0 place-items-center rounded-md',
                  a.count === 0 ? 'bg-surface-100' : a.tone === 'danger' ? 'bg-danger-600 text-white' : a.tone === 'saffron' ? 'bg-saffron-500 text-navy-900' : 'bg-brand-600 text-white',
                )}
              >
                <a.icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-h2 font-bold leading-tight text-ink tabular">{a.count}</span>
                <span className="block truncate text-body-sm font-semibold">{a.label}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Banknote />} label={t('admin.gmvToday')} value={formatPKR(TODAY.gmv)} delta={TODAY.gmv_delta} deltaLabel={t('partner.vsLastWeek')} />
        <StatCard icon={<ReceiptText />} label={t('admin.ordersToday')} value={TODAY.orders} delta={TODAY.orders_delta} deltaLabel={t('partner.vsLastWeek')} tone="saffron" />
        <StatCard icon={<Clock />} label={t('admin.avgDelivery')} value={t('rest.minutes', { n: TODAY.avg_delivery })} delta={TODAY.avg_delivery_delta} deltaLabel={t('partner.vsLastWeek')} tone="success" invertDelta />
        <StatCard icon={<UserPlus />} label={t('admin.newCustomers')} value={TODAY.new_customers} delta={TODAY.new_customers_delta} deltaLabel={t('partner.vsLastWeek')} tone="navy" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr] [&>*]:min-w-0">
        <Panel title={t('admin.gmv14')} lead={t('admin.gmv14Lead', { amount: formatPKR(gmv14) })}>
          <BarChart data={chart} format={formatPKR} caption={t('admin.gmv14')} height={260} />
        </Panel>

        <Panel title={t('admin.pipeline')} lead={t('admin.pipelineLead')} action={<Link to="/admin/orders" className="text-body-sm font-semibold text-brand-600 hover:underline">{t('partner.viewAll')}</Link>}>
          <ul className="space-y-4">
            {pipeline.map((p) => (
              <li key={p.status} className="grid grid-cols-[minmax(0,1fr)_2.5rem] items-center gap-x-3 gap-y-1.5">
                <StatusBadge status={p.status} className="justify-self-start" />
                <span className="row-span-2 text-end font-display text-h3 font-bold tabular">{p.count}</span>
                <MeterBar value={p.count} max={pipeMax} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr] [&>*]:min-w-0">
        <Panel title={t('admin.topRestaurants')} lead={t('admin.last30')} bodyClassName="p-0" action={<Link to="/admin/reports" className="text-body-sm font-semibold text-brand-600 hover:underline">{t('panel.reports')}</Link>}>
          <ol className="divide-y divide-border">
            {top.map((r, i) => (
              <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-100 text-label font-bold tabular">{i + 1}</span>
                <CoverImage src={r.cover_url} alt="" seed={r.name} kind={r.cuisine} className="size-10 shrink-0 rounded-md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{r.name}</span>
                  <span className="block truncate text-body-sm text-ink-muted">
                    {r.area} · {t('admin.nOrders', { count: r.orders_30d })}
                  </span>
                </span>
                <span className="shrink-0 text-end font-semibold tabular">{formatPKR(r.revenue_30d)}</span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title={t('admin.fleet')} lead={t('admin.fleetLead')} action={<Link to="/admin/riders" className="text-body-sm font-semibold text-brand-600 hover:underline">{t('panel.riders')}</Link>}>
          <div className="flex h-3 overflow-hidden rounded-pill bg-surface-100" aria-hidden>
            <span className="h-full bg-brand-600" style={{ width: `${(fleet.busy / fleetTotal) * 100}%` }} />
            <span className="h-full border-s-2 border-surface-0 bg-success-600" style={{ width: `${(fleet.free / fleetTotal) * 100}%` }} />
          </div>
          <ul className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[
              { k: 'busy', v: fleet.busy, dot: 'bg-brand-600' },
              { k: 'free', v: fleet.free, dot: 'bg-success-600' },
              { k: 'off', v: fleet.off, dot: 'bg-border-strong' },
            ].map((x) => (
              <li key={x.k} className="rounded-md bg-surface-50 p-3">
                <p className="font-display text-h2 font-bold tabular">{x.v}</p>
                <p className="flex items-center justify-center gap-1.5 text-label font-semibold text-ink-muted">
                  <span className={clsx('size-2 rounded-full', x.dot)} aria-hidden />
                  {t(`admin.fleet_${x.k}`)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-3 rounded-md border border-saffron-500/40 bg-saffron-50 p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-saffron-500 text-navy-900">
              <Bike className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-body-sm font-semibold">{t('admin.cashWithRiders')}</span>
              <span className="block text-label text-ink-muted">{t('admin.cashHint')}</span>
            </span>
            <span className="font-display text-h3 font-bold tabular">{formatPKR(fleet.cash)}</span>
          </div>
        </Panel>
      </div>
    </>
  )
}

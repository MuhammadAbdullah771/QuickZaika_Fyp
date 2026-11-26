import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Banknote, Bell, ChefHat, Clock, ShoppingBag, Star } from 'lucide-react'
import { BarChart, MeterBar, PageHeader, Panel, StatCard } from '@/components/panel/PanelUI'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { buttonClass } from '@/components/ui/Button'
import { Rating } from '@/components/ui/primitives'
import { formatPKR, useLocalName } from '@/lib/format'
import { useSession } from '@/features/auth/session'
import { MY_RESTAURANT, SALES_7D, TOP_ITEMS, partnerOrdersStore, reviewsStore, shopStore } from '@/mocks/partner'
import { minutesAgo } from './orderUtils'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const user = useSession()
  const name = useLocalName()
  const orders = partnerOrdersStore.useStore()
  const reviews = reviewsStore.useStore()
  const shop = shopStore.useStore()

  const today = orders.filter((o) => o.status !== 'rejected')
  const sales = today.reduce((s, o) => s + o.total, 0) + 9840
  const pending = orders.filter((o) => o.status === 'pending')
  const kitchen = orders.filter((o) => ['accepted', 'preparing', 'ready_for_pickup'].includes(o.status))
  const loc = i18n.language === 'ur' ? 'ur-PK' : 'en-PK'
  const chart = SALES_7D.map((d) => ({
    key: d.date,
    label: new Date(d.date).toLocaleDateString(loc, { weekday: 'short' }),
    value: d.amount,
    detail: t('partner.ordersCount', { count: d.orders }),
  }))
  const weekTotal = SALES_7D.reduce((s, d) => s + d.amount, 0)
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'greetMorning' : hour < 17 ? 'greetAfternoon' : 'greetEvening'
  const maxSold = Math.max(...TOP_ITEMS.map((i) => i.revenue))

  return (
    <>
      <PageHeader
        title={t(`partner.${greet}`, { name: user?.name.split(' ')[0] ?? '' })}
        lead={t('partner.dashLead', { restaurant: name(MY_RESTAURANT) })}
        actions={
          <Link to="/restaurant/orders" className={buttonClass('primary')}>
            <ChefHat className="size-5" aria-hidden />
            {t('partner.openBoard')}
          </Link>
        }
      />

      {pending.length > 0 && (
        <Link
          to="/restaurant/orders"
          className="mb-6 flex items-center gap-4 rounded-lg bg-gradient-to-r from-saffron-500 to-[#ffb84d] p-4 text-navy-900 shadow-card transition-transform hover:-translate-y-0.5"
        >
          <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-navy-900 text-saffron-500">
            <span className="absolute inset-0 animate-ping rounded-full bg-navy-900/40" aria-hidden />
            <Bell className="relative size-5" aria-hidden />
          </span>
          <span className="me-auto min-w-0">
            <span className="block font-display text-h3 font-bold">{t('partner.newWaiting', { count: pending.length })}</span>
            <span className="block text-body-sm text-navy-900/75">{t('partner.newWaitingLead')}</span>
          </span>
          <ArrowRight className="size-5 shrink-0 rtl:rotate-180" aria-hidden />
        </Link>
      )}

      {!shop.is_open && (
        <div className="mb-6 rounded-lg border border-border-strong bg-surface-100 p-4 text-body-sm font-semibold text-ink-muted">{t('partner.closedBanner')}</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Banknote />} label={t('partner.todaySales')} value={formatPKR(sales)} delta={12} deltaLabel={t('partner.vsLastWeek')} tone="brand" />
        <StatCard icon={<ShoppingBag />} label={t('partner.todayOrders')} value={today.length + 8} delta={8} deltaLabel={t('partner.vsLastWeek')} tone="saffron" />
        <StatCard icon={<Clock />} label={t('partner.avgPrep')} value={t('partner.minutes', { count: 18 })} delta={-6} deltaLabel={t('partner.vsLastWeek')} tone="success" invertDelta />
        <StatCard icon={<Star />} label={t('partner.rating')} value={MY_RESTAURANT.rating.toFixed(1)} delta={2} deltaLabel={t('partner.reviewsCount', { count: MY_RESTAURANT.rating_count })} tone="navy" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr] [&>*]:min-w-0">
        <Panel title={t('partner.salesWeek')} lead={t('partner.salesWeekLead', { total: formatPKR(weekTotal) })}>
          <BarChart data={chart} format={formatPKR} caption={t('partner.salesWeek')} height={260} />
        </Panel>

        <Panel
          title={t('partner.inKitchen')}
          lead={t('partner.inKitchenLead', { count: kitchen.length })}
          action={
            <Link to="/restaurant/orders" className="text-body-sm font-semibold text-brand-600 hover:underline">
              {t('partner.viewAll')}
            </Link>
          }
          bodyClassName="p-0"
        >
          {kitchen.length === 0 ? (
            <p className="flex items-center gap-3 p-5 text-body-sm text-ink-muted">
              <ChefHat className="size-5" aria-hidden />
              {t('partner.kitchenEmpty')}
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {kitchen.map((o) => (
                <li key={o.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-semibold">
                      <span className="tabular">#{o.order_number.slice(-4)}</span>
                      <span className="truncate text-body-sm font-normal text-ink-muted">{o.customer_name}</span>
                    </p>
                    <p className="truncate text-body-sm text-ink-muted">{o.lines.map((l) => `${l.quantity}× ${l.name}`).join(', ')}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={o.status} />
                    <span className="text-label text-ink-muted tabular">{t('partner.minAgo', { count: minutesAgo(o.placed_at) })}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <Panel title={t('partner.topItems')} lead={t('partner.topItemsLead')}>
          <ol className="space-y-4">
            {TOP_ITEMS.map((it, i) => (
              <li key={it.name} className="grid grid-cols-[1.75rem_1fr_auto] items-center gap-x-3 gap-y-1.5">
                <span className="row-span-2 grid size-7 place-items-center rounded-full bg-surface-100 text-label font-bold tabular">{i + 1}</span>
                <span className="truncate font-semibold">{name(it)}</span>
                <span className="text-body-sm font-semibold tabular">{formatPKR(it.revenue)}</span>
                <MeterBar value={it.revenue} max={maxSold} />
                <span className="text-label text-ink-muted tabular">{t('partner.sold', { count: it.sold })}</span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel
          title={t('partner.latestReviews')}
          action={
            <Link to="/restaurant/reviews" className="text-body-sm font-semibold text-brand-600 hover:underline">
              {t('partner.viewAll')}
            </Link>
          }
          bodyClassName="p-0"
        >
          <ul className="divide-y divide-border">
            {reviews.slice(0, 3).map((r) => (
              <li key={r.id} className="px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{r.customer_name}</p>
                  <Rating value={r.rating} />
                </div>
                <p className="mt-1 line-clamp-2 text-body-sm text-ink-muted">{r.comment}</p>
                {!r.reply && (
                  <Link to="/restaurant/reviews" className="mt-2 inline-block text-label font-semibold text-brand-600 hover:underline">
                    {t('partner.reply')} →
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  )
}

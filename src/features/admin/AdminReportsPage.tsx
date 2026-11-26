import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Banknote, Download, ReceiptText, ShoppingBag, TrendingUp } from 'lucide-react'
import { BarChart, MeterBar, PageHeader, Panel, Segmented, StatCard } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { formatPKR } from '@/lib/format'
import { HOURLY_ORDERS, ORDERS_BY_AREA, REVENUE_30D, adminRestaurantsStore } from '@/mocks/admin'

export default function AdminReportsPage() {
  const { t, i18n } = useTranslation()
  const loc = i18n.language === 'ur' ? 'ur-PK' : 'en-PK'
  const [range, setRange] = useState<'7' | '14' | '30'>('30')
  const restaurants = adminRestaurantsStore.useStore()

  const days = REVENUE_30D.slice(-Number(range))
  const gmv = days.reduce((s, d) => s + d.gmv, 0)
  const orders = days.reduce((s, d) => s + d.orders, 0)
  const prev = REVENUE_30D.slice(-Number(range) * 2, -Number(range))
  const growth = prev.length === days.length ? Math.round(((gmv - prev.reduce((s, d) => s + d.gmv, 0)) / prev.reduce((s, d) => s + d.gmv, 0)) * 100) : undefined

  const daily = days.map((d) => ({
    key: d.date,
    label: new Date(d.date).toLocaleDateString(loc, range === '7' ? { weekday: 'short' } : { day: 'numeric', month: 'short' }),
    value: d.gmv,
    detail: t('admin.nOrders', { count: d.orders }),
  }))
  const hourly = HOURLY_ORDERS.map((v, h) => ({ key: String(h), label: `${String(h).padStart(2, '0')}`, value: v, detail: `${String(h).padStart(2, '0')}:00–${String(h).padStart(2, '0')}:59` }))
  const peak = HOURLY_ORDERS.indexOf(Math.max(...HOURLY_ORDERS))
  const areaMax = Math.max(...ORDERS_BY_AREA.map((a) => a.orders))
  const areaTotal = ORDERS_BY_AREA.reduce((s, a) => s + a.orders, 0)
  const top = restaurants.filter((r) => r.orders_30d > 0).sort((a, b) => b.revenue_30d - a.revenue_30d)
  const topMax = Math.max(1, ...top.map((r) => r.revenue_30d))

  return (
    <>
      <PageHeader
        title={t('admin.reportsTitle')}
        lead={t('admin.reportsLead')}
        actions={
          <>
            <Segmented
              label={t('admin.range')}
              value={range}
              onChange={setRange}
              options={[
                { value: '7', label: t('admin.days', { count: 7 }) },
                { value: '14', label: t('admin.days', { count: 14 }) },
                { value: '30', label: t('admin.days', { count: 30 }) },
              ]}
            />
            <Button variant="secondary" icon={<Download className="size-4" />}>
              {t('admin.exportCsv')}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Banknote />} label={t('admin.gmv')} value={formatPKR(gmv)} delta={growth} deltaLabel={t('admin.vsPrev')} />
        <StatCard icon={<ReceiptText />} label={t('admin.th.orders')} value={orders.toLocaleString()} tone="saffron" />
        <StatCard icon={<ShoppingBag />} label={t('admin.avgOrderValue')} value={formatPKR(Math.round(gmv / Math.max(1, orders)))} tone="success" />
        <StatCard icon={<TrendingUp />} label={t('admin.platformEarnings')} value={formatPKR(Math.round(gmv * 0.88 * 0.15))} tone="navy" />
      </div>

      <Panel className="mt-6" title={t('admin.dailyGmv')} lead={t('admin.dailyGmvLead')}>
        <BarChart data={daily} format={formatPKR} caption={t('admin.dailyGmv')} height={280} />
      </Panel>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <Panel title={t('admin.byHour')} lead={t('admin.byHourLead', { hour: `${String(peak).padStart(2, '0')}:00` })}>
          <BarChart data={hourly} format={(v) => t('admin.nOrders', { count: v })} caption={t('admin.byHour')} height={240} />
        </Panel>

        <Panel title={t('admin.byArea')} lead={t('admin.byAreaLead')}>
          <ul className="space-y-3.5">
            {ORDERS_BY_AREA.map((a) => (
              <li key={a.area}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-body-sm">
                  <span className="font-semibold">{a.area}</span>
                  <span className="text-ink-muted tabular">
                    {a.orders.toLocaleString()} · {Math.round((a.orders / areaTotal) * 100)}%
                  </span>
                </div>
                <MeterBar value={a.orders} max={areaMax} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="mt-6" title={t('admin.partnerLeague')} lead={t('admin.last30')} bodyClassName="p-0">
        <ol className="divide-y divide-border">
          {top.map((r, i) => (
            <li key={r.id} className="flex items-center gap-4 px-5 py-3">
              <span className="w-6 shrink-0 font-display text-h3 font-bold text-ink-muted tabular">{i + 1}</span>
              <span className="min-w-0 flex-1 md:flex md:items-center md:gap-6">
                <span className="block min-w-0 md:w-56 md:shrink-0">
                  <span className="block truncate font-semibold">{r.name}</span>
                  <span className="block truncate text-label text-ink-muted">
                    {r.area} · {t('admin.nOrders', { count: r.orders_30d })}
                  </span>
                </span>
                <MeterBar value={r.revenue_30d} max={topMax} className="mt-2 md:mt-0 md:flex-1" />
              </span>
              <span className="w-28 shrink-0 text-end font-semibold tabular">{formatPKR(r.revenue_30d)}</span>
            </li>
          ))}
        </ol>
      </Panel>
    </>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { AlertTriangle, Bike, Download, MapPin, Phone, Store, User, XCircle } from 'lucide-react'
import { PageHeader, Panel, SearchField, Segmented, StatusPill, Table } from '@/components/panel/PanelUI'
import { Button, buttonClass } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatDateTime, formatKm, formatPKR } from '@/lib/format'
import { minutesAgo, useNow } from '@/features/restaurant/orderUtils'
import { AREAS, adminOrdersStore, cancelAdminOrder, type AdminOrder } from '@/mocks/admin'

type Filter = 'all' | 'active' | 'flagged' | 'done' | 'failed'
const ACTIVE = ['pending', 'accepted', 'preparing', 'ready_for_pickup', 'picked_up']
const FAILED = ['cancelled', 'rejected', 'delivery_failed']

export default function AdminOrdersPage() {
  const { t } = useTranslation()
  const now = useNow()
  const orders = adminOrdersStore.useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')
  const [area, setArea] = useState('')
  const [openId, setOpenId] = useState<number | null>(null)

  const match = (o: AdminOrder) =>
    filter === 'active' ? ACTIVE.includes(o.status) : filter === 'flagged' ? !!o.flag : filter === 'done' ? o.status === 'delivered' : filter === 'failed' ? FAILED.includes(o.status) : true
  const needle = q.trim().toLowerCase()
  const list = orders.filter(
    (o) => match(o) && (!area || o.area === area) && (!needle || [o.order_number, o.customer, o.restaurant, o.rider ?? '', o.customer_phone].some((s) => s.toLowerCase().includes(needle))),
  )
  const count = (f: Filter) => orders.filter((o) => (f === 'active' ? ACTIVE.includes(o.status) : f === 'flagged' ? !!o.flag : f === 'done' ? o.status === 'delivered' : FAILED.includes(o.status))).length
  const opened = orders.find((o) => o.id === openId) ?? null

  return (
    <>
      <PageHeader
        title={t('admin.ordersTitle')}
        lead={t('admin.ordersLead')}
        actions={
          <Button variant="secondary" icon={<Download className="size-4" />}>
            {t('admin.exportCsv')}
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented
          label={t('admin.ordersTitle')}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t('admin.f.all'), count: orders.length },
            { value: 'active', label: t('admin.f.active'), count: count('active') },
            { value: 'flagged', label: t('admin.f.flagged'), count: count('flagged') },
            { value: 'done', label: t('admin.f.done') },
            { value: 'failed', label: t('admin.f.failed') },
          ]}
        />
        <div className="ms-auto flex w-full flex-wrap gap-2 sm:w-auto">
          <SearchField value={q} onChange={setQ} placeholder={t('admin.searchOrders')} className="min-w-0 flex-1 sm:w-72" />
          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            aria-label={t('admin.area')}
            className="h-11 rounded-pill border border-border-strong bg-surface-0 px-4 text-body-sm font-semibold outline-none focus:border-brand-600"
          >
            <option value="">{t('admin.allAreas')}</option>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      <Panel bodyClassName="p-0">
        <Table
          minWidth={980}
          head={[
            { label: t('partner.th.order') },
            { label: t('admin.th.restaurant') },
            { label: t('partner.th.customer') },
            { label: t('panel.riders') },
            { label: t('admin.th.placed') },
            { label: t('partner.th.total'), end: true },
            { label: t('partner.th.status'), end: true },
          ]}
        >
          {list.map((o) => {
            const mins = minutesAgo(o.placed_at, now)
            return (
              <tr key={o.id} onClick={() => setOpenId(o.id)} className={clsx('cursor-pointer hover:bg-surface-50', o.flag && 'bg-danger-50/40')}>
                <td className="px-5 py-3">
                  <button type="button" className="whitespace-nowrap font-semibold tabular text-brand-600 hover:underline" onClick={() => setOpenId(o.id)}>
                    {o.order_number}
                  </button>
                  {o.flag && (
                    <span className="mt-1 flex items-center gap-1 text-label font-semibold text-danger-600">
                      <AlertTriangle className="size-3.5" aria-hidden />
                      {t(`admin.flag.${o.flag}`)}
                    </span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <p className="font-semibold">{o.restaurant}</p>
                  <p className="text-label text-ink-muted">{t('admin.nItems', { count: o.items })}</p>
                </td>
                <td className="px-5 py-3">
                  <p>{o.customer}</p>
                  <p className="text-label text-ink-muted">{o.area}</p>
                </td>
                <td className="px-5 py-3">
                  {o.is_pickup ? (
                    <span className="text-ink-muted">{t('admin.selfPickup')}</span>
                  ) : o.rider ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Bike className="size-4 text-ink-muted" aria-hidden />
                      {o.rider}
                    </span>
                  ) : ACTIVE.includes(o.status) ? (
                    <span className="font-semibold text-saffron-700">{t('admin.notAssigned')}</span>
                  ) : (
                    <span className="text-ink-muted">–</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-ink-muted tabular">{mins < 60 ? t('partner.minAgo', { count: mins }) : t('admin.hAgo', { count: Math.floor(mins / 60) })}</td>
                <td className="px-5 py-3 text-end font-semibold tabular">{formatPKR(o.total)}</td>
                <td className="px-5 py-3 text-end">
                  <StatusBadge status={o.status} />
                </td>
              </tr>
            )
          })}
          {list.length === 0 && (
            <tr>
              <td colSpan={7} className="px-5 py-12 text-center text-ink-muted">
                {t('admin.noMatches')}
              </td>
            </tr>
          )}
        </Table>
      </Panel>

      <OrderDrawer order={opened} onClose={() => setOpenId(null)} />
    </>
  )
}

function OrderDrawer({ order: o, onClose }: { order: AdminOrder | null; onClose: () => void }) {
  const { t, i18n } = useTranslation()
  const commission = o ? Math.round((o.total - o.delivery_fee) * 0.15) : 0
  const active = o ? ACTIVE.includes(o.status) : false

  return (
    <Modal open={!!o} onClose={onClose} title={o ? `${t('partner.th.order')} ${o.order_number}` : ''} side>
      {o && (
        <div className="space-y-5 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={o.status} />
            {o.is_pickup && <StatusPill tone="neutral">{t('admin.selfPickup')}</StatusPill>}
            {o.flag && <StatusPill tone="danger">{t(`admin.flag.${o.flag}`)}</StatusPill>}
          </div>
          <p className="text-body-sm text-ink-muted">{formatDateTime(o.placed_at, i18n.language)}</p>

          {o.note && (
            <div className="flex gap-2 rounded-md bg-danger-50 p-3 text-body-sm text-danger-600">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {o.note}
            </div>
          )}

          <ul className="divide-y divide-border rounded-lg border border-border">
            {[
              { icon: Store, label: t('admin.th.restaurant'), value: o.restaurant, sub: t('admin.nItems', { count: o.items }) },
              { icon: User, label: t('partner.th.customer'), value: o.customer, sub: o.customer_phone, phone: o.customer_phone },
              { icon: MapPin, label: t('admin.dropoff'), value: o.area, sub: formatKm(o.distance_km) },
              { icon: Bike, label: t('admin.rider'), value: o.is_pickup ? t('admin.selfPickup') : (o.rider ?? t('admin.notAssigned')), sub: o.rider ? t('admin.cod') : undefined },
            ].map((r) => (
              <li key={r.label} className="flex items-center gap-3 p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-surface-100 text-ink-muted">
                  <r.icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-label text-ink-muted">{r.label}</span>
                  <span className="block truncate font-semibold">{r.value}</span>
                  {r.sub && <span className="block text-label text-ink-muted tabular">{r.sub}</span>}
                </span>
                {r.phone && (
                  <a href={`tel:${r.phone}`} className="grid size-9 place-items-center rounded-full border border-border text-brand-600 hover:bg-brand-50" aria-label={t('admin.call', { name: o.customer })}>
                    <Phone className="size-4" />
                  </a>
                )}
              </li>
            ))}
          </ul>

          <div className="rounded-lg bg-surface-50 p-4 text-body-sm">
            <p className="mb-2 font-semibold">{t('admin.money')}</p>
            <dl className="space-y-1.5">
              {[
                [t('admin.foodTotal'), formatPKR(o.total - o.delivery_fee)],
                [t('admin.deliveryFee'), formatPKR(o.delivery_fee)],
                [t('admin.commission15'), formatPKR(commission)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-ink-muted">{k}</dt>
                  <dd className="tabular">{v}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-3 border-t border-border pt-2 font-bold">
                <dt>{t('admin.customerPays')}</dt>
                <dd className="tabular">{formatPKR(o.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {active && !o.rider && !o.is_pickup && (
              <Link to="/admin/dispatch" className={buttonClass('accent', 'md', 'sm:col-span-2')}>
                <Bike className="size-5" aria-hidden />
                {t('admin.assignRider')}
              </Link>
            )}
            <Link to="/admin/support" className={buttonClass('secondary')}>
              {t('admin.openTicket')}
            </Link>
            {active ? (
              <Button
                variant="secondary"
                className="text-danger-600"
                icon={<XCircle className="size-4" />}
                onClick={() => {
                  if (window.confirm(t('admin.confirmCancel'))) cancelAdminOrder(o.id)
                }}
              >
                {t('admin.cancelOrder')}
              </Button>
            ) : (
              <Link to="/admin/payments" className={buttonClass('secondary')}>
                {t('admin.issueRefund')}
              </Link>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Bike, ChefHat, Clock, Inbox, MapPin, MessageSquareWarning, PackageCheck, Phone, Sparkles, Store, X } from 'lucide-react'
import { PageHeader, Panel, Segmented } from '@/components/panel/PanelUI'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Tag, Textarea } from '@/components/ui/primitives'
import { formatPKR, formatTime } from '@/lib/format'
import {
  REJECT_REASONS,
  acceptOrder,
  handOver,
  markReady,
  partnerOrdersStore,
  rejectOrder,
  simulateIncomingOrder,
  startPreparing,
  type PartnerOrder,
} from '@/mocks/partner'
import { minutesAgo, useNow } from './orderUtils'

type Column = 'new' | 'kitchen' | 'ready'

const COLUMNS: { key: Column; statuses: PartnerOrder['status'][]; icon: typeof Inbox }[] = [
  { key: 'new', statuses: ['pending'], icon: Inbox },
  { key: 'kitchen', statuses: ['accepted', 'preparing'], icon: ChefHat },
  { key: 'ready', statuses: ['ready_for_pickup', 'picked_up'], icon: PackageCheck },
]

export default function OrdersBoardPage() {
  const { t, i18n } = useTranslation()
  const orders = partnerOrdersStore.useStore()
  const now = useNow()
  const [tab, setTab] = useState<Column>('new')
  const [rejecting, setRejecting] = useState<PartnerOrder | null>(null)

  const byCol = Object.fromEntries(COLUMNS.map((c) => [c.key, orders.filter((o) => c.statuses.includes(o.status))])) as Record<Column, PartnerOrder[]>
  const done = orders.filter((o) => ['delivered', 'rejected', 'cancelled', 'delivery_failed'].includes(o.status))

  return (
    <>
      <PageHeader
        title={t('partner.boardTitle')}
        lead={t('partner.boardLead')}
        actions={
          <Button variant="secondary" icon={<Sparkles className="size-4" />} onClick={simulateIncomingOrder}>
            {t('partner.simulate')}
          </Button>
        }
      />

      <div className="mb-4 xl:hidden">
        <Segmented
          label={t('partner.boardTitle')}
          value={tab}
          onChange={setTab}
          options={COLUMNS.map((c) => ({ value: c.key, label: t(`partner.col.${c.key}`), count: byCol[c.key].length }))}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {COLUMNS.map((c) => (
          <section key={c.key} className={clsx('min-w-0 xl:block', tab === c.key ? 'block' : 'hidden')} aria-labelledby={`col-${c.key}`}>
            <header className="mb-3 hidden items-center gap-2 xl:flex">
              <c.icon className="size-5 text-ink-muted" aria-hidden />
              <h2 id={`col-${c.key}`} className="text-h3 font-bold">
                {t(`partner.col.${c.key}`)}
              </h2>
              <span className="grid h-6 min-w-6 place-items-center rounded-pill bg-surface-100 px-2 text-label font-bold tabular">{byCol[c.key].length}</span>
            </header>
            <div className="space-y-4 xl:min-h-[420px] xl:rounded-lg xl:bg-surface-100/60 xl:p-3">
              {byCol[c.key].length === 0 ? (
                <div className="grid place-items-center rounded-lg border-2 border-dashed border-border px-6 py-12 text-center">
                  <c.icon className="size-8 text-border-strong" aria-hidden />
                  <p className="mt-2 text-body-sm text-ink-muted">{t(`partner.colEmpty.${c.key}`)}</p>
                </div>
              ) : (
                byCol[c.key].map((o) => <OrderCard key={o.id} order={o} now={now} onReject={() => setRejecting(o)} />)
              )}
            </div>
          </section>
        ))}
      </div>

      <Panel className="mt-8" title={t('partner.completedToday')} lead={t('partner.completedLead', { count: done.length })} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-body-sm">
            <thead className="bg-surface-50 text-label font-semibold uppercase tracking-[0.06em] text-ink-muted">
              <tr>
                <th className="px-5 py-3 text-start">{t('partner.th.order')}</th>
                <th className="px-5 py-3 text-start">{t('partner.th.customer')}</th>
                <th className="px-5 py-3 text-start">{t('partner.th.items')}</th>
                <th className="px-5 py-3 text-start">{t('partner.th.time')}</th>
                <th className="px-5 py-3 text-end">{t('partner.th.total')}</th>
                <th className="px-5 py-3 text-end">{t('partner.th.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {done.map((o) => (
                <tr key={o.id} className="hover:bg-surface-50">
                  <td className="whitespace-nowrap px-5 py-3 font-semibold tabular">{o.order_number}</td>
                  <td className="px-5 py-3">{o.customer_name}</td>
                  <td className="max-w-[240px] truncate px-5 py-3 text-ink-muted">{o.lines.map((l) => `${l.quantity}× ${l.name}`).join(', ')}</td>
                  <td className="px-5 py-3 text-ink-muted tabular">{formatTime(o.placed_at, i18n.language)}</td>
                  <td className="px-5 py-3 text-end font-semibold tabular">{formatPKR(o.total)}</td>
                  <td className="px-5 py-3 text-end">
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <RejectModal order={rejecting} onClose={() => setRejecting(null)} />
    </>
  )
}

const PREP_OPTIONS = [10, 15, 20, 30, 45]

function OrderCard({ order: o, now, onReject }: { order: PartnerOrder; now: number; onReject: () => void }) {
  const { t } = useTranslation()
  const [prep, setPrep] = useState(20)
  const waited = minutesAgo(o.placed_at, now)
  const late = o.status === 'pending' && waited >= 3
  const cooking = o.status === 'preparing' || o.status === 'accepted'
  const elapsed = o.accepted_at ? minutesAgo(o.accepted_at, now) : 0
  const pct = o.prep_minutes ? Math.min(100, (elapsed / o.prep_minutes) * 100) : 0
  const overdue = cooking && !!o.prep_minutes && elapsed > o.prep_minutes
  const items = o.lines.reduce((s, l) => s + l.quantity, 0)

  return (
    <article
      className={clsx(
        'overflow-hidden rounded-lg border bg-surface-0 shadow-card',
        o.status === 'pending' ? 'border-saffron-500 ring-4 ring-saffron-500/15' : 'border-border',
      )}
    >
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2">
            <span className="font-display text-h3 font-bold tabular">#{o.order_number.slice(-4)}</span>
            {o.is_pickup ? (
              <Tag tone="brand">
                <Store className="size-3.5" aria-hidden />
                {t('partner.pickup')}
              </Tag>
            ) : (
              <Tag>
                <Bike className="size-3.5" aria-hidden />
                {t('partner.delivery')}
              </Tag>
            )}
          </p>
          <p className="mt-0.5 truncate text-body-sm text-ink-muted">
            {o.customer_name}
            {!o.is_pickup && (
              <>
                {' · '}
                <MapPin className="inline size-3.5 align-[-2px]" aria-hidden /> {o.area}
              </>
            )}
          </p>
        </div>
        <span
          className={clsx(
            'inline-flex shrink-0 items-center gap-1 rounded-pill px-2.5 py-1 text-label font-bold tabular',
            late || overdue ? 'bg-danger-50 text-danger-600' : 'bg-surface-100 text-ink-muted',
          )}
        >
          <Clock className="size-3.5" aria-hidden />
          {t('partner.minAgo', { count: waited })}
        </span>
      </div>

      <ul className="mx-4 mt-3 space-y-1.5 rounded-md bg-surface-50 p-3">
        {o.lines.map((l, i) => (
          <li key={i} className="flex gap-2 text-body-sm">
            <span className="grid h-6 min-w-6 shrink-0 place-items-center rounded-sm bg-surface-0 px-1 font-bold tabular shadow-card">{l.quantity}</span>
            <span className="min-w-0 pt-0.5">
              <span className="font-semibold">{l.name}</span>
              {l.options && <span className="block text-label text-ink-muted">{l.options}</span>}
            </span>
          </li>
        ))}
      </ul>

      {o.special_instructions && (
        <p className="mx-4 mt-3 flex gap-2 rounded-md bg-saffron-50 p-2.5 text-body-sm text-saffron-700">
          <MessageSquareWarning className="mt-0.5 size-4 shrink-0" aria-hidden />
          {o.special_instructions}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between px-4 text-body-sm">
        <span className="text-ink-muted">
          {t('partner.itemsCount', { count: items })} · {t('partner.cod')}
        </span>
        <span className="font-bold tabular">{formatPKR(o.total)}</span>
      </div>

      {cooking && o.prep_minutes && (
        <div className="mx-4 mt-3">
          <div className="flex justify-between text-label font-semibold">
            <span className={overdue ? 'text-danger-600' : 'text-ink-muted'}>{overdue ? t('partner.overdue') : t('partner.prepProgress')}</span>
            <span className="tabular text-ink-muted">
              {Math.min(elapsed, 99)}/{o.prep_minutes} min
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-pill bg-surface-100" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
            <div className={clsx('h-full rounded-pill transition-all', overdue ? 'bg-danger-600' : 'bg-brand-600')} style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      <div className="mt-4 border-t border-border bg-surface-50/60 p-4">
        {o.status === 'pending' && (
          <>
            <p className="mb-2 text-label font-semibold text-ink-muted">{t('partner.prepTime')}</p>
            <div className="mb-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label={t('partner.prepTime')}>
              {PREP_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={prep === m}
                  onClick={() => setPrep(m)}
                  className={clsx(
                    'h-8 rounded-pill border px-3 text-body-sm font-semibold tabular transition-colors',
                    prep === m ? 'border-navy-900 bg-navy-900 text-white dark:border-brand-600 dark:bg-brand-600' : 'border-border bg-surface-0 hover:border-border-strong',
                  )}
                >
                  {m}m
                </button>
              ))}
            </div>
            <div className="grid grid-cols-[auto_1fr] gap-2">
              <Button variant="secondary" onClick={onReject} aria-label={t('partner.reject')} icon={<X className="size-4" />}>
                <span className="hidden sm:inline">{t('partner.reject')}</span>
              </Button>
              <Button onClick={() => acceptOrder(o.id, prep)}>{t('partner.accept', { min: prep })}</Button>
            </div>
          </>
        )}
        {o.status === 'accepted' && (
          <Button block variant="secondary" icon={<ChefHat className="size-4" />} onClick={() => startPreparing(o.id)}>
            {t('partner.startPreparing')}
          </Button>
        )}
        {o.status === 'preparing' && (
          <Button block variant="accent" icon={<PackageCheck className="size-4" />} onClick={() => markReady(o.id)}>
            {t('partner.markReady')}
          </Button>
        )}
        {o.status === 'ready_for_pickup' && (
          <div className="space-y-3">
            {!o.is_pickup && o.rider && (
              <p className="flex items-center gap-2 text-body-sm">
                <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-brand-600">
                  <Bike className="size-4" aria-hidden />
                </span>
                <span className="me-auto">{t('partner.riderComing', { name: o.rider })}</span>
              </p>
            )}
            <Button block onClick={() => handOver(o.id, o.is_pickup)}>
              {o.is_pickup ? t('partner.handCustomer') : t('partner.handRider')}
            </Button>
          </div>
        )}
        {o.status === 'picked_up' && (
          <div className="flex items-center justify-between gap-3">
            <StatusBadge status={o.status} />
            <span className="flex items-center gap-1.5 text-body-sm text-ink-muted">
              <Bike className="size-4" aria-hidden />
              {o.rider}
            </span>
            <a href={`tel:${o.customer_phone}`} className="grid size-9 place-items-center rounded-full border border-border hover:bg-surface-100" aria-label={t('partner.callCustomer')}>
              <Phone className="size-4" />
            </a>
          </div>
        )}
      </div>
    </article>
  )
}

function RejectModal({ order, onClose }: { order: PartnerOrder | null; onClose: () => void }) {
  const { t } = useTranslation()
  const [reason, setReason] = useState<(typeof REJECT_REASONS)[number]>('outOfStock')
  const [note, setNote] = useState('')
  return (
    <Modal
      open={!!order}
      onClose={onClose}
      title={t('partner.rejectTitle', { number: order?.order_number.slice(-4) ?? '' })}
      size="sm"
      footer={
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={onClose}>
            {t('partner.keep')}
          </Button>
          <Button
            variant="danger"
            disabled={reason === 'other' && note.trim().length < 3}
            onClick={() => {
              if (order) rejectOrder(order.id, reason === 'other' ? note.trim() : t(`partner.reasons.${reason}`))
              onClose()
            }}
          >
            {t('partner.reject')}
          </Button>
        </div>
      }
    >
      <div className="space-y-2 p-5">
        <p className="mb-3 text-body-sm text-ink-muted">{t('partner.rejectLead')}</p>
        {REJECT_REASONS.map((r) => (
          <label key={r} className={clsx('flex cursor-pointer items-center gap-3 rounded-md border p-3 text-body-sm font-semibold', reason === r ? 'border-brand-600 bg-brand-50' : 'border-border hover:bg-surface-50')}>
            <input type="radio" name="reject" checked={reason === r} onChange={() => setReason(r)} className="size-4 accent-[var(--qz-brand-600)]" />
            {t(`partner.reasons.${r}`)}
          </label>
        ))}
        {reason === 'other' && <Textarea label={t('partner.rejectNote')} value={note} onChange={(e) => setNote(e.target.value)} className="pt-2" />}
      </div>
    </Modal>
  )
}

import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Bike, Check, ChefHat, CircleX, ClipboardCheck, Headset, KeyRound, MapPin, PackageCheck, Phone, ReceiptText, Store, ThumbsUp } from 'lucide-react'
import type { Order, OrderStatus } from '@/types/domain'
import { ACTIVE_STATUSES } from '@/types/domain'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Button, buttonClass } from '@/components/ui/Button'
import { Alert, Avatar, Card, EmptyState, Rating, Skeleton, StarInput, Textarea } from '@/components/ui/primitives'
import { Modal } from '@/components/ui/Modal'
import { formatDateTime, formatPKR, formatTime, useLocalName } from '@/lib/format'
import { cancelOrder, fetchOrder, submitReview } from '@/mocks/api'
import { RouteMap } from './RouteMap'

const STEPS: { status: OrderStatus; icon: typeof Check }[] = [
  { status: 'pending', icon: ReceiptText },
  { status: 'accepted', icon: ClipboardCheck },
  { status: 'preparing', icon: ChefHat },
  { status: 'ready_for_pickup', icon: PackageCheck },
  { status: 'picked_up', icon: Bike },
  { status: 'delivered', icon: ThumbsUp },
]

export default function OrderTrackingPage() {
  const { number = '' } = useParams()
  const [params] = useSearchParams()
  const { t, i18n } = useTranslation()
  const name = useLocalName()
  const { data: o, isLoading, isError } = useQuery({
    queryKey: ['order', number],
    queryFn: () => fetchOrder(number),
    retry: false,
    refetchInterval: (q) => (q.state.data && ACTIVE_STATUSES.includes(q.state.data.status) ? 3000 : false),
  })
  const [cancelOpen, setCancelOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)

  if (isLoading)
    return (
      <div className="container-page space-y-4 py-10">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    )
  if (isError || !o)
    return (
      <div className="container-page">
        <EmptyState
          icon={<ReceiptText />}
          title={t('order.notFound')}
          action={
            <Link to="/orders" className={buttonClass('secondary')}>
              {t('nav.orders')}
            </Link>
          }
        />
      </div>
    )

  const steps = o.is_pickup ? STEPS.filter((s) => s.status !== 'picked_up') : STEPS
  const failed = ['rejected', 'cancelled', 'delivery_failed'].includes(o.status)
  const currentIdx = steps.findIndex((s) => s.status === o.status)
  const active = ACTIVE_STATUSES.includes(o.status)
  const eta = new Date(new Date(o.placed_at).getTime() + o.estimated_minutes * 60000).toISOString()

  return (
    <div className="container-page py-6 md:py-10">
      {params.get('placed') && o.status === 'pending' && (
        <div className="mb-6">
          <Alert tone="success">{t('order.placed')}</Alert>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-body-sm text-ink-muted">
            {t('order.number')} <span className="font-semibold text-ink tabular">{o.order_number}</span>
          </p>
          <h1 className="mt-1 text-h1 font-extrabold">{failed ? t(`order.headline.${o.status}`) : t(`order.headline.${o.is_pickup && o.status === 'ready_for_pickup' ? 'ready_pickup_self' : o.status}`)}</h1>
          {active && <p className="mt-1 text-body text-ink-muted">{t('order.eta', { time: formatTime(eta, i18n.language) })}</p>}
        </div>
        <StatusBadge status={o.status} />
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {active && !o.is_pickup && <RouteMap order={o} />}

          {/* Progress */}
          <Card className="p-5 md:p-6">
            {failed ? (
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-danger-50 text-danger-600">
                  <CircleX className="size-6" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold">{t(`order.failedLead.${o.status}`)}</p>
                  {o.cancellation_reason && <p className="mt-1 text-body-sm text-ink-muted">{t('order.reason', { reason: o.cancellation_reason })}</p>}
                </div>
              </div>
            ) : (
              <ol className="relative">
                {steps.map((s, i) => {
                  const done = i < currentIdx || o.status === 'delivered'
                  const now = i === currentIdx && o.status !== 'delivered'
                  const Icon = s.icon
                  const at = o.status_times[s.status]
                  return (
                    <li key={s.status} className="relative flex gap-4 pb-6 last:pb-0">
                      {i < steps.length - 1 && (
                        <span className={clsx('absolute start-5 top-10 -ms-px h-[calc(100%-2.5rem)] w-0.5', i < currentIdx || o.status === 'delivered' ? 'bg-brand-600' : 'bg-border')} aria-hidden />
                      )}
                      <span
                        className={clsx(
                          'relative grid size-10 shrink-0 place-items-center rounded-full',
                          done && 'bg-brand-600 text-ink-inverse',
                          now && 'bg-saffron-500 text-navy-900 ring-4 ring-saffron-500/25',
                          !done && !now && 'bg-surface-100 text-ink-muted',
                        )}
                      >
                        {done ? <Check className="size-5" strokeWidth={3} /> : <Icon className={clsx('size-5', now && 'animate-pulse')} />}
                      </span>
                      <div className="pt-2">
                        <p className={clsx('font-semibold', !done && !now && 'text-ink-muted')}>{t(`order.step.${s.status === 'ready_for_pickup' && o.is_pickup ? 'ready_self' : s.status}`)}</p>
                        {at && (done || now) && <p className="text-body-sm text-ink-muted tabular">{formatTime(at, i18n.language)}</p>}
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
          </Card>

          {/* PIN + rider */}
          {active && !o.is_pickup && (
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="flex items-center gap-4 p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-saffron-50 text-saffron-700">
                  <KeyRound className="size-6" aria-hidden />
                </span>
                <div>
                  <p className="text-body-sm text-ink-muted">{t('order.pin')}</p>
                  <p className="font-display text-h1 font-extrabold tracking-[0.3em] tabular" aria-label={o.delivery_pin.split('').join(' ')}>
                    {o.delivery_pin}
                  </p>
                  <p className="text-label text-ink-muted">{t('order.pinLead')}</p>
                </div>
              </Card>
              <Card className="flex items-center gap-4 p-5">
                {o.rider ? (
                  <>
                    <Avatar name={o.rider.name} size={48} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{o.rider.name}</p>
                      <p className="truncate text-body-sm text-ink-muted">{o.rider.vehicle}</p>
                      <Rating value={o.rider.rating} />
                    </div>
                    <a href={`tel:${o.rider.phone}`} aria-label={t('order.callRider')} className="grid size-11 place-items-center rounded-full bg-brand-600 text-ink-inverse">
                      <Phone className="size-5" />
                    </a>
                  </>
                ) : (
                  <>
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-100 text-ink-muted">
                      <Bike className="size-6" aria-hidden />
                    </span>
                    <p className="text-body-sm text-ink-muted">{t('order.riderSoon')}</p>
                  </>
                )}
              </Card>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            {o.status === 'pending' && (
              <Button variant="secondary" onClick={() => setCancelOpen(true)} icon={<CircleX className="size-4" />}>
                {t('order.cancel')}
              </Button>
            )}
            {o.status === 'delivered' && !o.reviewed && <Button onClick={() => setReviewOpen(true)}>{t('order.rate')}</Button>}
            {o.status === 'delivered' && o.reviewed && <Alert tone="success">{t('order.thanksReview')}</Alert>}
            <a href="tel:04211122233" className={buttonClass('ghost')}>
              <Headset className="size-4" aria-hidden />
              {t('order.help')}
            </a>
          </div>
        </div>

        {/* Details */}
        <aside className="space-y-4 lg:sticky lg:top-20">
          <Card className="p-5">
            <Link to={`/r/${o.restaurant.slug}`} className="flex items-center gap-3 hover:text-brand-600">
              <Store className="size-5 text-ink-muted" aria-hidden />
              <span className="font-bold">{name(o.restaurant)}</span>
            </Link>
            {o.address ? (
              <p className="mt-3 flex gap-3 text-body-sm">
                <MapPin className="size-5 shrink-0 text-ink-muted" aria-hidden />
                <span>
                  {o.address.address_line}, {o.address.area}, {o.address.city}
                </span>
              </p>
            ) : (
              <p className="mt-3 text-body-sm text-ink-muted">{t('checkout.pickupNote')}</p>
            )}
            <p className="mt-3 text-label text-ink-muted">{formatDateTime(o.placed_at, i18n.language)}</p>
          </Card>
          <Card className="overflow-hidden">
            <h2 className="border-b border-border px-5 py-3 font-bold">{t('checkout.summary')}</h2>
            <ul className="divide-y divide-border px-5">
              {o.lines.map((l, i) => (
                <li key={i} className="flex gap-3 py-3 text-body-sm">
                  <span className="font-semibold tabular">{l.quantity}×</span>
                  <span className="flex-1">
                    {name(l)}
                    {l.options.length > 0 && <span className="block text-ink-muted">{l.options.map((x) => name(x)).join(', ')}</span>}
                  </span>
                  <span className="tabular">{formatPKR(l.line_total)}</span>
                </li>
              ))}
            </ul>
            <Totals o={o} />
          </Card>
        </aside>
      </div>

      <CancelModal open={cancelOpen} onClose={() => setCancelOpen(false)} order={o} />
      <ReviewModal open={reviewOpen} onClose={() => setReviewOpen(false)} order={o} />
    </div>
  )
}

export function Totals({ o }: { o: Order }) {
  const { t } = useTranslation()
  return (
    <dl className="space-y-2 border-t border-border px-5 py-4 text-body-sm">
      <div className="flex justify-between">
        <dt className="text-ink-muted">{t('cart.subtotal')}</dt>
        <dd className="tabular">{formatPKR(o.item_subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-ink-muted">{t('checkout.deliveryFee')}</dt>
        <dd className="tabular">{o.delivery_fee ? formatPKR(o.delivery_fee) : t('rest.free')}</dd>
      </div>
      {o.discount_total > 0 && (
        <div className="flex justify-between text-success-600">
          <dt>
            {t('checkout.discount')} {o.coupon_code && `(${o.coupon_code})`}
          </dt>
          <dd className="tabular">− {formatPKR(o.discount_total)}</dd>
        </div>
      )}
      <div className="flex justify-between border-t border-border pt-3 text-body font-bold">
        <dt>{t('order.payCash')}</dt>
        <dd className="tabular">{formatPKR(o.grand_total)}</dd>
      </div>
    </dl>
  )
}

const REASONS = ['changed_mind', 'wrong_address', 'too_long', 'other'] as const

function CancelModal({ open, onClose, order }: { open: boolean; onClose: () => void; order: Order }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [reason, setReason] = useState<(typeof REASONS)[number]>('changed_mind')
  const m = useMutation({
    mutationFn: () => cancelOrder(order.order_number, t(`order.reasons.${reason}`)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['order', order.order_number] })
      qc.invalidateQueries({ queryKey: ['orders'] })
      onClose()
    },
  })
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('order.cancelTitle')}
      size="sm"
      footer={
        <div className="flex gap-3">
          <Button variant="secondary" block onClick={onClose}>
            {t('order.keep')}
          </Button>
          <Button variant="danger" block loading={m.isPending} onClick={() => m.mutate()}>
            {t('order.cancel')}
          </Button>
        </div>
      }
    >
      <fieldset className="space-y-2 p-5">
        <legend className="mb-3 text-body-sm text-ink-muted">{t('order.cancelLead')}</legend>
        {REASONS.map((r) => (
          <label key={r} className={clsx('flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3', reason === r ? 'border-brand-600 bg-brand-50' : 'border-border')}>
            <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="accent-[var(--qz-brand-600)]" />
            {t(`order.reasons.${r}`)}
          </label>
        ))}
      </fieldset>
    </Modal>
  )
}

function ReviewModal({ open, onClose, order }: { open: boolean; onClose: () => void; order: Order }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const qc = useQueryClient()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const m = useMutation({
    mutationFn: () => submitReview(order.order_number, rating, comment),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['order', order.order_number] })
      qc.invalidateQueries({ queryKey: ['orders'] })
      onClose()
    },
  })
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('order.rateTitle', { name: name(order.restaurant) })}
      size="sm"
      footer={
        <Button block loading={m.isPending} onClick={() => m.mutate()}>
          {t('order.submitReview')}
        </Button>
      }
    >
      <div className="space-y-4 p-5">
        <StarInput value={rating} onChange={setRating} label={t('order.yourRating')} />
        <Textarea label={t('order.comment')} placeholder={t('order.commentPlaceholder')} value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} />
      </div>
    </Modal>
  )
}

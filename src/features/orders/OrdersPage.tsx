import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ChevronRight, ReceiptText, RotateCcw } from 'lucide-react'
import { ACTIVE_STATUSES, type Order } from '@/types/domain'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { buttonClass } from '@/components/ui/Button'
import { Card, Chip, EmptyState, Skeleton } from '@/components/ui/primitives'
import { FoodImage } from '@/components/ui/FoodImage'
import { formatDateTime, formatPKR, useLocalName } from '@/lib/format'
import { fetchOrders } from '@/mocks/api'

export default function OrdersPage() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<'active' | 'past' | null>(null)
  const { data, isLoading } = useQuery({ queryKey: ['orders'], queryFn: fetchOrders, refetchInterval: 5000 })
  const active = data?.filter((o) => ACTIVE_STATUSES.includes(o.status)) ?? []
  const past = data?.filter((o) => !ACTIVE_STATUSES.includes(o.status)) ?? []
  // Until the user picks a tab: open on active orders, or on past ones when nothing is in progress.
  const effectiveTab = tab ?? (!isLoading && active.length === 0 ? 'past' : 'active')
  const list = effectiveTab === 'active' ? active : past

  return (
    <div className="container-page max-w-3xl py-6 md:py-10">
      <h1 className="text-h1 font-extrabold">{t('nav.orders')}</h1>
      <div className="mt-5 flex gap-2" role="tablist">
        <Chip role="tab" aria-selected={effectiveTab === 'active'} active={effectiveTab === 'active'} onClick={() => setTab('active')}>
          {t('orders.active')} {active.length > 0 && `(${active.length})`}
        </Chip>
        <Chip role="tab" aria-selected={effectiveTab === 'past'} active={effectiveTab === 'past'} onClick={() => setTab('past')}>
          {t('orders.past')}
        </Chip>
      </div>

      <ul className="mt-6 space-y-3">
        {isLoading && [0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
        {list.map((o) => (
          <li key={o.id}>
            <OrderRow o={o} />
          </li>
        ))}
      </ul>

      {!isLoading && list.length === 0 && (
        <EmptyState
          icon={<ReceiptText />}
          title={t('orders.emptyTitle')}
          lead={t('orders.emptyLead')}
          action={
            <Link to="/restaurants" className={buttonClass('primary')}>
              {t('rest.browse')}
            </Link>
          }
        />
      )}
    </div>
  )
}

function OrderRow({ o }: { o: Order }) {
  const { t, i18n } = useTranslation()
  const name = useLocalName()
  const items = o.lines.map((l) => `${l.quantity}× ${name(l)}`).join(', ')
  return (
    <Card className="relative flex items-center gap-4 p-4 transition-colors hover:border-border-strong">
      <FoodImage src={o.restaurant.cover_url} alt="" seed={o.restaurant.slug} kind={o.restaurant.cuisines?.[0]?.slug} className="size-16 shrink-0 rounded-md" />
      <Link to={`/orders/${o.order_number}`} className="min-w-0 flex-1 after:absolute after:inset-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold">{name(o.restaurant)}</span>
          <StatusBadge status={o.status} />
        </div>
        <p className="mt-0.5 truncate text-body-sm text-ink-muted">{items}</p>
        <p className="mt-0.5 text-label text-ink-muted tabular">
          {formatDateTime(o.placed_at, i18n.language)} · {formatPKR(o.grand_total)}
        </p>
      </Link>
      {o.status === 'delivered' ? (
        <Link to={`/r/${o.restaurant.slug}`} className="relative z-10 hidden items-center gap-1 text-body-sm font-semibold text-brand-600 hover:underline sm:inline-flex">
          <RotateCcw className="size-4" aria-hidden />
          {t('orders.reorder')}
        </Link>
      ) : (
        <ChevronRight className="size-5 shrink-0 text-ink-muted rtl:rotate-180" aria-hidden />
      )}
    </Card>
  )
}

import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Bike, ShoppingBag, TicketPercent, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState, QuantityStepper } from '@/components/ui/primitives'
import { formatPKR, useLocalName } from '@/lib/format'
import { SERVICE_FEE } from '@/mocks/api'
import { cartSubtotal, clearCart, lineTotal, modeStore, setMode, setQuantity, useCart, type OrderMode } from './cart'

/** Segmented Delivery / Pickup control. Shared by the cart and the restaurant header. */
export function ModeSwitch({ value, onChange, minutes, className }: { value: OrderMode; onChange: (m: OrderMode) => void; minutes: number; className?: string }) {
  const { t } = useTranslation()
  const opts: [OrderMode, typeof Bike, string, string][] = [
    ['delivery', Bike, t('checkout.delivery'), t('rest.minutes', { n: minutes })],
    ['pickup', ShoppingBag, t('checkout.pickup'), t('rest.minutes', { n: Math.max(10, minutes - 10) })],
  ]
  return (
    <div role="radiogroup" aria-label={t('checkout.how')} className={clsx('grid grid-cols-2 gap-1 rounded-pill bg-surface-100 p-1', className)}>
      {opts.map(([m, I, label, sub]) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={value === m}
          onClick={() => onChange(m)}
          className={clsx(
            'flex h-10 items-center justify-center gap-1.5 rounded-pill text-body-sm font-semibold transition-colors',
            value === m ? 'bg-surface-0 text-ink shadow-card' : 'text-ink-muted hover:text-ink',
          )}
        >
          <I className="size-4" aria-hidden />
          {label}
          <span className="font-normal text-ink-muted tabular">· {sub}</span>
        </button>
      ))}
    </div>
  )
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={clsx('font-semibold tabular', accent && 'text-success-600')}>{value}</dd>
    </div>
  )
}

/** Cart contents with steppers, subtotal and the minimum-order check. Used in the sidebar and the drawer. */
export function CartPanel({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const navigate = useNavigate()
  const cart = useCart()
  const mode = modeStore.useStore()
  const sub = cartSubtotal(cart)
  const r = cart.restaurant

  if (!r || cart.lines.length === 0) {
    return <EmptyState icon={<ShoppingBag />} title={t('cart.emptyTitle')} lead={t('cart.emptyLead')} />
  }

  const short = Math.max(0, r.min_order_amount - sub)
  const progress = Math.min(100, (sub / r.min_order_amount) * 100)
  const pickup = mode === 'pickup' && r.accepts_pickup
  const fee = pickup ? 0 : r.delivery_fee

  return (
    <div className="flex h-full flex-col">
      {r.accepts_pickup && (
        <div className="px-5 pt-4">
          <ModeSwitch value={pickup ? 'pickup' : 'delivery'} onChange={setMode} minutes={r.delivery_time_minutes} />
        </div>
      )}
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0">
          <p className="text-label font-semibold uppercase tracking-[0.06em] text-ink-muted">{t('cart.from')}</p>
          <Link to={`/r/${r.slug}`} onClick={onNavigate} className="block truncate font-bold hover:text-brand-600">
            {name(r)}
          </Link>
        </div>
        <button type="button" onClick={clearCart} className="inline-flex items-center gap-1 text-body-sm font-semibold text-danger-600 hover:underline">
          <Trash2 className="size-4" aria-hidden />
          {t('cart.clear')}
        </button>
      </div>

      <ul className={compact ? 'max-h-[50vh] divide-y divide-border overflow-y-auto px-5' : 'flex-1 divide-y divide-border overflow-y-auto px-5'}>
        {cart.lines.map((l) => (
          <li key={l.key} className="flex gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{name(l)}</p>
              {l.options.length > 0 && <p className="text-body-sm text-ink-muted">{l.options.map((o) => name(o)).join(', ')}</p>}
              {l.note && <p className="text-body-sm text-ink-muted italic">“{l.note}”</p>}
              <p className="mt-1 text-body-sm font-semibold tabular">{formatPKR(lineTotal(l))}</p>
            </div>
            <QuantityStepper size="sm" value={l.quantity} onChange={(v) => setQuantity(l.key, v)} label={t('cart.qtyFor', { name: name(l) })} />
          </li>
        ))}
      </ul>

      <div className="space-y-3 border-t border-border px-5 py-4">
        {short > 0 && (
          <div className="rounded-md bg-saffron-50 p-3 dark:bg-saffron-500/10">
            <p className="text-body-sm font-semibold">{t('cart.addMore', { amount: formatPKR(short), min: formatPKR(r.min_order_amount) })}</p>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-pill bg-surface-0"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={r.min_order_amount}
              aria-valuenow={sub}
              aria-label={t('rest.minOrder')}
            >
              <div className="h-full rounded-pill bg-saffron-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
        <dl className="space-y-1.5 text-body-sm">
          <Row label={t('cart.subtotal')} value={formatPKR(sub)} />
          <Row
            label={pickup ? t('checkout.pickup') : t('rest.fee')}
            value={fee === 0 ? t('rest.free') : formatPKR(fee)}
            accent={fee === 0}
          />
          {SERVICE_FEE > 0 && <Row label={t('cart.serviceFee')} value={formatPKR(SERVICE_FEE)} />}
          <div className="flex justify-between border-t border-border pt-2 text-body">
            <dt className="font-bold">{t('cart.total')}</dt>
            <dd className="font-extrabold tabular">{formatPKR(sub + fee + SERVICE_FEE)}</dd>
          </div>
        </dl>
        <p className="flex items-center gap-1.5 text-label text-ink-muted">
          <TicketPercent className="size-4 shrink-0" aria-hidden />
          {t('cart.promoNext')}
        </p>
        <Button
          block
          size="lg"
          disabled={short > 0}
          onClick={() => {
            onNavigate?.()
            navigate('/checkout')
          }}
        >
          {t('cart.checkout')}
        </Button>
      </div>
    </div>
  )
}

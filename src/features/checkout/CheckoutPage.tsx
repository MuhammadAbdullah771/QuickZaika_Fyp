import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Banknote, Bike, Check, MapPin, Pencil, Plus, Store, Tag as TagIcon, X } from 'lucide-react'
import type { Address } from '@/types/domain'
import { Button, buttonClass } from '@/components/ui/Button'
import { Alert, Card, Input, Textarea } from '@/components/ui/primitives'
import { formatPKR, useLocalName } from '@/lib/format'
import { isPkMobile } from '@/lib/validation'
import { addressesStore, checkCoupon, placeOrder, SERVICE_FEE } from '@/mocks/api'
import { cartSubtotal, clearCart, lineTotal, modeStore, setMode, useCart } from '@/features/cart/cart'
import { useSession } from '@/features/auth/session'
import { AddressModal } from '@/features/account/AddressForm'

export default function CheckoutPage() {
  const { t } = useTranslation()
  const name = useLocalName()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const user = useSession()!
  const cart = useCart()
  const addresses = addressesStore.useStore()

  const mode = modeStore.useStore()
  const pickup = mode === 'pickup' && !!cart.restaurant?.accepts_pickup
  const setPickup = (p: boolean) => setMode(p ? 'pickup' : 'delivery')
  const [addressId, setAddressId] = useState<number | null>(() => (addresses.find((a) => a.is_default) ?? addresses[0])?.id ?? null)
  const [editing, setEditing] = useState<Address | null | 'new'>(null)
  const [phone, setPhone] = useState(user.phone)
  const [notes, setNotes] = useState('')
  const [code, setCode] = useState('')
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const place = useMutation({
    mutationFn: placeOrder,
    onSuccess: (order) => {
      clearCart()
      qc.invalidateQueries({ queryKey: ['orders'] })
      navigate(`/orders/${order.order_number}?placed=1`, { replace: true })
    },
    onError: () => setError(t('checkout.failed')),
  })

  if (!cart.restaurant || cart.lines.length === 0) {
    if (place.isSuccess || place.isPending) return null
    return <Navigate to="/restaurants" replace />
  }

  const r = cart.restaurant
  const sub = cartSubtotal(cart)
  const fee = pickup ? 0 : r.delivery_fee
  const discount = coupon?.discount ?? 0
  const total = Math.max(0, sub + fee + SERVICE_FEE - discount)
  const address = addresses.find((a) => a.id === addressId) ?? null
  const belowMin = sub < r.min_order_amount

  const applyCoupon = async () => {
    if (!code.trim()) return
    setChecking(true)
    setCouponError(null)
    const res = await checkCoupon(code, sub)
    setChecking(false)
    if (res.ok) {
      setCoupon({ code: res.code, discount: res.discount })
      setCode('')
    } else setCouponError(res.reason === 'min_order' ? t('checkout.couponMin', { amount: formatPKR(res.min ?? 0) }) : t('checkout.couponInvalid'))
  }

  const submit = () => {
    setError(null)
    if (!pickup && !address) return setError(t('checkout.needAddress'))
    if (!isPkMobile(phone)) return setError(t('validation.phone'))
    if (belowMin) return setError(t('cart.addMore', { amount: formatPKR(r.min_order_amount - sub), min: formatPKR(r.min_order_amount) }))
    place.mutate({ cart, address, is_pickup: pickup, coupon, special_instructions: notes.trim() || undefined, customer: { name: user.name, phone } })
  }

  return (
    <div className="container-page py-6 md:py-10">
      <Link to={`/r/${r.slug}`} className="text-body-sm font-semibold text-brand-600 hover:underline">
        ← {name(r)}
      </Link>
      <h1 className="mt-2 text-h1 font-extrabold">{t('checkout.title')}</h1>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Mode */}
          <Card className="p-5">
            <h2 className="text-h3 font-bold">{t('checkout.how')}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3" role="radiogroup">
              <ModeOption on={!pickup} onClick={() => setPickup(false)} icon={<Bike />} title={t('checkout.delivery')} lead={t('rest.minutes', { n: r.delivery_time_minutes })} />
              <ModeOption
                on={pickup}
                onClick={() => r.accepts_pickup && setPickup(true)}
                disabled={!r.accepts_pickup}
                icon={<Store />}
                title={t('checkout.pickup')}
                lead={r.accepts_pickup ? t('checkout.pickupLead') : t('rest.deliveryOnly')}
              />
            </div>
          </Card>

          {/* Address */}
          {!pickup ? (
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-h3 font-bold">{t('checkout.address')}</h2>
                <button type="button" onClick={() => setEditing('new')} className="inline-flex items-center gap-1 text-body-sm font-semibold text-brand-600 hover:underline">
                  <Plus className="size-4" aria-hidden />
                  {t('address.add')}
                </button>
              </div>
              {addresses.length === 0 ? (
                <p className="mt-3 text-body-sm text-ink-muted">{t('checkout.noAddress')}</p>
              ) : (
                <ul className="mt-4 grid gap-3 md:grid-cols-2" role="radiogroup" aria-label={t('checkout.address')}>
                  {addresses.map((a) => (
                    <li key={a.id}>
                      <div
                        role="radio"
                        aria-checked={a.id === addressId}
                        tabIndex={0}
                        onClick={() => setAddressId(a.id)}
                        onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), setAddressId(a.id))}
                        className={clsx(
                          'relative h-full cursor-pointer rounded-md border-2 p-4 pe-10 transition-colors',
                          a.id === addressId ? 'border-brand-600 bg-brand-50' : 'border-border hover:border-border-strong',
                        )}
                      >
                        <p className="flex items-center gap-2 font-semibold">
                          <MapPin className="size-4 text-brand-600" aria-hidden />
                          {t(`address.labels.${a.label}`, { defaultValue: a.label })}
                        </p>
                        <p className="mt-1 text-body-sm">{a.address_line}</p>
                        <p className="text-body-sm text-ink-muted">
                          {a.area}, {a.city}
                          {a.landmark ? ` · ${a.landmark}` : ''}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setEditing(a)
                          }}
                          aria-label={t('address.edit')}
                          className="absolute end-2 top-2 grid size-8 place-items-center rounded-full text-ink-muted hover:bg-surface-100"
                        >
                          <Pencil className="size-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ) : (
            <Card className="p-5">
              <h2 className="text-h3 font-bold">{t('checkout.pickupFrom')}</h2>
              <p className="mt-2 text-body">
                {name(r)} · {r.area}
              </p>
              <p className="text-body-sm text-ink-muted">{t('checkout.pickupNote')}</p>
            </Card>
          )}

          {/* Contact + notes */}
          <Card className="space-y-4 p-5">
            <h2 className="text-h3 font-bold">{t('checkout.contact')}</h2>
            <Input label={t('auth.phone')} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" hint={t('checkout.phoneHint')} />
            <Textarea label={t('checkout.instructions')} placeholder={t('checkout.instructionsPlaceholder')} value={notes} maxLength={250} onChange={(e) => setNotes(e.target.value)} />
          </Card>

          {/* Payment */}
          <Card className="p-5">
            <h2 className="text-h3 font-bold">{t('checkout.payment')}</h2>
            <div className="mt-4 flex items-center gap-4 rounded-md border-2 border-brand-600 bg-brand-50 p-4">
              <span className="grid size-11 place-items-center rounded-full bg-success-50 text-success-600">
                <Banknote className="size-6" aria-hidden />
              </span>
              <div className="flex-1">
                <p className="font-semibold">{t('checkout.cod')}</p>
                <p className="text-body-sm text-ink-muted">{t('checkout.codLead', { amount: formatPKR(total) })}</p>
              </div>
              <Check className="size-5 text-brand-600" aria-hidden />
            </div>
            <p className="mt-3 text-body-sm text-ink-muted">{t('checkout.onlineSoon')}</p>
          </Card>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-20">
          <Card className="overflow-hidden">
            <h2 className="border-b border-border px-5 py-4 text-h3 font-bold">{t('checkout.summary')}</h2>
            <ul className="divide-y divide-border px-5">
              {cart.lines.map((l) => (
                <li key={l.key} className="flex gap-3 py-3 text-body-sm">
                  <span className="font-semibold tabular">{l.quantity}×</span>
                  <span className="flex-1">
                    {name(l)}
                    {l.options.length > 0 && <span className="block text-ink-muted">{l.options.map((o) => name(o)).join(', ')}</span>}
                  </span>
                  <span className="tabular">{formatPKR(lineTotal(l))}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-border px-5 py-4">
              {coupon ? (
                <div className="flex items-center justify-between rounded-md bg-success-50 px-3 py-2 text-body-sm text-success-600">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <TagIcon className="size-4" aria-hidden />
                    {coupon.code}
                  </span>
                  <button type="button" onClick={() => setCoupon(null)} aria-label={t('checkout.removeCoupon')} className="grid size-7 place-items-center rounded-full hover:bg-success-600/10">
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  <Input
                    label={t('checkout.coupon')}
                    className="flex-1 [&_label]:sr-only"
                    placeholder={t('checkout.couponPlaceholder')}
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && applyCoupon()}
                    error={couponError}
                  />
                  <Button variant="secondary" className="h-12" onClick={applyCoupon} loading={checking}>
                    {t('checkout.apply')}
                  </Button>
                </div>
              )}
            </div>

            <dl className="space-y-2 border-t border-border px-5 py-4 text-body-sm">
              <Row label={t('cart.subtotal')} value={formatPKR(sub)} />
              <Row label={t('checkout.deliveryFee')} value={fee ? formatPKR(fee) : t('rest.free')} />
              {SERVICE_FEE > 0 && <Row label={t('checkout.serviceFee')} value={formatPKR(SERVICE_FEE)} />}
              {discount > 0 && <Row label={t('checkout.discount')} value={`− ${formatPKR(discount)}`} className="text-success-600" />}
              <div className="flex justify-between border-t border-border pt-3 text-body-lg font-bold">
                <dt>{t('checkout.total')}</dt>
                <dd className="tabular">{formatPKR(total)}</dd>
              </div>
            </dl>

            <div className="space-y-3 px-5 pb-5">
              {error && <Alert>{error}</Alert>}
              <Button variant="accent" size="lg" block onClick={submit} loading={place.isPending}>
                {t('checkout.place', { amount: formatPKR(total) })}
              </Button>
              <p className="text-center text-label text-ink-muted">{t('checkout.terms')}</p>
            </div>
          </Card>
          <Link to={`/r/${r.slug}`} className={buttonClass('ghost', 'md', 'mt-3 w-full')}>
            {t('checkout.addMore')}
          </Link>
        </aside>
      </div>

      <AddressModal
        open={editing !== null}
        onClose={() => {
          setEditing(null)
          const list = addressesStore.get()
          if (!addressId && list.length) setAddressId(list[list.length - 1]!.id)
        }}
        initial={editing === 'new' ? null : editing}
        defaults={{ name: user.name, phone: user.phone }}
      />
    </div>
  )
}

function ModeOption({ on, onClick, icon, title, lead, disabled }: { on: boolean; onClick: () => void; icon: React.ReactNode; title: string; lead: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        'flex flex-col items-start gap-2 rounded-md border-2 p-4 text-start transition-colors disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:size-6',
        on ? 'border-brand-600 bg-brand-50 [&>svg]:text-brand-600' : 'border-border hover:border-border-strong [&>svg]:text-ink-muted',
      )}
    >
      {icon}
      <span className="font-semibold">{title}</span>
      <span className="text-body-sm text-ink-muted">{lead}</span>
    </button>
  )
}

function Row({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={clsx('flex justify-between', className)}>
      <dt className={className ? undefined : 'text-ink-muted'}>{label}</dt>
      <dd className="tabular">{value}</dd>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Check } from 'lucide-react'
import type { MenuItem, RestaurantSummary } from '@/types/domain'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FoodImage } from '@/components/ui/FoodImage'
import { QuantityStepper, Tag, Textarea } from '@/components/ui/primitives'
import { formatPKR, useLocalName } from '@/lib/format'
import { addToCart, clearCart, conflictsWith, unitPrice, type CartLine } from '@/features/cart/cart'

export function ItemModal({ item, restaurant, onClose }: { item: MenuItem | null; restaurant: RestaurantSummary; onClose: () => void }) {
  if (!item) return null
  return <ItemModalInner key={item.id} item={item} restaurant={restaurant} onClose={onClose} />
}

function ItemModalInner({ item, restaurant, onClose }: { item: MenuItem; restaurant: RestaurantSummary; onClose: () => void }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  const [confirmSwitch, setConfirmSwitch] = useState(false)
  // Required single-choice groups start on their first option, like the mobile app.
  const [picked, setPicked] = useState<Record<number, number[]>>(() =>
    Object.fromEntries(item.option_groups.map((g) => [g.id, g.min_select === 1 && g.max_select === 1 ? [g.options[0]!.id] : []])),
  )

  const chosen: CartLine['options'] = useMemo(
    () => item.option_groups.flatMap((g) => g.options.filter((o) => picked[g.id]?.includes(o.id)).map(({ id, name, name_urdu, price_delta }) => ({ id, name, name_urdu, price_delta }))),
    [item, picked],
  )
  const invalid = item.option_groups.filter((g) => (picked[g.id]?.length ?? 0) < g.min_select)
  const total = unitPrice(item, chosen) * qty

  const toggle = (groupId: number, optionId: number, max: number) =>
    setPicked((p) => {
      const cur = p[groupId] ?? []
      if (max === 1) return { ...p, [groupId]: [optionId] }
      if (cur.includes(optionId)) return { ...p, [groupId]: cur.filter((x) => x !== optionId) }
      if (cur.length >= max) return p
      return { ...p, [groupId]: [...cur, optionId] }
    })

  const add = (force = false) => {
    setTried(true)
    if (invalid.length) return
    if (!force && conflictsWith(restaurant.id)) {
      setConfirmSwitch(true)
      return
    }
    if (force) clearCart()
    addToCart(restaurant, item, chosen, qty, note.trim() || undefined)
    onClose()
  }

  return (
    <>
      <Modal
        open
        onClose={onClose}
        title={name(item)}
        hideTitle
        footer={
          <div className="flex items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} min={1} label={t('item.quantity')} />
            <Button block size="lg" onClick={() => add()} disabled={!item.is_available}>
              {item.is_available ? t('item.add', { price: formatPKR(total) }) : t('item.unavailable')}
            </Button>
          </div>
        }
      >
        <FoodImage src={item.image_url} alt="" seed={`${item.id}${item.name}`} className="aspect-[16/9] w-full md:rounded-t-xl" />
        <div className="space-y-6 p-5">
          <div>
            <div className="flex flex-wrap gap-1.5">
              {item.is_popular && <Tag tone="brand">{t('item.popular')}</Tag>}
              {item.is_daily_deal && <Tag tone="saffron">{t('item.deal')}</Tag>}
            </div>
            <h2 className="mt-2 text-h2 font-bold">{name(item)}</h2>
            <p className="mt-1 text-body text-ink-muted">{item.description}</p>
            <p className="mt-2 flex items-baseline gap-2 tabular">
              <span className="text-h3 font-bold">{formatPKR(unitPrice(item))}</span>
              {item.discount_percent > 0 && <span className="text-body-sm text-ink-muted line-through">{formatPKR(item.price)}</span>}
            </p>
          </div>

          {item.option_groups.map((g) => {
            const single = g.max_select === 1
            const count = picked[g.id]?.length ?? 0
            const bad = tried && count < g.min_select
            return (
              <fieldset key={g.id}>
                <legend className="flex w-full items-center justify-between gap-2">
                  <span className="text-h3 font-bold">{name(g)}</span>
                  <Tag tone={bad ? 'danger' : g.min_select > 0 ? 'brand' : 'neutral'}>
                    {g.min_select > 0 ? t('item.required') : t('item.upTo', { n: g.max_select })}
                  </Tag>
                </legend>
                <ul className="mt-3 divide-y divide-border rounded-md border border-border">
                  {g.options.map((o) => {
                    const on = picked[g.id]?.includes(o.id) ?? false
                    const full = !single && !on && count >= g.max_select
                    return (
                      <li key={o.id}>
                        <label className={clsx('flex cursor-pointer items-center gap-3 px-4 py-3', full && 'cursor-not-allowed opacity-50')}>
                          <input
                            type={single ? 'radio' : 'checkbox'}
                            name={`g-${g.id}`}
                            checked={on}
                            disabled={full}
                            onChange={() => toggle(g.id, o.id, g.max_select)}
                            className="peer sr-only"
                          />
                          <span
                            className={clsx(
                              'grid size-5 shrink-0 place-items-center border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-brand-600',
                              single ? 'rounded-full' : 'rounded-sm',
                              on ? 'border-brand-600 bg-brand-600 text-ink-inverse' : 'border-border-strong',
                            )}
                            aria-hidden
                          >
                            {on && (single ? <span className="size-2 rounded-full bg-ink-inverse" /> : <Check className="size-3.5" strokeWidth={3} />)}
                          </span>
                          <span className="flex-1">{name(o)}</span>
                          {o.price_delta > 0 && <span className="text-body-sm text-ink-muted tabular">+{formatPKR(o.price_delta)}</span>}
                        </label>
                      </li>
                    )
                  })}
                </ul>
                {bad && <p className="mt-1.5 text-body-sm text-danger-600">{t('item.pickOne', { group: name(g) })}</p>}
              </fieldset>
            )
          })}

          <Textarea label={t('item.note')} placeholder={t('item.notePlaceholder')} value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} />
        </div>
      </Modal>

      <Modal
        open={confirmSwitch}
        onClose={() => setConfirmSwitch(false)}
        title={t('cart.switchTitle')}
        size="sm"
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" block onClick={() => setConfirmSwitch(false)}>
              {t('common.cancel')}
            </Button>
            <Button block onClick={() => add(true)}>
              {t('cart.switchConfirm')}
            </Button>
          </div>
        }
      >
        <p className="p-5 text-body text-ink-muted">{t('cart.switchLead', { name: name(restaurant) })}</p>
      </Modal>
    </>
  )
}

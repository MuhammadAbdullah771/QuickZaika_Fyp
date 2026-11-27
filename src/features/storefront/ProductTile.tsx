import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Plus } from 'lucide-react'
import type { MenuItem, RestaurantSummary } from '@/types/domain'
import { FoodImage } from '@/components/ui/FoodImage'
import { QuantityStepper } from '@/components/ui/primitives'
import { formatPKR, useLocalName } from '@/lib/format'
import { addToCart, conflictsWith, setQuantity, unitPrice, useCart } from '@/features/cart/cart'

/** Grocery-style product card: pack size up front, one-tap add and an inline stepper. */
export function ProductTile({ item, restaurant, onOpen }: { item: MenuItem; restaurant: RestaurantSummary; onOpen: () => void }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const key = `${item.id}::`
  const qty = useCart().lines.find((l) => l.key === key)?.quantity ?? 0
  const price = unitPrice(item)
  // Items with options, or a cart from another store, go through the item sheet (it handles the swap prompt).
  const quickAdd = () => (item.option_groups.length || conflictsWith(restaurant.id) ? onOpen() : addToCart(restaurant, item, [], 1))
  return (
    <div
      className={clsx(
        'group relative flex h-full flex-col rounded-lg border bg-surface-0 p-2.5 transition duration-300 ease-out-soft',
        qty ? 'border-brand-600 shadow-glow' : 'border-border shadow-card hover:shadow-hover',
        !item.is_available && 'opacity-60',
      )}
    >
      <button type="button" onClick={onOpen} disabled={!item.is_available} className="text-start">
        <span className="relative block overflow-hidden rounded-md bg-surface-50">
          <FoodImage src={item.image_url} alt="" seed={`${item.id}${item.name}`} className="aspect-square w-full transition-transform duration-500 ease-out-soft group-hover:scale-105" />
          {item.discount_percent > 0 && (
            <span className="absolute start-1.5 top-1.5 rounded-sm bg-danger-600 px-1.5 py-0.5 text-label font-bold text-white">−{item.discount_percent}%</span>
          )}
          {!item.is_available && <span className="absolute inset-x-1.5 bottom-1.5 rounded-sm bg-surface-0/90 px-1.5 py-0.5 text-center text-label font-semibold">{t('item.soldOut')}</span>}
        </span>
        <span className="mt-2 flex items-baseline gap-1.5 tabular">
          <span className="font-bold">{formatPKR(price)}</span>
          {item.discount_percent > 0 && <span className="text-label text-ink-muted line-through">{formatPKR(item.price)}</span>}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-body-sm leading-snug font-semibold">{name(item)}</span>
        {item.unit && <span className="mt-0.5 block text-label text-ink-muted">{item.unit}</span>}
      </button>
      {item.is_available && (
        <div className="mt-auto pt-2.5">
          {qty > 0 ? (
            <QuantityStepper size="sm" value={qty} onChange={(v) => setQuantity(key, v)} label={t('cart.qtyFor', { name: name(item) })} className="w-full justify-between" />
          ) : (
            <button
              type="button"
              onClick={quickAdd}
              aria-label={t('shops.addItem', { name: name(item) })}
              className="group/add flex h-9 w-full items-center justify-center gap-1 rounded-pill border border-brand-600 text-body-sm font-bold text-brand-600 transition-[background-color,color,box-shadow,transform] duration-200 hover:border-transparent hover:bg-brand-600 hover:bg-gradient-brand hover:text-white hover:shadow-glow active:scale-95"
            >
              <Plus className="size-4 transition-transform duration-300 ease-spring group-hover/add:rotate-90" aria-hidden />
              {t('shops.add')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

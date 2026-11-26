import { createStore } from '@/lib/store'
import type { ItemOption, MenuItem, RestaurantSummary } from '@/types/domain'

export interface CartLine {
  key: string
  item_id: number
  name: string
  name_urdu: string | null
  image_url: string | null
  unit_price: number
  options: Pick<ItemOption, 'id' | 'name' | 'name_urdu' | 'price_delta'>[]
  quantity: number
  note?: string
}

export type CartRestaurant = Pick<
  RestaurantSummary,
  'id' | 'slug' | 'name' | 'name_urdu' | 'min_order_amount' | 'delivery_fee' | 'delivery_time_minutes' | 'accepts_pickup' | 'area'
>

export interface Cart {
  restaurant: CartRestaurant | null
  lines: CartLine[]
}

export const cartStore = createStore<Cart>('qz.cart', { restaurant: null, lines: [] })
export const useCart = () => cartStore.useStore()

/** Delivery or pickup, chosen on the restaurant page and carried into checkout. */
export type OrderMode = 'delivery' | 'pickup'
export const modeStore = createStore<OrderMode>('qz.mode', 'delivery')
export const setMode = (m: OrderMode) => modeStore.set(m)

/** Price of one unit after the item discount, plus chosen options. */
export function unitPrice(item: Pick<MenuItem, 'price' | 'discount_percent'>, options: { price_delta: number }[] = []) {
  const base = Math.round(item.price * (1 - item.discount_percent / 100))
  return base + options.reduce((s, o) => s + o.price_delta, 0)
}

export const lineTotal = (l: CartLine) => l.unit_price * l.quantity
export const cartSubtotal = (c: Cart) => c.lines.reduce((s, l) => s + lineTotal(l), 0)
export const cartCount = (c: Cart) => c.lines.reduce((s, l) => s + l.quantity, 0)

export function toCartRestaurant(r: RestaurantSummary): CartRestaurant {
  const { id, slug, name, name_urdu, min_order_amount, delivery_fee, delivery_time_minutes, accepts_pickup, area } = r
  return { id, slug, name, name_urdu, min_order_amount, delivery_fee, delivery_time_minutes, accepts_pickup, area }
}

/** True when adding from this restaurant would replace a cart from another one. */
export const conflictsWith = (restaurantId: number) => {
  const c = cartStore.get()
  return c.restaurant !== null && c.restaurant.id !== restaurantId && c.lines.length > 0
}

export function addToCart(restaurant: RestaurantSummary, item: MenuItem, options: CartLine['options'], quantity: number, note?: string) {
  const key = `${item.id}:${options.map((o) => o.id).sort().join(',')}:${note ?? ''}`
  cartStore.set((c) => {
    const base: Cart = c.restaurant?.id === restaurant.id ? c : { restaurant: toCartRestaurant(restaurant), lines: [] }
    const existing = base.lines.find((l) => l.key === key)
    const lines = existing
      ? base.lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(20, l.quantity + quantity) } : l))
      : [
          ...base.lines,
          {
            key,
            item_id: item.id,
            name: item.name,
            name_urdu: item.name_urdu,
            image_url: item.image_url,
            unit_price: unitPrice(item, options),
            options,
            quantity,
            note: note || undefined,
          },
        ]
    return { restaurant: base.restaurant ?? toCartRestaurant(restaurant), lines }
  })
}

export function setQuantity(key: string, quantity: number) {
  cartStore.set((c) => {
    const lines = quantity <= 0 ? c.lines.filter((l) => l.key !== key) : c.lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(20, quantity) } : l))
    return { restaurant: lines.length ? c.restaurant : null, lines }
  })
}

export const clearCart = () => cartStore.set({ restaurant: null, lines: [] })

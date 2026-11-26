/**
 * Mock API used during the UI phase. Function names and return shapes follow the real
 * endpoints (GET /restaurants, GET /restaurants/{slug}, POST /orders, ...), so each one
 * becomes a thin call through src/api/client.ts when the backend modules land.
 */
import { createStore } from '@/lib/store'
import { isShop, type Address, type BusinessType, type Order, type OrderStatus, type RestaurantDetail, type RestaurantSummary } from '@/types/domain'
import { COUPONS, CUISINES, RESTAURANTS } from './data'
import { liveAds } from './ads'
import type { Cart } from '@/features/cart/cart'
import { cartSubtotal, lineTotal } from '@/features/cart/cart'

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms))

const summary = ({ categories: _c, reviews: _r, address: _a, phone: _p, ...rest }: RestaurantDetail): RestaurantSummary => rest

/* ----------------------------------------------------------------- catalogue */

export type SortKey = 'recommended' | 'rating' | 'fastest' | 'distance' | 'min_order'

export interface RestaurantFilters {
  q?: string
  /** One or more cuisine slugs; a restaurant matches if it serves any of them. */
  cuisines?: string[]
  sort?: SortKey
  free_delivery?: boolean
  open_now?: boolean
  price?: string
  top_rated?: boolean
  deals?: boolean
  pickup?: boolean
  home_chef?: boolean
  /** Food (default) vs the Grocery & shops vertical. */
  vertical?: 'food' | 'shops' | 'all'
  shop_type?: BusinessType
  /** Shops that stock this aisle (SHOP_CATEGORIES slug). */
  aisle?: string
}

/** Platform offers shown on restaurant pages; codes are checked again at checkout. */
export const OFFERS = COUPONS

export async function fetchCuisines() {
  await wait(150)
  return CUISINES
}

export async function fetchRestaurants(f: RestaurantFilters = {}): Promise<RestaurantSummary[]> {
  await wait()
  const q = f.q?.trim().toLowerCase()
  const vertical = f.vertical ?? 'food'
  let list = RESTAURANTS.filter((r) => {
    if (vertical !== 'all' && isShop(r) !== (vertical === 'shops')) return false
    if (f.shop_type && r.business_type !== f.shop_type) return false
    if (f.aisle && !r.shop_categories?.includes(f.aisle)) return false
    if (f.cuisines?.length && !r.cuisines.some((c) => f.cuisines!.includes(c.slug))) return false
    if (f.free_delivery && !r.has_free_delivery) return false
    if (f.top_rated && r.rating < 4.5) return false
    if (f.deals && r.deal_percent === 0) return false
    if (f.pickup && !r.accepts_pickup) return false
    if (f.home_chef && r.business_type !== 'home_chef') return false
    if (f.open_now && !r.is_open) return false
    if (f.price && r.price_level !== f.price) return false
    if (q) {
      const hay = [r.name, r.name_urdu, r.area, ...r.cuisines.map((c) => c.name), ...r.categories.flatMap((c) => c.items.map((i) => i.name))]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
  const by: Record<SortKey, (a: RestaurantSummary, b: RestaurantSummary) => number> = {
    recommended: (a, b) => Number(b.is_open) - Number(a.is_open) || Number(b.is_promoted) - Number(a.is_promoted) || b.rating - a.rating,
    rating: (a, b) => b.rating - a.rating,
    fastest: (a, b) => a.delivery_time_minutes - b.delivery_time_minutes,
    distance: (a, b) => a.distance_km - b.distance_km,
    min_order: (a, b) => a.min_order_amount - b.min_order_amount,
  }
  list = [...list].sort(by[f.sort ?? 'recommended'])

  // Paid placements: "search top" wins on matching keywords, "featured listing" on the default sort.
  const ads = new Map<number, number>()
  if (q) liveAds('search_top').forEach((c) => c.keywords.some((k) => q.includes(k) || k.includes(q)) && ads.set(c.restaurant_id, c.id))
  if ((f.sort ?? 'recommended') === 'recommended') liveAds('featured_listing').forEach((c) => !ads.has(c.restaurant_id) && ads.set(c.restaurant_id, c.id))
  const sponsored = list.filter((r) => ads.has(r.id) && r.is_open)
  list = [...sponsored, ...list.filter((r) => !sponsored.includes(r))]
  return list.map((r) => ({ ...summary(r), ad_id: ads.get(r.id) ?? null }))
}

/** Restaurants and shops with a live "featured listing" campaign (home page row). */
export async function fetchSponsored(): Promise<RestaurantSummary[]> {
  await wait(200)
  return liveAds('featured_listing')
    .flatMap((c): RestaurantSummary[] => {
      const r = RESTAURANTS.find((x) => x.id === c.restaurant_id)
      return r ? [{ ...summary(r), ad_id: c.id }] : []
    })
}

export async function fetchRestaurant(slug: string): Promise<RestaurantDetail> {
  await wait()
  const r = RESTAURANTS.find((x) => x.slug === slug)
  if (!r) throw new Error('NOT_FOUND')
  return r
}

/* ---------------------------------------------------------------- favourites */

export const favoritesStore = createStore<number[]>('qz.favorites', [1, 5])
export const toggleFavorite = (id: number) =>
  favoritesStore.set((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

/* ----------------------------------------------------------------- addresses */

export const addressesStore = createStore<Address[]>('qz.addresses', [
  { id: 1, label: 'Home', recipient_name: 'Ali Raza', phone: '03001234567', address_line: 'House 12, Street 4, Block C', area: 'Gulberg III', city: 'Lahore', landmark: 'Near Liberty Market', is_default: true },
  { id: 2, label: 'Work', recipient_name: 'Ali Raza', phone: '03001234567', address_line: 'Arfa Software Technology Park, Ferozepur Road', area: 'Model Town', city: 'Lahore', landmark: null, is_default: false },
])

export function saveAddress(a: Omit<Address, 'id'> & { id?: number }) {
  addressesStore.set((list) => {
    const id = a.id ?? Date.now()
    const next = a.id ? list.map((x) => (x.id === a.id ? { ...x, ...a, id } : x)) : [...list, { ...a, id }]
    return a.is_default ? next.map((x) => ({ ...x, is_default: x.id === id })) : next
  })
}

export const deleteAddress = (id: number) => addressesStore.set((l) => l.filter((a) => a.id !== id))

/* -------------------------------------------------------------------- coupons */

export type CouponResult = { ok: true; code: string; discount: number } | { ok: false; reason: 'invalid' | 'min_order'; min?: number }

export async function checkCoupon(code: string, subtotal: number): Promise<CouponResult> {
  await wait(300)
  const c = COUPONS.find((x) => x.code === code.trim().toUpperCase())
  if (!c) return { ok: false, reason: 'invalid' }
  if (subtotal < c.min_order) return { ok: false, reason: 'min_order', min: c.min_order }
  const raw = c.type === 'fixed' ? c.value : Math.round((subtotal * c.value) / 100)
  return { ok: true, code: c.code, discount: Math.min(raw, c.max_discount) }
}

/* --------------------------------------------------------------------- orders */

export const SERVICE_FEE = 0

/**
 * Demo timeline: status advances by time since the order was placed,
 * so the tracking screen shows a realistic live order.
 */
const TIMELINE: [OrderStatus, number][] = [
  ['pending', 0],
  ['accepted', 15],
  ['preparing', 30],
  ['ready_for_pickup', 75],
  ['picked_up', 95],
  ['delivered', 180],
]

const RIDER = { name: 'Bilal Ahmed', phone: '03111234567', vehicle: 'Honda CD-70 · LEB-4521', rating: 4.8 }

function withLiveStatus(o: Order): Order {
  if (!['pending', 'accepted', 'preparing', 'ready_for_pickup', 'picked_up'].includes(o.status)) return o
  const elapsed = (Date.now() - new Date(o.placed_at).getTime()) / 1000
  const timeline = o.is_pickup ? TIMELINE.filter(([s]) => s !== 'picked_up') : TIMELINE
  let status: OrderStatus = o.status
  const times = { ...o.status_times }
  for (const [s, at] of timeline) {
    if (elapsed >= at) {
      status = s
      times[s] ??= new Date(new Date(o.placed_at).getTime() + at * 1000).toISOString()
    }
  }
  return { ...o, status, status_times: times, rider: ['picked_up', 'delivered'].includes(status) && !o.is_pickup ? RIDER : o.rider ?? null }
}

const pastOrder = (n: number, restaurantIdx: number, daysAgo: number, status: OrderStatus): Order => {
  const r = RESTAURANTS[restaurantIdx]!
  const item = r.categories[0]!.items[0]!
  const placed = new Date(Date.now() - daysAgo * 86400000).toISOString()
  const qty = 2
  const sub = item.price * qty
  return {
    id: n,
    order_number: `QZ-2611-${String(4800 + n)}`,
    status,
    is_pickup: false,
    payment_method: 'cod',
    restaurant: { id: r.id, slug: r.slug, name: r.name, name_urdu: r.name_urdu, area: r.area, cover_url: r.cover_url, cuisines: r.cuisines, phone: r.phone },
    customer_name: 'Ali Raza',
    customer_phone: '03001234567',
    address: { label: 'Home', address_line: 'House 12, Street 4, Block C', area: 'Gulberg III', city: 'Lahore', landmark: 'Near Liberty Market' },
    lines: [{ item_id: item.id, name: item.name, name_urdu: item.name_urdu, unit_price: item.price, quantity: qty, options: [], line_total: sub }],
    item_subtotal: sub,
    delivery_fee: r.delivery_fee,
    service_fee: 0,
    discount_total: 0,
    grand_total: sub + r.delivery_fee,
    estimated_minutes: r.delivery_time_minutes,
    delivery_pin: '4821',
    rider: status === 'delivered' ? RIDER : null,
    placed_at: placed,
    status_times: { pending: placed, [status]: placed },
    reviewed: n === 1,
  }
}

export const ordersStore = createStore<Order[]>('qz.orders', [pastOrder(1, 1, 3, 'delivered'), pastOrder(2, 3, 9, 'delivered'), pastOrder(3, 0, 16, 'cancelled')])

export async function fetchOrders(): Promise<Order[]> {
  await wait(250)
  return ordersStore.get().map(withLiveStatus).sort((a, b) => b.placed_at.localeCompare(a.placed_at))
}

export async function fetchOrder(orderNumber: string): Promise<Order> {
  await wait(200)
  const o = ordersStore.get().find((x) => x.order_number === orderNumber)
  if (!o) throw new Error('NOT_FOUND')
  return withLiveStatus(o)
}

export interface PlaceOrderInput {
  cart: Cart
  address: Address | null
  is_pickup: boolean
  coupon: { code: string; discount: number } | null
  special_instructions?: string
  customer: { name: string; phone: string }
}

export async function placeOrder(input: PlaceOrderInput): Promise<Order> {
  await wait(900)
  const r = input.cart.restaurant!
  const full = RESTAURANTS.find((x) => x.id === r.id)!
  const sub = cartSubtotal(input.cart)
  const fee = input.is_pickup ? 0 : r.delivery_fee
  const discount = input.coupon?.discount ?? 0
  const now = new Date().toISOString()
  const order: Order = {
    id: Date.now(),
    order_number: `QZ-${new Date().toISOString().slice(2, 4)}${new Date().toISOString().slice(5, 7)}-${Math.floor(1000 + Math.random() * 9000)}`,
    status: 'pending',
    is_pickup: input.is_pickup,
    payment_method: 'cod',
    restaurant: { id: r.id, slug: r.slug, name: r.name, name_urdu: r.name_urdu, area: r.area, cover_url: full.cover_url, cuisines: full.cuisines, phone: full.phone },
    customer_name: input.customer.name,
    customer_phone: input.customer.phone,
    address: input.is_pickup || !input.address ? null : input.address,
    lines: input.cart.lines.map((l) => ({
      item_id: l.item_id,
      name: l.name,
      name_urdu: l.name_urdu,
      unit_price: l.unit_price,
      quantity: l.quantity,
      options: l.options,
      note: l.note,
      line_total: lineTotal(l),
    })),
    item_subtotal: sub,
    delivery_fee: fee,
    service_fee: SERVICE_FEE,
    discount_total: discount,
    grand_total: Math.max(0, sub + fee + SERVICE_FEE - discount),
    coupon_code: input.coupon?.code ?? null,
    special_instructions: input.special_instructions,
    estimated_minutes: r.delivery_time_minutes + (input.is_pickup ? -10 : 0),
    delivery_pin: String(Math.floor(1000 + Math.random() * 9000)),
    rider: null,
    placed_at: now,
    status_times: { pending: now },
  }
  ordersStore.set((list) => [order, ...list])
  return order
}

export async function cancelOrder(orderNumber: string, reason: string) {
  await wait(400)
  ordersStore.set((list) =>
    list.map((o) =>
      o.order_number === orderNumber
        ? { ...o, status: 'cancelled' as const, status_times: { ...o.status_times, cancelled: new Date().toISOString() }, cancellation_reason: reason }
        : o,
    ),
  )
}

export async function submitReview(orderNumber: string, _rating: number, _comment: string) {
  await wait(400)
  ordersStore.set((list) => list.map((o) => (o.order_number === orderNumber ? { ...o, reviewed: true } : o)))
}

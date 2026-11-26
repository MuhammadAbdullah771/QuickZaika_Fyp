/**
 * Mock data for the restaurant (partner) panel. Shapes follow the partner endpoints
 * (GET /partner/orders, PATCH /partner/orders/{id}/status, /partner/menu, /partner/wallet ...),
 * so screens switch to the real API without changes.
 */
import { createStore } from '@/lib/store'
import type { MenuCategory, MenuItem, OrderStatus, Review } from '@/types/domain'
import { RESTAURANTS } from './data'

export const MY_RESTAURANT = RESTAURANTS[0]!

const min = (m: number) => new Date(Date.now() - m * 60000).toISOString()

/* --------------------------------------------------------------- shop status */

export interface ShopState {
  is_open: boolean
  busy: boolean
  prep_minutes: number
}

export const shopStore = createStore<ShopState>('qz.partner.shop', { is_open: true, busy: false, prep_minutes: 20 })

/* -------------------------------------------------------------------- orders */

export interface PartnerOrderLine {
  name: string
  quantity: number
  options?: string
  note?: string
}

export interface PartnerOrder {
  id: number
  order_number: string
  status: OrderStatus
  customer_name: string
  customer_phone: string
  area: string
  is_pickup: boolean
  lines: PartnerOrderLine[]
  total: number
  special_instructions?: string
  placed_at: string
  prep_minutes?: number
  accepted_at?: string
  rider?: string | null
  reject_reason?: string
}

const SEED_ORDERS: PartnerOrder[] = [
  { id: 101, order_number: 'QZ-2611-5012', status: 'pending', customer_name: 'Hamza Iqbal', customer_phone: '03214567890', area: 'Gulberg III', is_pickup: false, placed_at: min(1), total: 1610, lines: [{ name: 'Beef Nihari', quantity: 2, options: 'Full · Raita' }, { name: 'Khameeri Roti', quantity: 4 }], special_instructions: 'Extra ginger please, less oil.' },
  { id: 102, order_number: 'QZ-2611-5011', status: 'pending', customer_name: 'Mehwish Ali', customer_phone: '03005556677', area: 'Model Town', is_pickup: true, placed_at: min(3), total: 950, lines: [{ name: 'Maghaz Nihari', quantity: 1 }, { name: 'Kulcha', quantity: 2 }] },
  { id: 103, order_number: 'QZ-2611-5009', status: 'preparing', customer_name: 'Bilal Sheikh', customer_phone: '03331112233', area: 'Garden Town', is_pickup: false, placed_at: min(12), accepted_at: min(11), prep_minutes: 20, total: 2290, lines: [{ name: 'Nalli Nihari', quantity: 2 }, { name: 'Beef Paye', quantity: 1 }, { name: 'Khameeri Roti', quantity: 6 }] },
  { id: 104, order_number: 'QZ-2611-5008', status: 'accepted', customer_name: 'Ayesha Noor', customer_phone: '03017778899', area: 'Gulberg II', is_pickup: false, placed_at: min(6), accepted_at: min(5), prep_minutes: 15, total: 760, lines: [{ name: 'Beef Nihari', quantity: 1, options: 'Single' }, { name: 'Kulcha', quantity: 1 }], special_instructions: 'Ring the bell twice.' },
  { id: 105, order_number: 'QZ-2611-5006', status: 'ready_for_pickup', customer_name: 'Faisal Raza', customer_phone: '03124445566', area: 'Johar Town', is_pickup: false, placed_at: min(28), accepted_at: min(27), prep_minutes: 20, total: 1450, lines: [{ name: 'Beef Nihari', quantity: 2, options: 'Single' }], rider: 'Bilal Ahmed' },
  { id: 106, order_number: 'QZ-2611-5003', status: 'picked_up', customer_name: 'Zara Hussain', customer_phone: '03451239876', area: 'DHA Phase 5', is_pickup: false, placed_at: min(46), accepted_at: min(45), total: 1890, lines: [{ name: 'Nalli Nihari', quantity: 2 }], rider: 'Usman Ghani' },
  { id: 107, order_number: 'QZ-2611-4998', status: 'delivered', customer_name: 'Ali Raza', customer_phone: '03001234567', area: 'Gulberg III', is_pickup: false, placed_at: min(95), total: 1340, lines: [{ name: 'Beef Nihari', quantity: 2 }] },
  { id: 108, order_number: 'QZ-2611-4994', status: 'delivered', customer_name: 'Sana Khan', customer_phone: '03007654321', area: 'Cantt', is_pickup: true, placed_at: min(130), total: 700, lines: [{ name: 'Beef Paye', quantity: 1 }] },
  { id: 109, order_number: 'QZ-2611-4990', status: 'rejected', customer_name: 'Omar Farooq', customer_phone: '03209998877', area: 'Bahria Town', is_pickup: false, placed_at: min(160), total: 450, lines: [{ name: 'Haleem', quantity: 1 }], reject_reason: 'Item out of stock' },
  { id: 110, order_number: 'QZ-2611-4987', status: 'delivered', customer_name: 'Hina Malik', customer_phone: '03334443322', area: 'Gulberg', is_pickup: false, placed_at: min(210), total: 2180, lines: [{ name: 'Maghaz Nihari', quantity: 2 }, { name: 'Kulcha', quantity: 4 }] },
]

export const partnerOrdersStore = createStore<PartnerOrder[]>('qz.partner.orders', SEED_ORDERS)

const patch = (id: number, p: Partial<PartnerOrder>) =>
  partnerOrdersStore.set((list) => list.map((o) => (o.id === id ? { ...o, ...p } : o)))

export const acceptOrder = (id: number, prep: number) => patch(id, { status: 'accepted', prep_minutes: prep, accepted_at: new Date().toISOString() })
export const rejectOrder = (id: number, reason: string) => patch(id, { status: 'rejected', reject_reason: reason })
export const startPreparing = (id: number) => patch(id, { status: 'preparing' })
export const markReady = (id: number) => patch(id, { status: 'ready_for_pickup', rider: 'Bilal Ahmed' })
export const handOver = (id: number, isPickup: boolean) => patch(id, { status: isPickup ? 'delivered' : 'picked_up' })

const NAMES = ['Ahmed Khan', 'Fatima Zahra', 'Danish Ali', 'Rabia Aslam', 'Saad Qureshi', 'Iqra Javed']
const AREAS = ['Gulberg', 'Model Town', 'Johar Town', 'DHA Phase 6', 'Faisal Town', 'Garden Town']

/** Demo helper: drops a fresh order on the board so the live flow can be shown. */
export function simulateIncomingOrder() {
  const n = Math.floor(Math.random() * NAMES.length)
  const items = MY_RESTAURANT.categories.flatMap((c) => c.items).filter((i) => i.is_available)
  const a = items[n % items.length]!
  const b = items[(n + 3) % items.length]!
  const qa = 1 + (n % 2)
  partnerOrdersStore.set((list) => [
    {
      id: Date.now(),
      order_number: `QZ-2611-${5013 + list.length}`,
      status: 'pending',
      customer_name: NAMES[n]!,
      customer_phone: '0300' + String(1000000 + n * 12345).slice(0, 7),
      area: AREAS[n]!,
      is_pickup: n === 4,
      placed_at: new Date().toISOString(),
      total: a.price * qa + b.price * 2,
      lines: [{ name: a.name, quantity: qa }, { name: b.name, quantity: 2 }],
    },
    ...list,
  ])
}

export const REJECT_REASONS = ['outOfStock', 'tooBusy', 'closingSoon', 'other'] as const

/* ---------------------------------------------------------------------- menu */

export const menuStore = createStore<MenuCategory[]>('qz.partner.menu', MY_RESTAURANT.categories)

export const toggleAvailability = (itemId: number) =>
  menuStore.set((cats) => cats.map((c) => ({ ...c, items: c.items.map((i) => (i.id === itemId ? { ...i, is_available: !i.is_available } : i)) })))

export type ItemDraft = Pick<MenuItem, 'name' | 'name_urdu' | 'description' | 'price' | 'discount_percent' | 'is_available' | 'is_daily_deal' | 'category_id'> & { id?: number }

export function saveItem(d: ItemDraft) {
  menuStore.set((cats) => {
    const existing = d.id ? cats.flatMap((c) => c.items).find((i) => i.id === d.id) : undefined
    const item: MenuItem = { image_url: null, option_groups: [], ...existing, ...d, id: d.id ?? Date.now() }
    return cats.map((c) => {
      const items = c.items.filter((i) => i.id !== item.id)
      if (c.id !== item.category_id) return { ...c, items }
      const at = c.items.findIndex((i) => i.id === item.id)
      if (at >= 0 && items.length === c.items.length - 1) items.splice(at, 0, item)
      else items.push(item)
      return { ...c, items }
    })
  })
}

export const deleteItem = (itemId: number) => menuStore.set((cats) => cats.map((c) => ({ ...c, items: c.items.filter((i) => i.id !== itemId) })))

export const addCategory = (name: string, name_urdu: string | null) =>
  menuStore.set((cats) => [...cats, { id: Date.now(), name, name_urdu, items: [] }])

/* --------------------------------------------------------------------- hours */

export interface DayHours {
  day: number // 0 = Monday
  open: boolean
  opens: string
  closes: string
}

export const hoursStore = createStore<DayHours[]>(
  'qz.partner.hours',
  Array.from({ length: 7 }, (_, day) => ({ day, open: true, opens: day === 4 ? '14:00' : '07:00', closes: day >= 4 ? '00:30' : '23:30' })),
)

export interface Closure {
  id: number
  date: string
  reason: string
}

export const closuresStore = createStore<Closure[]>('qz.partner.closures', [{ id: 1, date: '2026-12-25', reason: 'Quaid Day: family holiday' }])

/* -------------------------------------------------------------------- wallet */

export type TxType = 'earning' | 'commission' | 'payout' | 'adjustment'

export interface WalletTx {
  id: number
  type: TxType
  amount: number // positive = credit, negative = debit
  ref: string
  created_at: string
  status: 'completed' | 'processing'
}

const day = (d: number, h = 21) => {
  const x = new Date()
  x.setDate(x.getDate() - d)
  x.setHours(h, 15, 0, 0)
  return x.toISOString()
}

export const COMMISSION_RATE = 0.15

export const walletStore = createStore<WalletTx[]>('qz.partner.wallet', [
  { id: 1, type: 'earning', amount: 18450, ref: 'Daily settlement · 14 orders', created_at: day(1), status: 'completed' },
  { id: 2, type: 'commission', amount: -2768, ref: 'Platform commission 15%', created_at: day(1), status: 'completed' },
  { id: 3, type: 'earning', amount: 22300, ref: 'Daily settlement · 17 orders', created_at: day(2), status: 'completed' },
  { id: 4, type: 'commission', amount: -3345, ref: 'Platform commission 15%', created_at: day(2), status: 'completed' },
  { id: 5, type: 'payout', amount: -35000, ref: 'Bank transfer · Meezan ****4521', created_at: day(3, 11), status: 'completed' },
  { id: 6, type: 'earning', amount: 15980, ref: 'Daily settlement · 12 orders', created_at: day(3), status: 'completed' },
  { id: 7, type: 'commission', amount: -2397, ref: 'Platform commission 15%', created_at: day(3), status: 'completed' },
  { id: 8, type: 'adjustment', amount: 650, ref: 'Refund reversal · QZ-2611-4871', created_at: day(4, 15), status: 'completed' },
  { id: 9, type: 'earning', amount: 19740, ref: 'Daily settlement · 15 orders', created_at: day(4), status: 'completed' },
  { id: 10, type: 'commission', amount: -2961, ref: 'Platform commission 15%', created_at: day(4), status: 'completed' },
])

export const walletBalance = (txs: WalletTx[]) => txs.filter((t) => t.status === 'completed').reduce((s, t) => s + t.amount, 0) + 12000

export function requestPayout(amount: number) {
  walletStore.set((l) => [{ id: Date.now(), type: 'payout', amount: -amount, ref: 'Bank transfer · Meezan ****4521', created_at: new Date().toISOString(), status: 'processing' }, ...l])
}

/* ------------------------------------------------------------------- reviews */

export interface PartnerReview extends Review {
  order_number: string
  items: string
}

export const reviewsStore = createStore<PartnerReview[]>('qz.partner.reviews', [
  { ...MY_RESTAURANT.reviews[0]!, order_number: 'QZ-2611-4920', items: 'Beef Nihari × 2' },
  { id: 11, customer_name: 'Hina M.', rating: 5, comment: 'Maghaz nihari was outstanding. Rotis came hot too.', created_at: day(0, 14), order_number: 'QZ-2611-4987', items: 'Maghaz Nihari × 2, Kulcha × 4', reply: null },
  { ...MY_RESTAURANT.reviews[1]!, order_number: 'QZ-2611-4901', items: 'Nalli Nihari × 1' },
  { id: 12, customer_name: 'Omar F.', rating: 2, comment: 'Haleem was not available after ordering, had to wait for a call. Please update the menu.', created_at: day(2, 20), order_number: 'QZ-2611-4890', items: 'Haleem × 1', reply: null },
  { ...MY_RESTAURANT.reviews[2]!, order_number: 'QZ-2611-4850', items: 'Beef Paye × 1, Khameeri Roti × 3' },
  { id: 13, customer_name: 'Rabia A.', rating: 4, comment: 'Taste 10/10. Portion of single plate could be a bit bigger.', created_at: day(6, 13), order_number: 'QZ-2611-4810', items: 'Beef Nihari × 1', reply: 'Thank you Rabia, we have noted this for our single plates.' },
  { id: 14, customer_name: 'Saad Q.', rating: 3, comment: 'Good food but packaging leaked a little.', created_at: day(8, 22), order_number: 'QZ-2611-4777', items: 'Beef Paye × 2', reply: null },
])

export const replyToReview = (id: number, reply: string) => reviewsStore.set((l) => l.map((r) => (r.id === id ? { ...r, reply } : r)))

/* ----------------------------------------------------------------- analytics */

/** Last 7 days of sales (oldest first) for the dashboard chart. */
export const SALES_7D = [14200, 16850, 15980, 19740, 15980, 22300, 18450].map((amount, i) => ({ date: day(7 - i, 12), amount, orders: Math.round(amount / 1320) }))

export const TOP_ITEMS = [
  { name: 'Beef Nihari', name_urdu: 'بیف نہاری', sold: 184, revenue: 119600 },
  { name: 'Nalli Nihari', name_urdu: 'نلی نہاری', sold: 96, revenue: 81600 },
  { name: 'Khameeri Roti', name_urdu: 'خمیری روٹی', sold: 612, revenue: 24480 },
  { name: 'Maghaz Nihari', name_urdu: 'مغز نہاری', sold: 41, revenue: 35055 },
  { name: 'Beef Paye', name_urdu: 'بیف پائے', sold: 38, revenue: 26600 },
]

/* ------------------------------------------------------------------ settings */

export interface PartnerProfile {
  name: string
  name_urdu: string
  description: string
  phone: string
  address: string
  area: string
  min_order_amount: number
  delivery_time_minutes: number
  accepts_pickup: boolean
  bank_name: string
  account_title: string
  iban: string
  notify_sound: boolean
  notify_sms: boolean
  notify_email: boolean
}

export const profileStore = createStore<PartnerProfile>('qz.partner.profile', {
  name: MY_RESTAURANT.name,
  name_urdu: MY_RESTAURANT.name_urdu ?? '',
  description: MY_RESTAURANT.description,
  phone: MY_RESTAURANT.phone,
  address: MY_RESTAURANT.address,
  area: MY_RESTAURANT.area,
  min_order_amount: MY_RESTAURANT.min_order_amount,
  delivery_time_minutes: MY_RESTAURANT.delivery_time_minutes,
  accepts_pickup: true,
  bank_name: 'Meezan Bank',
  account_title: 'Kamran Butt',
  iban: 'PK36MEZN0001234567894521',
  notify_sound: true,
  notify_sms: true,
  notify_email: false,
})

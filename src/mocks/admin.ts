import { createStore } from '@/lib/store'
import type { OrderStatus } from '@/components/ui/StatusBadge'
import { RESTAURANTS } from './data'

/**
 * Platform-wide mock data for the admin panel (UI phase). Every list is a persisted
 * store so actions (approve, assign, refund, block) survive a reload while testing.
 */

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
const daysAgo = (d: number, h = 12) => {
  const x = new Date()
  x.setDate(x.getDate() - d)
  x.setHours(h, (d * 17) % 60, 0, 0)
  return x.toISOString()
}

export const AREAS = ['Gulberg', 'Johar Town', 'DHA Phase 3', 'Model Town', 'Bahria Town', 'Iqbal Town', 'Cantt', 'Garden Town'] as const

/* ------------------------------------------------------------------ Orders */

export interface AdminOrder {
  id: number
  order_number: string
  restaurant: string
  restaurant_id: number
  customer: string
  customer_phone: string
  area: string
  rider: string | null
  status: OrderStatus
  items: number
  total: number
  delivery_fee: number
  distance_km: number
  placed_at: string
  is_pickup: boolean
  flag?: 'late' | 'unassigned' | 'waiting'
  note?: string
}

const CUSTOMER_NAMES = ['Hamza Iqbal', 'Mehwish Ali', 'Bilal Sheikh', 'Ayesha Noor', 'Faisal Raza', 'Zara Hussain', 'Omar Farooq', 'Hina Malik', 'Saad Qureshi', 'Rabia Anwar', 'Usman Tariq', 'Nida Javed', 'Ahmed Khan', 'Mariam Aslam', 'Talha Zafar', 'Sana Khan']
const RIDER_NAMES = ['Bilal Ahmed', 'Usman Ghani', 'Imran Shah', 'Waqas Ali', 'Naveed Akhtar', 'Asad Mehmood', 'Kashif Iqbal', 'Junaid Khan', 'Shahid Latif', 'Adeel Raza']

const ORDER_SPECS: [OrderStatus, number, number | null, AdminOrder['flag']?][] = [
  ['pending', 1, null],
  ['pending', 7, null, 'waiting'],
  ['pending', 3, null],
  ['accepted', 6, null],
  ['preparing', 12, 2],
  ['preparing', 18, null, 'unassigned'],
  ['ready_for_pickup', 22, null, 'unassigned'],
  ['ready_for_pickup', 25, 0],
  ['picked_up', 31, 1],
  ['picked_up', 52, 3, 'late'],
  ['picked_up', 28, 4],
  ['delivered', 64, 5],
  ['delivered', 80, 6],
  ['delivered', 95, 0],
  ['cancelled', 101, null],
  ['delivered', 120, 7],
  ['rejected', 133, null],
  ['delivered', 150, 8],
  ['delivery_failed', 172, 9],
  ['delivered', 190, 2],
]

const SEED_ORDERS: AdminOrder[] = ORDER_SPECS.map(([status, mins, rider, flag], i) => {
  const r = RESTAURANTS[i % RESTAURANTS.length]!
  const km = 1.2 + ((i * 7) % 50) / 10
  const fee = Math.min(400, Math.max(80, Math.round((100 + 25 * km) / 10) * 10))
  const items = 1 + ((i * 3) % 5)
  return {
    id: 9100 + i,
    order_number: `QZ-2611-${5040 - i}`,
    restaurant: r.name,
    restaurant_id: r.id,
    customer: CUSTOMER_NAMES[i % CUSTOMER_NAMES.length]!,
    customer_phone: `0300${String(1234567 + i * 7919).slice(0, 7)}`,
    area: AREAS[(i * 3) % AREAS.length]!,
    rider: rider === null ? null : RIDER_NAMES[rider]!,
    status,
    items,
    total: 450 + ((i * 677) % 2600) + fee,
    delivery_fee: fee,
    distance_km: Math.round(km * 10) / 10,
    placed_at: ago(mins),
    is_pickup: i === 2 || i === 13,
    flag,
    note: flag === 'late' ? 'Rider stuck near Kalma Chowk underpass' : undefined,
  }
})

export const adminOrdersStore = createStore<AdminOrder[]>('qz.admin.orders', SEED_ORDERS)

const patchOrder = (id: number, p: Partial<AdminOrder>) => adminOrdersStore.set((l) => l.map((o) => (o.id === id ? { ...o, ...p } : o)))
export const assignRider = (orderId: number, rider: string) => {
  patchOrder(orderId, { rider, flag: undefined })
  ridersStore.set((l) => l.map((r) => (r.name === rider ? { ...r, status: 'on_delivery' } : r)))
}
/** A delivery order the kitchen has accepted that still has no rider. Shared by dispatch, the dashboard and nav badges. */
export const needsRider = (o: AdminOrder) => !o.is_pickup && !o.rider && ['accepted', 'preparing', 'ready_for_pickup'].includes(o.status)

export const cancelAdminOrder =(id: number) => patchOrder(id, { status: 'cancelled', flag: undefined })

/* ------------------------------------------------------------- Restaurants */

export type PartnerStatus = 'active' | 'pending' | 'suspended'

export interface AdminRestaurant {
  id: number
  name: string
  owner: string
  phone: string
  email: string
  area: string
  cuisine: string
  type: 'restaurant' | 'home_chef'
  status: PartnerStatus
  rating: number
  orders_30d: number
  revenue_30d: number
  commission: number
  joined_at: string
  cover_url: string | null
  docs: { cnic: boolean; food_license: boolean; bank: boolean; menu: boolean }
  note?: string
}

const OWNERS = ['Kamran Butt', 'Saleem Qadri', 'Gul Khan', 'Haris Mir', 'Fozia Bibi', 'Arif Lodhi', 'Tariq Jameel', 'Nasreen Akhtar']
const CUISINE_OF = ['Desi', 'Biryani', 'BBQ', 'Fast Food', 'Chai & Café', 'Pizza', 'Desi', 'Desserts']

export const adminRestaurantsStore = createStore<AdminRestaurant[]>('qz.admin.restaurants', [
  ...RESTAURANTS.map((r, i) => ({
    id: r.id,
    name: r.name,
    owner: OWNERS[i % OWNERS.length]!,
    phone: `0321${String(4400000 + i * 31337).slice(0, 7)}`,
    email: `${r.slug.split('-')[0]}@partners.pk`,
    area: r.area,
    cuisine: CUISINE_OF[i % CUISINE_OF.length]!,
    type: (r.business_type === 'home_chef' ? 'home_chef' : 'restaurant') as AdminRestaurant['type'],
    status: (i === 6 ? 'suspended' : 'active') as PartnerStatus,
    rating: r.rating,
    orders_30d: [612, 488, 301, 455, 190, 260, 140, 96][i] ?? 120,
    revenue_30d: [598400, 402100, 377900, 341200, 98700, 233800, 81200, 87400][i] ?? 90000,
    commission: 15,
    joined_at: daysAgo(400 - i * 37),
    cover_url: r.cover_url,
    docs: { cnic: true, food_license: true, bank: true, menu: true },
    note: i === 6 ? 'Suspended after 3 hygiene complaints. Inspection due 2 Dec.' : undefined,
  })),
  {
    id: 101, name: 'Sajjad Karahi Point', owner: 'Sajjad Hussain', phone: '03214567890', email: 'sajjad@karahi.pk', area: 'Garden Town', cuisine: 'Desi', type: 'restaurant', status: 'pending',
    rating: 0, orders_30d: 0, revenue_30d: 0, commission: 15, joined_at: daysAgo(1, 10), cover_url: null, docs: { cnic: true, food_license: true, bank: true, menu: true },
  },
  {
    id: 102, name: 'Ammi ke Kabab', owner: 'Shazia Parveen', phone: '03331122334', email: 'shazia.kabab@gmail.com', area: 'Model Town', cuisine: 'BBQ', type: 'home_chef', status: 'pending',
    rating: 0, orders_30d: 0, revenue_30d: 0, commission: 12, joined_at: daysAgo(2, 15), cover_url: null, docs: { cnic: true, food_license: false, bank: true, menu: true },
  },
  {
    id: 103, name: 'Wok & Roll', owner: 'Daniyal Shah', phone: '03009988776', email: 'hello@wokroll.pk', area: 'DHA Phase 3', cuisine: 'Chinese', type: 'restaurant', status: 'pending',
    rating: 0, orders_30d: 0, revenue_30d: 0, commission: 15, joined_at: daysAgo(3, 11), cover_url: null, docs: { cnic: true, food_license: true, bank: false, menu: true },
  },
])

export const setRestaurantStatus = (id: number, status: PartnerStatus, note?: string) =>
  adminRestaurantsStore.set((l) => l.map((r) => (r.id === id ? { ...r, status, note: note ?? r.note } : r)))

/* ------------------------------------------------------------------ Riders */

export type RiderStatus = 'online' | 'on_delivery' | 'offline'

export interface AdminRider {
  id: number
  name: string
  phone: string
  vehicle: 'bike' | 'bicycle'
  plate: string
  status: RiderStatus
  verified: boolean
  area: string
  rating: number
  deliveries_30d: number
  cash_in_hand: number
  earnings_30d: number
  joined_at: string
  /** Position on the dispatch map, 0–100 on each axis. */
  x: number
  y: number
}

const RIDER_POS: [number, number][] = [[38, 34], [62, 58], [24, 62], [70, 28], [48, 74], [83, 48], [30, 20], [56, 42], [15, 40], [76, 78], [44, 54], [64, 86]]

export const ridersStore = createStore<AdminRider[]>('qz.admin.riders', [
  ...RIDER_NAMES.map((name, i) => ({
    id: 300 + i,
    name,
    phone: `0345${String(2200000 + i * 40503).slice(0, 7)}`,
    vehicle: (i === 7 ? 'bicycle' : 'bike') as AdminRider['vehicle'],
    plate: i === 7 ? '' : `LEB-${(17 + i * 3) % 100}-${1200 + i * 211}`,
    status: (['on_delivery', 'on_delivery', 'on_delivery', 'on_delivery', 'on_delivery', 'online', 'online', 'online', 'offline', 'online'][i] ?? 'offline') as RiderStatus,
    verified: true,
    area: AREAS[i % AREAS.length]!,
    rating: [4.9, 4.8, 4.6, 4.7, 4.9, 4.5, 4.8, 4.4, 4.6, 4.7][i] ?? 4.5,
    deliveries_30d: [212, 198, 164, 181, 240, 120, 175, 88, 140, 156][i] ?? 100,
    cash_in_hand: [3450, 6200, 1890, 4100, 950, 0, 2300, 700, 0, 5400][i] ?? 0,
    earnings_30d: [48600, 45100, 37200, 41300, 53900, 27800, 39900, 18400, 31800, 35200][i] ?? 20000,
    joined_at: daysAgo(300 - i * 23),
    x: RIDER_POS[i]![0],
    y: RIDER_POS[i]![1],
  })),
  { id: 320, name: 'Zeeshan Haider', phone: '03451239876', vehicle: 'bike', plate: 'LEC-22-4410', status: 'offline', verified: false, area: 'Johar Town', rating: 0, deliveries_30d: 0, cash_in_hand: 0, earnings_30d: 0, joined_at: daysAgo(1, 9), x: RIDER_POS[10]![0], y: RIDER_POS[10]![1] },
  { id: 321, name: 'Fahad Mushtaq', phone: '03019876543', vehicle: 'bike', plate: 'LED-19-7781', status: 'offline', verified: false, area: 'Iqbal Town', rating: 0, deliveries_30d: 0, cash_in_hand: 0, earnings_30d: 0, joined_at: daysAgo(2, 16), x: RIDER_POS[11]![0], y: RIDER_POS[11]![1] },
])

export const verifyRider = (id: number) => ridersStore.set((l) => l.map((r) => (r.id === id ? { ...r, verified: true } : r)))
export const collectCash = (id: number) => ridersStore.set((l) => l.map((r) => (r.id === id ? { ...r, cash_in_hand: 0 } : r)))

/** Restaurant pins on the dispatch map. */
export const RESTAURANT_PINS: Record<number, [number, number]> = { 1: [42, 40], 2: [66, 64], 3: [80, 36], 4: [36, 46], 5: [28, 70], 7: [54, 82], 8: [20, 30], 9: [72, 18] }

/* --------------------------------------------------------------- Customers */

export interface AdminCustomer {
  id: number
  name: string
  email: string
  phone: string
  area: string
  orders: number
  spent: number
  joined_at: string
  last_order_at: string | null
  status: 'active' | 'blocked'
  cancellations: number
}

export const customersStore = createStore<AdminCustomer[]>(
  'qz.admin.customers',
  CUSTOMER_NAMES.map((name, i) => ({
    id: 500 + i,
    name,
    email: `${name.split(' ')[0]!.toLowerCase()}.${name.split(' ')[1]!.toLowerCase()}@gmail.com`,
    phone: `0300${String(1234567 + i * 7919).slice(0, 7)}`,
    area: AREAS[(i * 3) % AREAS.length]!,
    orders: [42, 7, 19, 3, 88, 12, 1, 26, 0, 15, 33, 5, 61, 9, 2, 18][i] ?? 4,
    spent: [61200, 8400, 27100, 3900, 132800, 15600, 1450, 39800, 0, 21900, 47300, 6200, 90400, 11800, 2600, 24700][i] ?? 5000,
    joined_at: daysAgo(500 - i * 29),
    last_order_at: i === 8 ? null : daysAgo((i * 5) % 30, 20),
    status: (i === 6 ? 'blocked' : 'active') as AdminCustomer['status'],
    cancellations: i === 6 ? 5 : i % 7 === 0 ? 1 : 0,
  })),
)

export const setCustomerStatus = (id: number, status: AdminCustomer['status']) => customersStore.set((l) => l.map((c) => (c.id === id ? { ...c, status } : c)))

/* ---------------------------------------------------------------- Payments */

export interface Settlement {
  id: number
  party: 'restaurant' | 'rider'
  name: string
  amount: number
  orders: number
  period: string
  iban_last4: string
  bank: string
  status: 'pending' | 'paid' | 'on_hold'
  requested_at: string
}

export const settlementsStore = createStore<Settlement[]>('qz.admin.settlements', [
  { id: 1, party: 'restaurant', name: 'Lahori Nihari House', amount: 42649, orders: 63, period: '18–24 Nov', iban_last4: '4521', bank: 'Meezan Bank', status: 'pending', requested_at: ago(90) },
  { id: 2, party: 'restaurant', name: 'Karachi Biryani Centre', amount: 35820, orders: 51, period: '18–24 Nov', iban_last4: '0917', bank: 'HBL', status: 'pending', requested_at: ago(240) },
  { id: 3, party: 'rider', name: 'Bilal Ahmed', amount: 11850, orders: 49, period: '18–24 Nov', iban_last4: '3302', bank: 'JazzCash', status: 'pending', requested_at: ago(300) },
  { id: 4, party: 'restaurant', name: 'Peshawari Tikka', amount: 28410, orders: 37, period: '18–24 Nov', iban_last4: '7745', bank: 'UBL', status: 'on_hold', requested_at: ago(1500) },
  { id: 5, party: 'rider', name: 'Asad Mehmood', amount: 12940, orders: 58, period: '18–24 Nov', iban_last4: '1188', bank: 'Easypaisa', status: 'pending', requested_at: ago(360) },
  { id: 6, party: 'restaurant', name: 'Zaika Burgers', amount: 30160, orders: 44, period: '11–17 Nov', iban_last4: '6610', bank: 'Bank Alfalah', status: 'paid', requested_at: daysAgo(7, 11) },
  { id: 7, party: 'rider', name: 'Usman Ghani', amount: 10420, orders: 45, period: '11–17 Nov', iban_last4: '9021', bank: 'JazzCash', status: 'paid', requested_at: daysAgo(7, 13) },
  { id: 8, party: 'restaurant', name: 'Chai Shai Café', amount: 8890, orders: 22, period: '11–17 Nov', iban_last4: '2290', bank: 'Meezan Bank', status: 'paid', requested_at: daysAgo(8, 10) },
])

export const setSettlement = (id: number, status: Settlement['status']) => settlementsStore.set((l) => l.map((s) => (s.id === id ? { ...s, status } : s)))

export interface Refund {
  id: number
  order_number: string
  customer: string
  amount: number
  reason: string
  status: 'requested' | 'approved' | 'declined'
  created_at: string
}

export const refundsStore = createStore<Refund[]>('qz.admin.refunds', [
  { id: 1, order_number: 'QZ-2611-5021', customer: 'Nida Javed', amount: 650, reason: 'Item missing: Beef Paye', status: 'requested', created_at: ago(45) },
  { id: 2, order_number: 'QZ-2611-5022', customer: 'Talha Zafar', amount: 1890, reason: 'Order arrived 70 minutes late and cold', status: 'requested', created_at: ago(130) },
  { id: 3, order_number: 'QZ-2611-4871', customer: 'Ali Raza', amount: 650, reason: 'Wrong item delivered', status: 'approved', created_at: daysAgo(4, 15) },
])

export const setRefund = (id: number, status: Refund['status']) => refundsStore.set((l) => l.map((r) => (r.id === id ? { ...r, status } : r)))

/* ----------------------------------------------------------------- Coupons */

export interface AdminCoupon {
  id: number
  code: string
  description: string
  type: 'percent' | 'fixed'
  value: number
  min_order: number
  max_discount: number
  used: number
  limit: number | null
  per_user: number
  starts_at: string
  ends_at: string
  active: boolean
  first_order_only: boolean
}

export const couponsStore = createStore<AdminCoupon[]>('qz.admin.coupons', [
  { id: 1, code: 'WELCOME100', description: 'Rs 100 off the first order', type: 'fixed', value: 100, min_order: 500, max_discount: 100, used: 1842, limit: null, per_user: 1, starts_at: '2026-09-01', ends_at: '2026-12-31', active: true, first_order_only: true },
  { id: 2, code: 'ZAIKA20', description: '20% off weekend orders', type: 'percent', value: 20, min_order: 800, max_discount: 300, used: 967, limit: 2000, per_user: 3, starts_at: '2026-11-01', ends_at: '2026-11-30', active: true, first_order_only: false },
  { id: 3, code: 'BIRYANI50', description: 'Rs 50 off at Karachi Biryani Centre', type: 'fixed', value: 50, min_order: 400, max_discount: 50, used: 312, limit: 500, per_user: 2, starts_at: '2026-11-10', ends_at: '2026-12-10', active: true, first_order_only: false },
  { id: 4, code: 'ELEVEN11', description: '11.11 sale: 30% off', type: 'percent', value: 30, min_order: 1000, max_discount: 500, used: 1100, limit: 1100, per_user: 1, starts_at: '2026-11-11', ends_at: '2026-11-11', active: false, first_order_only: false },
])

export type CouponDraft = Omit<AdminCoupon, 'id' | 'used'> & { id?: number }

export function saveCoupon(d: CouponDraft) {
  couponsStore.set((l) => (d.id ? l.map((c) => (c.id === d.id ? { ...c, ...d, id: c.id } : c)) : [{ ...d, id: Date.now(), used: 0 }, ...l]))
}
export const toggleCoupon = (id: number) => couponsStore.set((l) => l.map((c) => (c.id === id ? { ...c, active: !c.active } : c)))

/* ----------------------------------------------------------------- Support */

export type TicketStatus = 'open' | 'pending' | 'resolved'
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent'

export interface TicketMessage {
  from: 'user' | 'agent'
  name: string
  text: string
  at: string
}

export interface Ticket {
  id: number
  subject: string
  requester: string
  role: 'customer' | 'restaurant' | 'rider'
  order_number?: string
  priority: TicketPriority
  status: TicketStatus
  created_at: string
  messages: TicketMessage[]
}

export const ticketsStore = createStore<Ticket[]>('qz.admin.tickets', [
  {
    id: 2041, subject: 'Rider has not moved for 20 minutes', requester: 'Saad Qureshi', role: 'customer', order_number: 'QZ-2611-5031', priority: 'urgent', status: 'open', created_at: ago(9),
    messages: [{ from: 'user', name: 'Saad Qureshi', text: 'My order shows on the way but the rider is stuck at the same spot for 20 minutes. Phone is busy.', at: ago(9) }],
  },
  {
    id: 2040, subject: 'Item missing: Beef Paye', requester: 'Nida Javed', role: 'customer', order_number: 'QZ-2611-5021', priority: 'high', status: 'open', created_at: ago(45),
    messages: [
      { from: 'user', name: 'Nida Javed', text: 'Beef Paye was not in the bag. I paid for it in cash.', at: ago(45) },
      { from: 'agent', name: 'Ayesha (Support)', text: 'Sorry about this, Nida. I have asked the restaurant to confirm. A refund request is open.', at: ago(38) },
      { from: 'user', name: 'Nida Javed', text: 'Ok, please do it quickly.', at: ago(30) },
    ],
  },
  {
    id: 2039, subject: 'Payout on hold since last week', requester: 'Peshawari Tikka', role: 'restaurant', priority: 'normal', status: 'pending', created_at: ago(300),
    messages: [
      { from: 'user', name: 'Gul Khan', text: 'Our settlement for 18–24 Nov shows on hold. Why?', at: ago(300) },
      { from: 'agent', name: 'Ayesha (Support)', text: 'The IBAN on file did not match the account title. Please upload a bank letter in Settings.', at: ago(280) },
    ],
  },
  {
    id: 2038, subject: 'App logs me out during delivery', requester: 'Waqas Ali', role: 'rider', priority: 'normal', status: 'open', created_at: ago(420),
    messages: [{ from: 'user', name: 'Waqas Ali', text: 'App logs out twice a day when network drops. I lose the order screen.', at: ago(420) }],
  },
  {
    id: 2037, subject: 'Change restaurant phone number', requester: 'Zaika Burgers', role: 'restaurant', priority: 'low', status: 'resolved', created_at: daysAgo(2, 14),
    messages: [
      { from: 'user', name: 'Haris Mir', text: 'Please update our phone to 0321 7654321.', at: daysAgo(2, 14) },
      { from: 'agent', name: 'Ayesha (Support)', text: 'Done. Customers will now see the new number.', at: daysAgo(2, 15) },
    ],
  },
])

export function replyTicket(id: number, text: string, status: TicketStatus) {
  ticketsStore.set((l) => l.map((t) => (t.id === id ? { ...t, status, messages: [...t.messages, { from: 'agent', name: 'Ayesha (Support)', text, at: new Date().toISOString() }] } : t)))
}
export const setTicketStatus = (id: number, status: TicketStatus) => ticketsStore.set((l) => l.map((t) => (t.id === id ? { ...t, status } : t)))

/* ----------------------------------------------------------------- Reports */

const REV = [182, 176, 194, 201, 188, 240, 262, 199, 191, 205, 214, 209, 268, 281, 214, 208, 221, 230, 219, 287, 301, 226, 231, 242, 238, 229, 296, 318, 244, 251]
export const REVENUE_30D = REV.map((k, i) => ({ date: daysAgo(30 - i), gmv: k * 1000, orders: Math.round((k * 1000) / 1540) }))

export const HOURLY_ORDERS = [4, 2, 1, 0, 0, 1, 3, 9, 14, 12, 15, 24, 48, 61, 42, 26, 21, 29, 46, 72, 88, 79, 51, 22]

export const ORDERS_BY_AREA = [
  { area: 'Gulberg', orders: 1840 },
  { area: 'Johar Town', orders: 1512 },
  { area: 'DHA Phase 3', orders: 1203 },
  { area: 'Model Town', orders: 874 },
  { area: 'Bahria Town', orders: 702 },
  { area: 'Iqbal Town', orders: 655 },
  { area: 'Cantt', orders: 418 },
]

/** Today vs same weekday last week. */
export const TODAY = { gmv: 251_300, gmv_delta: 9, orders: 163, orders_delta: 6, avg_delivery: 31, avg_delivery_delta: -4, new_customers: 38, new_customers_delta: 15, total_customers: 2496 }

/* ---------------------------------------------------------------- Settings */

export interface PlatformSettings {
  commission: number
  home_chef_commission: number
  base_fee: number
  per_km: number
  min_fee: number
  max_fee: number
  max_radius_km: number
  rider_base: number
  rider_per_km: number
  cod_limit: number
  auto_cancel_minutes: number
  areas: Record<string, boolean>
  maintenance: boolean
  new_signups: boolean
  support_phone: string
  support_email: string
}

export const platformStore = createStore<PlatformSettings>('qz.admin.platform', {
  commission: 15,
  home_chef_commission: 12,
  base_fee: 100,
  per_km: 25,
  min_fee: 80,
  max_fee: 400,
  max_radius_km: 8,
  rider_base: 120,
  rider_per_km: 20,
  cod_limit: 8000,
  auto_cancel_minutes: 5,
  areas: Object.fromEntries(AREAS.map((a) => [a, a !== 'Garden Town'])),
  maintenance: false,
  new_signups: true,
  support_phone: '042 111 924 524',
  support_email: 'help@quickzaika.pk',
})

export interface StaffMember {
  id: number
  name: string
  email: string
  role: 'super_admin' | 'admin' | 'support'
  last_active: string
}

export const STAFF: StaffMember[] = [
  { id: 1, name: 'Zain Malik', email: 'owner@quickzaika.pk', role: 'super_admin', last_active: ago(3) },
  { id: 2, name: 'Ayesha Admin', email: 'admin@quickzaika.pk', role: 'admin', last_active: ago(0) },
  { id: 3, name: 'Hassan Ops', email: 'ops@quickzaika.pk', role: 'admin', last_active: ago(55) },
  { id: 4, name: 'Mahnoor Support', email: 'support@quickzaika.pk', role: 'support', last_active: ago(180) },
]

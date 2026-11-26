/**
 * Domain types shaped like the API resources (SDD / Master Guide section 7–8),
 * so the mock layer in src/mocks can be swapped for real API calls without touching screens.
 * Money is a number of PKR rupees here; the API sends DECIMAL strings, converted in the API adapter.
 */

export interface Named {
  name: string
  name_urdu: string | null
}

export interface Cuisine extends Named {
  id: number
  slug: string
}

export type PriceLevel = '$' | '$$' | '$$$'
export type BusinessType = 'restaurant' | 'home_chef' | 'cafe' | 'bakery' | 'grocery' | 'pharmacy'

/** Grocery & shops vertical (Master Guide: "Groceries and shops" via restaurants.business_type). */
export const SHOP_TYPES: BusinessType[] = ['grocery', 'pharmacy', 'bakery']
export const isShop = (r: { business_type: BusinessType }) => SHOP_TYPES.includes(r.business_type)

export interface RestaurantSummary extends Named {
  id: number
  slug: string
  business_type: BusinessType
  description: string
  cover_url: string | null
  logo_url: string | null
  area: string
  city: string
  rating: number
  rating_count: number
  delivery_time_minutes: number
  min_order_amount: number
  price_level: PriceLevel
  delivery_fee: number
  distance_km: number
  opens_at: string
  closes_at: string
  is_open: boolean
  is_promoted: boolean
  has_free_delivery: boolean
  accepts_pickup: boolean
  /** Biggest item discount on the menu right now (0 when none). */
  deal_percent: number
  cuisines: Cuisine[]
  /** Shops only: which aisles they stock (SHOP_CATEGORIES slugs). */
  shop_categories?: string[]
  /** Set by the listing when a paid "featured listing" or "search top" campaign is running. */
  ad_id?: number | null
}

export interface ItemOption extends Named {
  id: number
  price_delta: number
}

export interface OptionGroup extends Named {
  id: number
  min_select: number
  max_select: number
  options: ItemOption[]
}

export interface MenuItem extends Named {
  id: number
  category_id: number
  description: string
  price: number
  discount_percent: number
  image_url: string | null
  is_available: boolean
  is_daily_deal: boolean
  is_popular?: boolean
  /** Pack size for shop products, e.g. "1 kg", "12 pcs", "1 L". */
  unit?: string | null
  option_groups: OptionGroup[]
}

export interface MenuCategory extends Named {
  id: number
  items: MenuItem[]
}

export interface Review {
  id: number
  customer_name: string
  rating: number
  comment: string
  created_at: string
  reply?: string | null
}

export interface RestaurantDetail extends RestaurantSummary {
  address: string
  phone: string
  categories: MenuCategory[]
  reviews: Review[]
}

export interface Address {
  id: number
  label: string
  recipient_name: string
  phone: string
  address_line: string
  area: string
  city: string
  landmark?: string | null
  is_default: boolean
}

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'delivered'
  | 'rejected'
  | 'cancelled'
  | 'delivery_failed'

export const ACTIVE_STATUSES: OrderStatus[] = ['pending', 'accepted', 'preparing', 'ready_for_pickup', 'picked_up']

export interface OrderLineOption extends Named {
  id: number
  price_delta: number
}

export interface OrderLine extends Named {
  item_id: number
  unit_price: number
  quantity: number
  options: OrderLineOption[]
  note?: string
  line_total: number
}

export interface OrderTotals {
  item_subtotal: number
  delivery_fee: number
  service_fee: number
  discount_total: number
  grand_total: number
}

export interface Order extends OrderTotals {
  id: number
  order_number: string
  status: OrderStatus
  is_pickup: boolean
  payment_method: 'cod'
  restaurant: Pick<RestaurantSummary, 'id' | 'slug' | 'name' | 'name_urdu' | 'area' | 'cover_url' | 'cuisines'> & { phone?: string }
  customer_name: string
  customer_phone: string
  address: Pick<Address, 'label' | 'address_line' | 'area' | 'city' | 'landmark'> | null
  lines: OrderLine[]
  special_instructions?: string
  coupon_code?: string | null
  estimated_minutes: number
  delivery_pin: string
  rider?: { name: string; phone: string; vehicle: string; rating: number } | null
  placed_at: string
  status_times: Partial<Record<OrderStatus, string>>
  reviewed?: boolean
  cancellation_reason?: string | null
}

export type RoleSlug = 'customer' | 'restaurant' | 'rider' | 'admin' | 'super_admin'

export interface SessionUser {
  id: number
  name: string
  email: string
  phone: string
  role: RoleSlug
  avatar_url: string | null
  restaurant_slug?: string
  /** null until the customer clicks the link in the verification email. */
  email_verified_at?: string | null
}

/**
 * Paid promotions ("Quick Zaika Ads"). Extends the Master Guide's home `banners` table with
 * self-serve campaigns that restaurant and shop owners pay for from a prepaid ads balance.
 * Planned backend shape: ad_campaigns + ad_wallet_transactions, admin review via /admin/ads.
 */
import { createStore } from '@/lib/store'
import { RESTAURANTS } from './data'
import { walletStore } from './partner'

export type AdPlacement = 'home_banner' | 'featured_listing' | 'search_top'
export type AdStatus = 'pending_review' | 'active' | 'paused' | 'ended' | 'rejected'

export const PLACEMENTS: AdPlacement[] = ['home_banner', 'featured_listing', 'search_top']

export interface AdCampaign {
  id: number
  restaurant_id: number
  placement: AdPlacement
  headline: string
  subline: string
  image: string | null
  /** search_top only: words that trigger the ad. */
  keywords: string[]
  budget: number
  spent: number
  daily_cap: number
  starts_at: string
  ends_at: string
  status: AdStatus
  impressions: number
  clicks: number
  orders: number
  created_at: string
  reject_reason?: string | null
}

/** Rates the admin controls. Banners are billed per day, listings per click. */
export interface AdPricing {
  home_banner: number
  featured_listing: number
  search_top: number
  min_budget: number
}

export const pricingStore = createStore<AdPricing>('qz.ads.pricing', { home_banner: 1500, featured_listing: 20, search_top: 15, min_budget: 2000 })

export const billedPerDay = (p: AdPlacement) => p === 'home_banner'

const iso = (d: number) => {
  const x = new Date()
  x.setDate(x.getDate() + d)
  return x.toISOString().slice(0, 10)
}

const seed = (c: Partial<AdCampaign> & Pick<AdCampaign, 'id' | 'restaurant_id' | 'placement' | 'headline' | 'budget' | 'status'>): AdCampaign => ({
  subline: '',
  image: RESTAURANTS.find((r) => r.id === c.restaurant_id)?.cover_url ?? null,
  keywords: [],
  spent: 0,
  daily_cap: 0,
  starts_at: iso(-5),
  ends_at: iso(10),
  impressions: 0,
  clicks: 0,
  orders: 0,
  created_at: new Date(Date.now() - 6 * 864e5).toISOString(),
  ...c,
})

const SEED: AdCampaign[] = [
  seed({ id: 1, restaurant_id: 20, placement: 'home_banner', headline: 'Groceries in 20 minutes', subline: 'Free delivery on your first QZ Mart order', image: '/images/food/grocery-hero.webp', budget: 21000, spent: 9000, status: 'active', impressions: 48210, clicks: 2310, orders: 412 }),
  seed({ id: 2, restaurant_id: 1, placement: 'home_banner', headline: 'Nashta special: Nihari + 2 naan', subline: 'Every morning till 11 AM', image: '/images/food/beef-nihari.webp', budget: 15000, spent: 7500, status: 'active', impressions: 31840, clicks: 1420, orders: 236 }),
  seed({ id: 3, restaurant_id: 4, placement: 'featured_listing', headline: 'Zaika Burgers', budget: 8000, spent: 3240, daily_cap: 800, status: 'active', impressions: 12400, clicks: 162, orders: 41 }),
  seed({ id: 4, restaurant_id: 22, placement: 'featured_listing', headline: 'Sehat Pharmacy', budget: 5000, spent: 1180, daily_cap: 500, status: 'active', impressions: 6800, clicks: 59, orders: 22 }),
  seed({ id: 5, restaurant_id: 2, placement: 'search_top', headline: 'Karachi Biryani Centre', keywords: ['biryani', 'rice', 'chawal'], budget: 6000, spent: 2115, daily_cap: 600, status: 'active', impressions: 5400, clicks: 141, orders: 37 }),
  seed({ id: 6, restaurant_id: 21, placement: 'home_banner', headline: 'Mandi-fresh sabzi, 10% off', subline: 'On orders above Rs 1,500', image: '/images/food/cover-grocer.webp', budget: 10500, status: 'pending_review', starts_at: iso(1), ends_at: iso(8), created_at: new Date(Date.now() - 3 * 36e5).toISOString() }),
  seed({ id: 7, restaurant_id: 7, placement: 'featured_listing', headline: 'Slice Republic', budget: 4000, daily_cap: 400, status: 'pending_review', starts_at: iso(0), ends_at: iso(14), created_at: new Date(Date.now() - 50 * 6e4).toISOString() }),
  seed({ id: 8, restaurant_id: 1, placement: 'search_top', headline: 'Lahori Nihari House', keywords: ['nihari', 'paye', 'nashta'], budget: 3000, spent: 3000, status: 'ended', starts_at: iso(-30), ends_at: iso(-16), impressions: 8900, clicks: 200, orders: 51 }),
]

export const adsStore = createStore<AdCampaign[]>('qz.ads.campaigns', SEED)

/** Live = approved, inside its dates and with budget left. */
export function isLive(c: AdCampaign, today = iso(0)) {
  return c.status === 'active' && c.starts_at <= today && c.ends_at >= today && c.spent < c.budget
}

export const liveAds = (placement: AdPlacement) => adsStore.get().filter((c) => c.placement === placement && isLive(c))

const patch = (id: number, p: Partial<AdCampaign> | ((c: AdCampaign) => Partial<AdCampaign>)) =>
  adsStore.set((l) => l.map((c) => (c.id === id ? { ...c, ...(typeof p === 'function' ? p(c) : p) } : c)))

/** Customer tapped an ad: count it and bill the click for per-click placements. */
export function trackAdClick(id: number) {
  const price = pricingStore.get()
  patch(id, (c) => ({ clicks: c.clicks + 1, spent: billedPerDay(c.placement) ? c.spent : Math.min(c.budget, c.spent + price[c.placement]) }))
}

/* ---------------------------------------------------------- partner side */

export type AdTxType = 'topup' | 'hold' | 'refund'
export type TopupMethod = 'jazzcash' | 'easypaisa' | 'card' | 'earnings'

export interface AdTx {
  id: number
  type: AdTxType
  amount: number
  ref: string
  created_at: string
}

export const adWalletStore = createStore<AdTx[]>('qz.ads.wallet', [
  { id: 1, type: 'topup', amount: 25000, ref: 'JazzCash · 0300*****21', created_at: new Date(Date.now() - 32 * 864e5).toISOString() },
  { id: 2, type: 'hold', amount: -3000, ref: 'Campaign #8 · Search top', created_at: new Date(Date.now() - 30 * 864e5).toISOString() },
  { id: 3, type: 'hold', amount: -15000, ref: 'Campaign #2 · Home banner', created_at: new Date(Date.now() - 6 * 864e5).toISOString() },
])

export const adBalance = (l: AdTx[]) => l.reduce((s, t) => s + t.amount, 0)

const METHOD_REF: Record<TopupMethod, string> = {
  jazzcash: 'JazzCash · 0300*****21',
  easypaisa: 'Easypaisa · 0345*****08',
  card: 'Card · Visa ****4242',
  earnings: 'From restaurant earnings',
}

export function topUpAds(amount: number, method: TopupMethod) {
  const now = new Date().toISOString()
  adWalletStore.set((l) => [{ id: Date.now(), type: 'topup', amount, ref: METHOD_REF[method], created_at: now }, ...l])
  if (method === 'earnings') {
    walletStore.set((l) => [{ id: Date.now(), type: 'adjustment', amount: -amount, ref: 'Moved to ads balance', created_at: now, status: 'completed' }, ...l])
  }
}

export type CampaignDraft = Pick<AdCampaign, 'placement' | 'headline' | 'subline' | 'image' | 'keywords' | 'budget' | 'daily_cap' | 'starts_at' | 'ends_at'>

/** Submit for review. The budget is held from the ads balance and returned if rejected. */
export function createCampaign(restaurantId: number, d: CampaignDraft) {
  const id = Math.max(0, ...adsStore.get().map((c) => c.id)) + 1
  adsStore.set((l) => [
    { ...d, id, restaurant_id: restaurantId, spent: 0, status: 'pending_review', impressions: 0, clicks: 0, orders: 0, created_at: new Date().toISOString() },
    ...l,
  ])
  adWalletStore.set((l) => [{ id: Date.now(), type: 'hold', amount: -d.budget, ref: `Campaign #${id}`, created_at: new Date().toISOString() }, ...l])
  return id
}

export const pauseCampaign = (id: number) => patch(id, { status: 'paused' })
export const resumeCampaign = (id: number) => patch(id, { status: 'active' })

/** Stop early: unspent budget goes back to the owner's ads balance. */
export function endCampaign(id: number) {
  const c = adsStore.get().find((x) => x.id === id)
  if (!c) return
  patch(id, { status: 'ended', ends_at: iso(0) })
  refund(c, c.budget - c.spent)
}

function refund(c: AdCampaign, amount: number) {
  if (amount <= 0 || c.restaurant_id !== RESTAURANTS[0]!.id) return
  adWalletStore.set((l) => [{ id: Date.now(), type: 'refund', amount, ref: `Campaign #${c.id} · unspent budget`, created_at: new Date().toISOString() }, ...l])
}

/* ------------------------------------------------------------ admin side */

export const approveCampaign = (id: number) => patch(id, { status: 'active', reject_reason: null })

export function rejectCampaign(id: number, reason: string) {
  const c = adsStore.get().find((x) => x.id === id)
  if (!c) return
  patch(id, { status: 'rejected', reject_reason: reason })
  refund(c, c.budget)
}

export const daysBetween = (a: string, b: string) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1)
export const todayIso = () => iso(0)
export const addDaysIso = (d: number) => iso(d)

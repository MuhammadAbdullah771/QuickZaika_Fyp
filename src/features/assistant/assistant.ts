import type { TFunction } from 'i18next'
import type { RestaurantDetail } from '@/types/domain'
import { RESTAURANTS } from '@/mocks/data'
import { fetchOrders } from '@/mocks/api'
import { sessionStore } from '@/features/auth/session'

/**
 * Zaika Assistant: a rule-based helper for the UI phase. Matches English and Roman Urdu keywords
 * to an intent and answers from mock data. The backend phase can swap `reply()` for an API call
 * without touching the chat UI.
 */
export interface BotLink {
  to: string
  label: string
}
export interface BotReply {
  text: string
  places?: RestaurantDetail[]
  links?: BotLink[]
}

const has = (q: string, words: string[]) => words.some((w) => new RegExp(`(^|[^a-z])${w}`, 'i').test(q))

const INTENTS = {
  greet: ['hi', 'hello', 'hey', 'salam', 'aoa', 'assalam', 'السلام', 'ہیلو'],
  track: ['track', 'order', 'status', 'kahan', 'kidhar', 'where', 'rider', 'late', 'der', 'آرڈر'],
  deals: ['deal', 'discount', 'offer', 'sasta', 'sale', 'promo', 'coupon', 'off', 'ڈیل', 'رعایت'],
  pay: ['pay', 'cash', 'cod', 'jazzcash', 'easypaisa', 'card', 'payment', 'paise', 'ادائیگی'],
  fee: ['fee', 'charges', 'delivery charge', 'kitna', 'time', 'minute', 'jaldi', 'fast', 'فیس'],
  grocery: ['grocer', 'shop', 'sabzi', 'doodh', 'milk', 'fruit', 'pharmacy', 'medicine', 'dawai', 'bakery', 'سبزی', 'گروسری'],
  partner: ['partner', 'register', 'restaurant owner', 'apna restaurant', 'ads', 'advert', 'sell', 'business'],
  rider: ['rider', 'job', 'naukri', 'bike', 'deliver karna', 'رائیڈر'],
  help: ['refund', 'complain', 'complaint', 'cancel', 'wrong', 'ghalat', 'missing', 'support', 'help', 'problem', 'issue', 'masla', 'شکایت', 'مسئلہ'],
  thanks: ['thanks', 'thank', 'shukriya', 'jazak', 'شکریہ'],
}

const topRated = () => [...RESTAURANTS].sort((a, b) => b.rating - a.rating)

/** Restaurants whose cuisine, name or menu mentions the query. */
const tokens = (s: string) => s.toLowerCase().split(/[^a-z؀-ۿ]+/).filter(Boolean)

// Filler words in English / Roman Urdu that must never count as a dish match.
const STOP = new Set(['the', 'and', 'for', 'with', 'mera', 'meri', 'mere', 'order', 'kahan', 'hai', 'hain', 'kya', 'kuch', 'khana', 'want', 'need', 'please', 'mujhe', 'chahiye', 'karna', 'best', 'good', 'near', 'today', 'food', 'show'])

function findFood(q: string): RestaurantDetail[] {
  const words = tokens(q).filter((w) => w.length > 2 && !STOP.has(w))
  if (!words.length) return []
  return RESTAURANTS.map((r) => {
    const hay = tokens(
      [r.name, r.name_urdu, ...r.cuisines.flatMap((c) => [c.name, c.slug, c.name_urdu]), ...r.categories.flatMap((c) => c.items.map((i) => `${i.name} ${i.name_urdu ?? ''}`))].join(' '),
    )
    // Whole words, or a prefix of 4+ letters ("biry" → biryani), never a fragment inside a word.
    const hit = (w: string) => hay.some((h) => h === w || (w.length >= 4 && h.startsWith(w)) || (h.length >= 4 && w.startsWith(h)))
    return { r, score: words.filter(hit).length }
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.r.rating - a.r.rating)
    .map((x) => x.r)
    .slice(0, 3)
}

export async function reply(input: string, t: TFunction): Promise<BotReply> {
  const q = input.trim().toLowerCase()

  if (has(q, INTENTS.thanks)) return { text: t('bot.a.thanks') }
  if (has(q, INTENTS.help)) return { text: t('bot.a.help'), links: [{ to: '/orders', label: t('bot.l.orders') }] }

  // A dish or cuisine wins over generic words ("order biryani" is a search, not tracking).
  const food = findFood(q)
  if (food.length) {
    const deals = food.filter((r) => r.deal_percent > 0)
    return has(q, INTENTS.deals) && deals.length ? { text: t('bot.a.deals'), places: deals } : { text: t('bot.a.found'), places: food }
  }

  if (has(q, INTENTS.track)) {
    if (!sessionStore.get()) return { text: t('bot.a.trackSignIn'), links: [{ to: '/login', label: t('nav.signIn') }] }
    const orders = await fetchOrders()
    const live = orders.find((o) => !['delivered', 'cancelled', 'rejected', 'delivery_failed'].includes(o.status))
    const o = live ?? orders[0]
    if (!o) return { text: t('bot.a.noOrders'), links: [{ to: '/restaurants', label: t('bot.l.browse') }] }
    return {
      text: t(live ? 'bot.a.trackLive' : 'bot.a.trackLast', { number: o.order_number, place: o.restaurant.name, status: t(`status.${o.status}`) }),
      links: [{ to: `/orders/${o.order_number}`, label: t('bot.l.track') }],
    }
  }
  if (has(q, INTENTS.deals)) {
    const deals = [...RESTAURANTS].filter((r) => r.deal_percent > 0).sort((a, b) => b.deal_percent - a.deal_percent)
    return { text: t('bot.a.deals'), places: deals.slice(0, 3) }
  }
  if (has(q, INTENTS.pay)) return { text: t('bot.a.pay') }
  if (has(q, INTENTS.grocery)) return { text: t('bot.a.grocery'), links: [{ to: '/shops', label: t('nav.shops') }] }
  if (has(q, INTENTS.partner)) return { text: t('bot.a.partner'), links: [{ to: '/partner', label: t('nav.partner') }] }
  if (has(q, INTENTS.rider)) return { text: t('bot.a.rider'), links: [{ to: '/rider', label: t('nav.rider') }] }

  if (has(q, INTENTS.fee)) {
    const fastest = [...RESTAURANTS].sort((a, b) => a.delivery_time_minutes - b.delivery_time_minutes)
    return { text: t('bot.a.fee'), places: fastest.slice(0, 2) }
  }
  if (has(q, INTENTS.greet)) return { text: t('bot.a.greet') }
  if (/hungry|bhook|kya khaun|suggest|recommend/.test(q)) return { text: t('bot.a.suggest'), places: topRated().slice(0, 3) }
  return { text: t('bot.a.fallback') }
}

import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { ArrowRight, Banknote, Bike, ChefHat, ChevronLeft, ChevronRight, MapPin, Megaphone, RotateCcw, Search, ShoppingBag, ShoppingBasket, Star, Store, Timer } from 'lucide-react'
import { useSession } from '@/features/auth/session'
import { Button, buttonClass } from '@/components/ui/Button'
import { FoodImage } from '@/components/ui/FoodImage'
import { Logo } from '@/components/ui/Logo'
import { Skeleton } from '@/components/ui/primitives'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatPKR, useLocalName } from '@/lib/format'
import { addressesStore, fetchCuisines, fetchOrders, fetchRestaurants, fetchSponsored } from '@/mocks/api'
import { BANNERS, CUISINE_IMAGES, RESTAURANTS, SHOP_CATEGORIES } from '@/mocks/data'
import { adsStore, isLive, trackAdClick } from '@/mocks/ads'
import { ACTIVE_STATUSES } from '@/types/domain'
import { Reveal } from '@/components/ui/Reveal'
import { AdTag, RestaurantCard, RestaurantCardSkeleton } from './RestaurantCard'

const ROW_ITEM = 'w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[calc(25%-12px)]'

// Section title with a short brand-to-saffron accent bar on the start side.
const HEADING =
  "relative ps-3.5 text-h2 font-bold tracking-[-0.01em] before:absolute before:inset-y-1.5 before:start-0 before:w-1.5 before:rounded-pill before:bg-gradient-to-b before:from-brand-600 before:to-saffron-500 before:content-['']"

/** Feeds the pointer position to `.qz-spotlight` so its glow follows the cursor. */
const spotlight = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}
const RESTAURANT_BY_ID = new Map(RESTAURANTS.map((r) => [r.id, r]))

const SERVICES = [
  { to: '/restaurants', title: 'home.svcFood', lead: 'home.svcFoodLead', image: '/images/food/family-biryani.webp' },
  { to: '/shops', title: 'home.svcShops', lead: 'home.svcShopsLead', image: '/images/food/g-fruits.webp', isNew: true },
  { to: '/restaurants?pickup=1', title: 'home.svcPickup', lead: 'home.svcPickupLead', image: '/images/food/burger-deal.webp' },
  { to: '/restaurants?chef=1', title: 'home.svcChefs', lead: 'home.svcChefsLead', image: '/images/food/kheer.webp' },
]

export default function HomePage() {
  const { t } = useTranslation()
  const name = useLocalName()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const address = addressesStore.useStore((l) => l.find((a) => a.is_default) ?? l[0])
  const user = useSession()

  const cuisines = useQuery({ queryKey: ['cuisines'], queryFn: fetchCuisines })
  const restaurants = useQuery({ queryKey: ['restaurants', {}], queryFn: () => fetchRestaurants() })
  const orders = useQuery({ queryKey: ['orders'], queryFn: fetchOrders, refetchInterval: 10_000 })
  const active = orders.data?.find((o) => ACTIVE_STATUSES.includes(o.status))
  const sponsored = useQuery({ queryKey: ['restaurants', 'sponsored'], queryFn: fetchSponsored })
  // Full list from the store; filter outside the selector so the snapshot stays stable.
  const campaigns = adsStore.useStore()
  const bannerAds = campaigns.filter((c) => c.placement === 'home_banner' && isLive(c))

  // "Har zaika, minutes mein" → second half highlighted. Urdu uses the Arabic comma.
  const [head, sep = '', ...tail] = t('home.title').split(/([,،])/)
  const titleHead = head + sep
  const titleTail = tail.join('').trim()

  const all = restaurants.data ?? []
  const popular = [...all].sort((a, b) => Number(b.is_open) - Number(a.is_open) || b.rating - a.rating).slice(0, 8)
  const fastest = all.filter((r) => r.is_open && r.delivery_time_minutes <= 30).sort((a, b) => a.delivery_time_minutes - b.delivery_time_minutes)
  const chefs = all.filter((r) => r.business_type === 'home_chef')
  // Latest delivered order per restaurant, newest first.
  const reorders = (orders.data ?? [])
    .filter((o) => o.status === 'delivered')
    .filter((o, i, list) => list.findIndex((x) => x.restaurant.id === o.restaurant.id) === i)
    .slice(0, 3)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    navigate(q.trim() ? `/restaurants?q=${encodeURIComponent(q.trim())}` : '/restaurants')
  }

  return (
    <>
      {/* Hero */}
      <section className="qz-hero-mesh relative overflow-hidden text-white">
        <div className="qz-dots pointer-events-none absolute inset-0" aria-hidden />
        <div className="pointer-events-none absolute -end-32 -top-40 size-[520px] animate-blob bg-white/[0.08] blur-[2px]" aria-hidden />
        <div className="pointer-events-none absolute -bottom-48 start-1/3 size-[420px] animate-blob rounded-full bg-navy-900/25 [animation-delay:-6s]" aria-hidden />
        <div className="pointer-events-none absolute top-1/3 -start-24 size-64 animate-drift rounded-full bg-saffron-500/15 blur-3xl" aria-hidden />
        <div className="container-page relative grid items-center gap-8 pt-8 pb-7 sm:pt-10 sm:pb-20 md:pt-12 lg:grid-cols-[1.1fr_1fr] lg:pt-14 lg:pb-24">
          <div className="max-w-xl">
            <p className="mb-4 inline-flex animate-rise items-center gap-2 rounded-pill border border-white/20 bg-white/10 py-1 ps-1 pe-3 text-label font-semibold backdrop-blur-sm">
              <span className="relative grid size-5 place-items-center rounded-full bg-saffron-500 text-navy-900">
                <span className="absolute inset-0 animate-ping rounded-full bg-saffron-500/60" aria-hidden />
                <Bike className="relative size-3" aria-hidden />
              </span>
              {t('home.heroKicker')}
            </p>
            <h1 className="animate-rise font-display text-[34px] leading-[42px] font-extrabold tracking-[-0.02em] drop-shadow-[0_2px_12px_rgb(11_27_77/0.25)] sm:text-[52px] sm:leading-[60px]" style={{ '--d': '60ms' } as React.CSSProperties}>
              {titleHead} <span className="text-gradient-saffron whitespace-nowrap">{titleTail}</span>
            </h1>
            <p className="mt-3 max-w-lg animate-rise text-body-lg text-white/85" style={{ '--d': '120ms' } as React.CSSProperties}>{t('home.lead')}</p>

            <form
              style={{ '--d': '200ms' } as React.CSSProperties}
              className="mt-7 animate-rise rounded-xl bg-surface-0 p-3 text-ink shadow-[0_24px_60px_-20px_rgb(11_27_77/0.55)] ring-1 ring-white/40 transition-shadow duration-300 focus-within:shadow-[0_24px_60px_-16px_rgb(11_27_77/0.6),0_0_0_6px_rgb(255_255_255/0.18)]"
              role="search"
              onSubmit={submit}
            >
              {address && (
                <Link to="/account?tab=addresses" className="mb-2 flex items-center gap-2 rounded-md px-2 py-1.5 text-body-sm transition-colors hover:bg-surface-100">
                  <MapPin className="size-4 shrink-0 text-brand-600" aria-hidden />
                  <span className="text-ink-muted">{t('home.deliverTo')}</span>
                  <span className="truncate font-semibold">
                    {address.label} · {address.area}
                  </span>
                  <ChevronRight className="ms-auto size-4 shrink-0 text-ink-muted rtl:rotate-180" aria-hidden />
                </Link>
              )}
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor="qz-search">
                  {t('home.searchPlaceholder')}
                </label>
                <div className="group/search relative flex-1">
                  <Search className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-muted transition-[color,transform] duration-300 group-focus-within/search:scale-110 group-focus-within/search:text-brand-600" aria-hidden />
                  <input
                    id="qz-search"
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={t('home.searchPlaceholder')}
                    className="h-12 w-full rounded-md border border-border bg-surface-50 ps-11 pe-3 text-body outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink-muted hover:border-border-strong focus:border-brand-600 focus:bg-surface-0 focus:shadow-[0_0_0_4px_color-mix(in_srgb,var(--qz-brand-600)_16%,transparent)]"
                  />
                </div>
                <Button variant="accent" size="lg" type="submit" className="h-12 rounded-md px-7" icon={<Search className="size-5" aria-hidden />}>
                  {t('home.find')}
                </Button>
              </div>
            </form>

            <ul style={{ '--d': '280ms' } as React.CSSProperties} className="mt-5 flex animate-rise flex-wrap gap-2 text-body-sm font-medium text-white/90">
              {(
                [
                  [Banknote, 'home.perkCod'],
                  [Timer, 'home.perkFast'],
                  [Store, 'home.perkLocal'],
                ] as const
              ).map(([I, key]) => (
                <li key={key} className="inline-flex items-center gap-1.5 rounded-pill border border-white/15 bg-white/10 px-3 py-1 backdrop-blur-sm transition-colors hover:bg-white/15">
                  <I className="size-4 text-saffron-500" aria-hidden />
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>

          <HeroVisual />
        </div>
        <DishMarquee />
      </section>

      {/* Services: overlaps the hero like a launcher */}
      <nav aria-label={t('vertical.label')} className="container-page relative z-10 -mt-12 lg:-mt-14">
        <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {SERVICES.map((s, i) => (
            <li key={s.to} style={{ '--d': `${300 + i * 80}ms` } as React.CSSProperties} className={clsx('animate-rise', i === 0 && 'col-span-2 lg:col-span-1')}>
              <Link
                to={s.to}
                onPointerMove={spotlight}
                className="qz-spotlight group relative flex h-full min-h-32 overflow-hidden rounded-xl border border-border bg-surface-0 p-4 shadow-raised transition duration-300 ease-out-soft hover:-translate-y-1.5 hover:border-brand-600/40 hover:shadow-hover active:scale-[0.98] md:min-h-40 md:p-5"
              >
                <span className="relative z-10 flex max-w-[62%] flex-col">
                  <span className="flex items-center gap-1.5 text-body font-extrabold md:text-h3">
                    {t(s.title)}
                    {s.isNew && <span className="rounded-pill bg-saffron-500 px-1.5 text-[10px] leading-4 font-bold text-navy-900 uppercase">{t('vertical.new')}</span>}
                  </span>
                  <span className="mt-0.5 text-body-sm text-ink-muted">{t(s.lead)}</span>
                  <span className="mt-auto inline-flex h-8 w-8 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-brand-600 bg-gradient-brand text-white shadow-glow transition-all duration-300 ease-out-soft group-hover:w-[4.5rem]">
                    <span className="max-w-0 overflow-hidden text-label font-bold whitespace-nowrap opacity-0 transition-all duration-300 group-hover:max-w-10 group-hover:opacity-100">{t('home.go')}</span>
                    <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden />
                  </span>
                </span>
                <img
                  src={s.image}
                  alt=""
                  loading="lazy"
                  className={clsx(
                    'absolute -end-6 -bottom-6 rounded-full object-cover shadow-raised ring-4 ring-surface-0 transition-transform duration-700 ease-out-soft group-hover:scale-110 group-hover:-rotate-6',
                    i === 0 ? 'size-36 md:size-44' : 'size-24 md:size-32',
                  )}
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-page space-y-12 py-8 md:py-10">
        {active && (
          <Link
            to={`/orders/${active.order_number}`}
            className="qz-lift group relative flex items-center gap-4 overflow-hidden rounded-lg border border-brand-100 bg-gradient-to-r from-brand-50 to-surface-0 p-4 dark:border-brand-600/30"
          >
            <span className="absolute inset-y-0 start-0 w-1 bg-gradient-to-b from-brand-600 to-saffron-500" aria-hidden />
            <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-brand-600 bg-gradient-brand text-white shadow-glow">
              <span className="absolute inset-0 animate-ping rounded-full bg-brand-600/40" aria-hidden />
              <Bike className="relative size-6" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-body-sm text-ink-muted">{t('home.activeOrder')}</span>
              <span className="block truncate font-semibold">{name(active.restaurant)}</span>
            </span>
            <StatusBadge status={active.status} className="hidden xs:inline-flex" />
            <ChevronRight className="size-5 shrink-0 text-ink-muted transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
          </Link>
        )}

        {/* Offers: paid home banners (marked "Ad") mixed with Quick Zaika's own promotions */}
        <Reveal as="section" aria-labelledby="h-deals">
          <HScroll id="h-deals" title={t('home.deals')}>
            {bannerAds.map((c) => {
              const r = RESTAURANT_BY_ID.get(c.restaurant_id)
              return (
                <PromoBanner
                  key={`ad-${c.id}`}
                  to={r ? `/r/${r.slug}` : '/restaurants'}
                  onClick={() => trackAdClick(c.id)}
                  image={c.image ?? r?.cover_url ?? '/images/food/hero-spread.webp'}
                  title={c.headline}
                  lead={c.subline}
                  sponsor={r ? name(r) : undefined}
                />
              )
            })}
            {BANNERS.map((b) => (
              <PromoBanner key={b.id} to={b.to} image={b.image} title={t(`home.banner${b.id}Title`)} lead={t(`home.banner${b.id}Lead`)} />
            ))}
          </HScroll>
        </Reveal>

        {/* Cuisines */}
        <Reveal as="section" aria-labelledby="h-cuisines">
          <SectionHead id="h-cuisines" title={t('home.cuisines')} />
          <ul className="qz-stagger -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-8 md:overflow-visible md:px-0">
            {cuisines.isLoading &&
              Array.from({ length: 8 }, (_, i) => (
                <li key={i} className="flex shrink-0 flex-col items-center gap-2">
                  <Skeleton className="size-20 rounded-full md:size-24" />
                  <Skeleton className="h-3 w-14" />
                </li>
              ))}
            {cuisines.data?.map((c) => (
              <li key={c.id} className="shrink-0">
                <Link to={`/restaurants?cuisine=${c.slug}`} className="group flex w-20 flex-col items-center gap-2 text-center md:w-full">
                  <span className="block size-20 overflow-hidden rounded-full bg-surface-100 ring-2 ring-transparent ring-offset-2 ring-offset-surface-0 transition duration-300 group-hover:-translate-y-1 group-hover:ring-brand-600 md:size-24">
                    <FoodImage src={CUISINE_IMAGES[c.slug]} alt="" seed={c.slug} kind={c.slug} className="size-full" />
                  </span>
                  <span className="text-body-sm leading-tight font-semibold group-hover:text-brand-600">{name(c)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>

        <HowItWorks />

        {/* Sponsored restaurants (featured listing ads) */}
        {(sponsored.data?.length ?? 0) > 0 && (
          <Reveal as="section" aria-labelledby="h-sponsored">
            <HScroll id="h-sponsored" title={t('home.sponsored')} lead={t('home.sponsoredLead')}>
              {sponsored.data?.map((r) => <RestaurantCard key={r.id} r={r} className={ROW_ITEM} />)}
            </HScroll>
          </Reveal>
        )}

        {/* Order again: only for signed-in customers with past deliveries */}
        {user && reorders.length > 0 && (
          <Reveal as="section" aria-labelledby="h-again">
            <SectionHead id="h-again" title={t('home.orderAgain')} to="/orders" more={t('home.allOrders')} />
            <ul className="qz-stagger -mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:px-0">
              {reorders.map((o) => (
                <li key={o.id} className="w-[82%] shrink-0 snap-start sm:w-[46%] md:w-auto">
                  <Link to={`/r/${o.restaurant.slug}`} className="group flex items-center gap-3 rounded-lg border border-border bg-surface-0 p-3 transition-shadow hover:shadow-raised">
                    <FoodImage src={o.restaurant.cover_url} alt="" seed={o.restaurant.slug} kind={o.restaurant.cuisines[0]?.slug} className="size-16 shrink-0 rounded-md" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{name(o.restaurant)}</span>
                      <span className="block truncate text-body-sm text-ink-muted">
                        {o.lines.map((l) => `${l.quantity}× ${name(l)}`).join(', ')}
                      </span>
                      <span className="mt-0.5 block text-body-sm font-semibold tabular">{formatPKR(o.grand_total)}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-pill bg-brand-50 px-3 py-1.5 text-label font-bold text-brand-600 group-hover:bg-brand-600 group-hover:text-white">
                      <RotateCcw className="size-3.5" aria-hidden />
                      {t('home.reorder')}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {/* Top brands */}
        <Reveal as="section" aria-labelledby="h-brands">
          <HScroll id="h-brands" title={t('home.brands')}>
            {(restaurants.data ?? []).filter((r) => r.business_type === 'restaurant').map((r) => (
              <Link key={r.id} to={`/r/${r.slug}`} className="group flex w-24 shrink-0 snap-start flex-col items-center gap-2 text-center sm:w-28">
                <span className="relative block size-24 overflow-hidden rounded-full border border-border shadow-card transition-transform duration-300 group-hover:-translate-y-1 sm:size-28">
                  <FoodImage src={r.cover_url} alt="" seed={r.slug} kind={r.cuisines[0]?.slug} className="size-full" />
                </span>
                <span className="w-full truncate text-body-sm font-semibold group-hover:text-brand-600">{name(r)}</span>
                <span className="-mt-1.5 text-label text-ink-muted tabular">{t('rest.minutes', { n: r.delivery_time_minutes })}</span>
              </Link>
            ))}
          </HScroll>
        </Reveal>

        {/* Popular row */}
        <Reveal as="section" aria-labelledby="h-popular">
          <HScroll id="h-popular" title={t('home.popular')}>
            {restaurants.isLoading
              ? [0, 1, 2, 3].map((i) => (
                  <div key={i} className={ROW_ITEM}>
                    <RestaurantCardSkeleton />
                  </div>
                ))
              : popular.map((r) => <RestaurantCard key={r.id} r={r} className={ROW_ITEM} />)}
          </HScroll>
        </Reveal>

        {/* Grocery & shops teaser */}
        <Reveal as="section" aria-labelledby="h-grocery" className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-fill to-navy-900 text-white">
          <div className="qz-dots pointer-events-none absolute inset-0" aria-hidden />
        <div className="pointer-events-none absolute -end-20 -top-20 size-72 animate-blob bg-saffron-500/20 blur-2xl" aria-hidden />
        <div className="relative grid gap-6 p-5 md:grid-cols-[1fr_1.4fr] md:items-center md:p-8">
            <div>
              <p className="inline-flex items-center gap-2 rounded-pill bg-white/10 px-3 py-1 text-label font-bold tracking-wide uppercase">
                <ShoppingBasket className="size-4 text-saffron-500" aria-hidden />
                {t('shops.kicker')}
              </p>
              <h2 id="h-grocery" className="mt-3 text-h1 font-extrabold">
                {t('home.groceryTitle')}
              </h2>
              <p className="mt-1 text-body text-white/75">{t('home.groceryLead')}</p>
              <Link to="/shops" className={buttonClass('accent', 'md', 'mt-5 font-bold')}>
                {t('home.groceryCta')}
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
              </Link>
            </div>
            <ul className="qz-stagger grid grid-cols-4 gap-3">
              {SHOP_CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link to={`/shops?aisle=${c.slug}`} className="group flex flex-col items-center gap-1.5 text-center">
                    <span className="block aspect-square w-full overflow-hidden rounded-lg bg-white/10 transition-transform duration-300 group-hover:-translate-y-1">
                      <img src={c.image} alt="" loading="lazy" className="size-full object-cover" />
                    </span>
                    <span className="text-label leading-tight font-semibold text-white/90">{name(c)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* Fastest near you */}
        {fastest.length > 0 && (
          <Reveal as="section" aria-labelledby="h-fast">
            <HScroll id="h-fast" title={t('home.fastest')} lead={t('home.fastestLead')}>
              {fastest.map((r) => (
                <RestaurantCard key={r.id} r={r} className={ROW_ITEM} />
              ))}
            </HScroll>
          </Reveal>
        )}

        {/* Home chefs */}
        {chefs.length > 0 && (
          <Reveal as="section" aria-labelledby="h-chefs" className="rounded-xl border border-brand-100 bg-brand-50 p-5 md:p-7 dark:border-transparent dark:bg-brand-600/10">
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
                <ChefHat className="size-6" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <SectionHead id="h-chefs" title={t('home.chefs')} to="/restaurants?chef=1" more={t('home.seeAll')} />
                <p className="text-body-sm text-ink-muted">{t('home.chefsLead')}</p>
              </div>
            </div>
            <div className="qz-stagger mt-5 grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
              {chefs.map((r) => (
                <RestaurantCard key={r.id} r={r} />
              ))}
            </div>
          </Reveal>
        )}

        {/* All */}
        <Reveal as="section" aria-labelledby="h-all">
          <SectionHead id="h-all" title={t('home.all')} to="/restaurants" more={t('home.seeAll')} />
          <div className="qz-stagger mt-4 grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {restaurants.isLoading ? Array.from({ length: 8 }, (_, i) => <RestaurantCardSkeleton key={i} />) : restaurants.data?.map((r) => <RestaurantCard key={r.id} r={r} />)}
          </div>
        </Reveal>

        {/* Partner + rider + advertise CTA */}
        <Reveal as="section" className="grid gap-4 md:grid-cols-2">
          <Link to="/partner" className="flex items-center gap-4 rounded-lg border border-brand-100 bg-brand-50 p-5 transition-colors hover:border-brand-600 md:col-span-2 dark:border-transparent dark:bg-brand-600/10">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
              <Megaphone className="size-6" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{t('home.advertiseTitle')}</span>
              <span className="block text-body-sm text-ink-muted">{t('home.advertiseLead')}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-ink-muted rtl:rotate-180" aria-hidden />
          </Link>
          <CtaCard to="/partner" logo={<Logo variant="partner" size={42} />} title={t('home.ctaPartnerTitle')} lead={t('home.ctaPartnerLead')} button={t('home.ctaPartnerBtn')} kind="desi" />
          <CtaCard to="/rider" logo={<Logo variant="rider" size={54} />} title={t('home.ctaRiderTitle')} lead={t('home.ctaRiderLead')} button={t('home.ctaRiderBtn')} kind="fast-food" />
        </Reveal>
      </div>
    </>
  )
}

/** Hero art: the Quick Zaika panda chef in front of a hot plate. */
const MARQUEE = ['chicken-biryani', 'seekh-kabab', 'chicken-karahi', 'nalli-nihari', 'zinger', 'tikka-pizza', 'samosa', 'ras-malai', 'chai-cup', 'haleem']

/** Phones only: an endless, gently bobbing strip of dishes in place of the hero illustration. */
function DishMarquee() {
  return (
    <div className="qz-marquee-mask relative overflow-hidden pt-1 pb-[76px] sm:hidden" aria-hidden>
      <div className="flex w-max animate-marquee gap-3 pe-3" style={{ '--dur': '36s' } as React.CSSProperties}>
        {[...MARQUEE, ...MARQUEE].map((d, i) => (
          <span
            key={i}
            className={clsx('block shrink-0 overflow-hidden rounded-full shadow-[0_12px_24px_-10px_rgb(11_27_77/0.6)] ring-[3px] ring-white/30', i % 2 ? 'mt-4 size-16' : 'size-[72px]')}
          >
            <img src={`/images/food/${d}.webp`} alt="" loading="lazy" className="size-full object-cover" />
          </span>
        ))}
      </div>
    </div>
  )
}

function HeroVisual() {
  const { t } = useTranslation()
  return (
    <div className="relative mx-auto hidden h-[360px] w-full max-w-[480px] animate-pop text-ink sm:block" style={{ '--d': '150ms' } as React.CSSProperties} aria-hidden>
      <div className="absolute end-[-10px] top-[-10px] size-[340px] animate-spin-slow rounded-full border-2 border-dashed border-white/25" />
      <div className="absolute end-6 top-10 size-[280px] rounded-full bg-saffron-500/30 blur-3xl" />
      <div className="absolute end-0 top-0 size-[320px] overflow-hidden rounded-full shadow-[0_30px_60px_-20px_rgb(11_27_77/0.6)] ring-[10px] ring-surface-0">
        <img src="/images/food/hero-biryani.webp" alt="" className="size-full scale-110 animate-spin-slow object-cover" fetchPriority="high" />
      </div>
      <div className="absolute start-[38%] -top-2 size-[112px] animate-float-soft overflow-hidden rounded-full shadow-raised ring-[6px] ring-surface-0" style={{ '--d': '-2s' } as React.CSSProperties}>
        <img src="/images/food/seekh-kabab.webp" alt="" className="size-full object-cover" />
      </div>
      <img
        src="/brand/qz-mascot@2x.png"
        alt=""
        className="absolute start-0 bottom-0 w-[260px] drop-shadow-[0_18px_24px_rgba(11,27,63,0.25)] motion-safe:animate-[qz-float_6s_ease-in-out_infinite]"
      />
      <div className="qz-glass absolute end-2 bottom-6 flex animate-float-soft items-center gap-2.5 rounded-lg border border-white/60 p-3 pe-4 shadow-raised dark:border-white/10" style={{ '--d': '-1s' } as React.CSSProperties}>
        <span className="grid size-10 place-items-center rounded-full bg-saffron-50 text-saffron-700">
          <Star className="size-5 fill-current" />
        </span>
        <span>
          <span className="block text-body-sm font-bold tabular">4.8 · 12k+</span>
          <span className="block text-label text-ink-muted">{t('home.heroOrders')}</span>
        </span>
      </div>
      <div className="qz-glass absolute start-4 top-8 flex animate-float-soft items-center gap-2 rounded-pill border border-white/60 py-1.5 ps-1.5 pe-3 shadow-raised dark:border-white/10" style={{ '--d': '-3s' } as React.CSSProperties}>
        <span className="grid size-7 animate-pulse-ring place-items-center rounded-full bg-success-50 text-success-600">
          <Bike className="size-4" />
        </span>
        <span className="text-label font-semibold whitespace-nowrap">{t('home.heroRider')}</span>
      </div>
    </div>
  )
}

const HOW_STEPS = [
  { icon: Store, title: 'home.how1Title', lead: 'home.how1Lead' },
  { icon: ShoppingBag, title: 'home.how2Title', lead: 'home.how2Lead' },
  { icon: Bike, title: 'home.how3Title', lead: 'home.how3Lead' },
] as const

/** Three numbered steps joined by a dashed route line (md+), cascading in on scroll. */
function HowItWorks() {
  const { t } = useTranslation()
  return (
    <Reveal
      as="section"
      aria-labelledby="h-how"
      className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-brand-50 via-surface-0 to-saffron-50 px-5 py-8 md:px-8 md:py-10 dark:from-brand-600/10 dark:via-surface-0 dark:to-saffron-500/5"
    >
      <div className="pointer-events-none absolute -end-16 -top-16 size-56 animate-blob bg-brand-600/10 blur-2xl" aria-hidden />
      <div className="relative text-center">
        <h2 id="h-how" className="text-h1 font-extrabold tracking-[-0.01em]">
          {t('home.howTitle')}
        </h2>
        <p className="mt-1 text-body text-ink-muted">{t('home.howLead')}</p>
      </div>
      <div className="relative mt-8">
        <div className="absolute inset-x-[17%] top-[60px] hidden border-t-2 border-dashed border-brand-600/30 md:block" aria-hidden />
        <ol className="qz-stagger relative grid gap-4 md:grid-cols-3 md:gap-6">
          {HOW_STEPS.map(({ icon: I, title, lead }, i) => (
            <li key={title}>
              <div className="qz-lift group flex h-full flex-col items-center rounded-lg border border-transparent p-4 text-center hover:bg-surface-0">
                <span className="relative grid size-[88px] place-items-center">
                  <span className="absolute inset-0 rounded-full bg-surface-0 shadow-card ring-1 ring-border" aria-hidden />
                  <span className="relative grid size-16 place-items-center rounded-full bg-brand-600 bg-gradient-brand text-white shadow-glow transition-transform duration-500 ease-spring group-hover:scale-110 group-hover:-rotate-12">
                    <I className="size-7" aria-hidden />
                  </span>
                  <span className="absolute -end-0.5 -top-0.5 grid size-7 place-items-center rounded-full bg-saffron-500 bg-gradient-saffron text-label font-extrabold text-navy-900 shadow-glow-saffron ring-2 ring-surface-0 tabular">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-4 text-h3 font-bold">{t(title)}</h3>
                <p className="mt-1 max-w-xs text-body-sm text-ink-muted">{t(lead)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  )
}

function HScroll({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { t, i18n } = useTranslation()
  const go = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const rtl = i18n.dir() === 'rtl' ? -1 : 1
    el.scrollBy({ left: dir * rtl * el.clientWidth * 0.9, behavior: 'smooth' })
  }
  const arrow =
    'hidden size-10 place-items-center rounded-full border border-border bg-surface-0 text-ink shadow-card transition duration-200 hover:border-transparent hover:bg-brand-600 hover:text-white hover:shadow-glow active:scale-90 md:grid'
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id={id} className={HEADING}>
            {title}
          </h2>
          {lead && <p className="mt-0.5 text-body-sm text-ink-muted">{lead}</p>}
        </div>
        <div className="flex gap-2">
          <button type="button" className={arrow} onClick={() => go(-1)} aria-label={t('home.prev')}>
            <ChevronLeft className="size-5 rtl:rotate-180" />
          </button>
          <button type="button" className={arrow} onClick={() => go(1)} aria-label={t('home.next')}>
            <ChevronRight className="size-5 rtl:rotate-180" />
          </button>
        </div>
      </div>
      {/* Vertical padding gives lifted cards and their shadows room inside the scroll clip. */}
      <div ref={ref} className="qz-stagger -mx-4 mt-1 -mb-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pt-3 pb-6 [scrollbar-width:none] md:-mx-2 md:scroll-px-2 md:px-2 [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </>
  )
}

function CtaCard({ to, logo, title, lead, button, kind }: { to: string; logo: ReactNode; title: string; lead: string; button: string; kind: string }) {
  return (
    <Link to={to} onPointerMove={spotlight} className="qz-lift qz-spotlight group relative flex min-h-52 overflow-hidden rounded-lg border border-border bg-gradient-to-br from-surface-0 to-surface-50 p-6 md:p-7">
      <span className="absolute -end-10 -bottom-10 size-44 overflow-hidden rounded-full transition-transform duration-500 group-hover:scale-110" aria-hidden>
        <FoodImage src={kind === 'desi' ? '/images/food/cover-nihari.webp' : '/images/food/burger-deal.webp'} alt="" seed={`cta-${kind}`} kind={kind} className="size-full" />
      </span>
      <span className="relative flex max-w-[68%] flex-col">
        {logo}
        <span className="mt-4 block text-h3 font-bold">{title}</span>
        <span className="mt-1 block text-body-sm text-ink-muted">{lead}</span>
        <span className="mt-5 inline-flex w-fit items-center gap-1.5 text-body-sm font-bold text-brand-600">
          {button}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
        </span>
      </span>
    </Link>
  )
}

/** Offer banner. Paid placements pass `sponsor` and are labelled "Ad". */
function PromoBanner({ to, image, title, lead, sponsor, onClick }: { to: string; image: string; title: string; lead: string; sponsor?: string; onClick?: () => void }) {
  const { t } = useTranslation()
  return (
    <Link
      to={to}
      onClick={onClick}
      className={clsx(
        'qz-shine group relative flex min-h-44 w-[86%] shrink-0 snap-start overflow-hidden rounded-xl p-5 sm:w-[60%] lg:w-[calc(50%-8px)]',
        'shadow-card transition-[box-shadow,transform] duration-300 ease-out-soft hover:shadow-hover',
        sponsor ? 'bg-navy-900 text-white' : 'bg-brand-fill text-white',
      )}
    >
      <img src={image} alt="" loading="lazy" className="absolute inset-y-0 end-0 h-full w-[55%] object-cover transition-transform duration-700 group-hover:scale-105" />
      <span
        className={clsx(
          'absolute inset-y-0 end-[30%] w-[30%] bg-gradient-to-r rtl:bg-gradient-to-l',
          sponsor ? 'from-navy-900 to-transparent' : 'from-brand-fill to-transparent',
        )}
        aria-hidden
      />
      <span className="relative flex max-w-[58%] flex-col">
        {sponsor && (
          <span className="mb-2 flex items-center gap-1.5 text-label text-white/75">
            <AdTag className="bg-white/90 text-navy-900" />
            <span className="truncate">{sponsor}</span>
          </span>
        )}
        <span className="text-h3 leading-tight font-extrabold sm:text-h2">{title}</span>
        <span className="mt-1 text-body-sm text-white/85">{lead}</span>
        <span className="mt-auto inline-flex w-fit items-center gap-1 rounded-pill bg-saffron-500 bg-gradient-saffron px-3 py-1.5 text-label font-bold text-navy-900 shadow-glow-saffron transition-[gap] duration-300 group-hover:gap-2">
          {t('home.orderNow')}
          <ArrowRight className="size-3.5 rtl:rotate-180" aria-hidden />
        </span>
      </span>
    </Link>
  )
}

function SectionHead({ id, title, to, more }: { id: string; title: string; to?: string; more?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 id={id} className={HEADING}>
        {title}
      </h2>
      {to && (
        <Link
          to={to}
          className="group/more inline-flex shrink-0 items-center gap-1 rounded-pill bg-brand-50 px-3 py-1.5 text-body-sm font-semibold text-brand-600 transition-colors duration-200 hover:bg-brand-600 hover:text-white"
        >
          {more}
          <ChevronRight className="size-4 transition-transform duration-200 group-hover/more:translate-x-0.5 rtl:rotate-180 rtl:group-hover/more:-translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  )
}

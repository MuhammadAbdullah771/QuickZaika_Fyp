import { useEffect, useRef, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { BadgePercent, Bike, Check, ChevronRight, Clock, Copy, Heart, Info, MapPin, Phone, Plus, Search, ShoppingBag, Star, Store, TicketPercent } from 'lucide-react'
import { isShop, type MenuItem } from '@/types/domain'
import { CoverImage, FoodImage } from '@/components/ui/FoodImage'
import { Card, EmptyState, Rating, Skeleton, Tag } from '@/components/ui/primitives'
import { buttonClass } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatClock, formatDate, formatKm, formatPKR, useLocalName } from '@/lib/format'
import { favoritesStore, fetchRestaurant, OFFERS, toggleFavorite } from '@/mocks/api'
import { cartCount, cartSubtotal, modeStore, setMode, unitPrice, useCart } from '@/features/cart/cart'
import { CartPanel, ModeSwitch } from '@/features/cart/CartPanel'
import { ItemModal } from './ItemModal'
import { ProductTile } from './ProductTile'
import type { StorefrontContext } from '@/components/layout/StorefrontLayout'

export default function RestaurantPage() {
  const { slug = '' } = useParams()
  const { t, i18n } = useTranslation()
  const name = useLocalName()
  const { openCart } = useOutletContext<StorefrontContext>()
  const { data: r, isLoading, isError } = useQuery({ queryKey: ['restaurant', slug], queryFn: () => fetchRestaurant(slug), retry: false })
  const fav = favoritesStore.useStore((f) => (r ? f.includes(r.id) : false))
  const cart = useCart()
  const mode = modeStore.useStore()
  const [item, setItem] = useState<MenuItem | null>(null)
  const [info, setInfo] = useState(false)
  const [filter, setFilter] = useState('')
  const [activeCat, setActiveCat] = useState<number | null>(null)
  const tabsRef = useRef<HTMLDivElement>(null)

  // Highlight the category tab for the section in view.
  useEffect(() => {
    if (!r) return
    const obs = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setActiveCat(Number(top.target.getAttribute('data-cat')))
      },
      { rootMargin: '-190px 0px -60% 0px' },
    )
    document.querySelectorAll('[data-cat]').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [r, filter])

  useEffect(() => {
    tabsRef.current?.querySelector(`[data-tab="${activeCat}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [activeCat])

  if (isLoading) return <RestaurantSkeleton />
  if (isError || !r)
    return (
      <div className="container-page">
        <EmptyState
          icon={<Store />}
          title={t('rest.notFound')}
          lead={t('rest.notFoundLead')}
          action={
            <Link to="/restaurants" className={buttonClass('secondary')}>
              {t('rest.browse')}
            </Link>
          }
        />
      </div>
    )

  const f = filter.trim().toLowerCase()
  const categories = r.categories
    .map((c) => ({ ...c, items: f ? c.items.filter((i) => `${i.name} ${i.name_urdu} ${i.description}`.toLowerCase().includes(f)) : c.items }))
    .filter((c) => c.items.length)
  const shop = isShop(r)
  const popular = f || shop ? [] : r.categories.flatMap((c) => c.items).filter((i) => i.is_popular && i.is_available).slice(0, 4)
  const myCart = cart.restaurant?.id === r.id ? cart : null
  const count = myCart ? cartCount(myCart) : 0
  const pickup = mode === 'pickup' && r.accepts_pickup
  const dealItems = r.categories.flatMap((c) => c.items).filter((i) => i.discount_percent > 0 && i.is_available)
  const barTotal = myCart ? cartSubtotal(myCart) + (pickup ? 0 : r.delivery_fee) : 0

  const jump = (id: number) => {
    const el = document.getElementById(`cat-${id}`)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 180, behavior: 'smooth' })
  }

  return (
    <>
      <div className="relative isolate overflow-hidden border-b border-border">
        {r.cover_url && (
          <img src={r.cover_url} alt="" aria-hidden className="absolute inset-0 -z-10 size-full scale-125 object-cover opacity-30 blur-3xl dark:opacity-20" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-surface-0/40 via-surface-0/80 to-surface-0" aria-hidden />
        <div className="container-page py-5 md:py-7">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-label text-ink-muted">
            <Link to="/" className="hover:text-ink">
              {t('nav.home')}
            </Link>
            <ChevronRight className="size-3.5 rtl:rotate-180" aria-hidden />
            <Link to={shop ? '/shops' : '/restaurants'} className="hover:text-ink">
              {shop ? t('nav.shops') : t('nav.restaurants')}
            </Link>
            <ChevronRight className="size-3.5 rtl:rotate-180" aria-hidden />
            <span className="truncate font-semibold text-ink">{name(r)}</span>
          </nav>

          <div className="mt-4 flex gap-4 md:gap-6">
            <span className="shrink-0 animate-pop">
              <CoverImage src={r.cover_url} alt="" seed={r.slug} kind={r.cuisines[0]?.slug} className="size-20 rounded-lg shadow-raised ring-4 ring-surface-0 sm:size-28 md:size-32" />
            </span>
            <div className="min-w-0 flex-1 animate-rise" style={{ '--d': '80ms' } as React.CSSProperties}>
              <p className="truncate text-body-sm text-ink-muted">
                {shop ? t(`shops.type.${r.business_type}`) : `${r.cuisines.map((c) => name(c)).join(' · ')} · ${r.price_level}`} · {r.area}
              </p>
              <div className="flex items-start gap-3">
                <h1 className="min-w-0 flex-1 text-h2 font-extrabold sm:text-h1">{name(r)}</h1>
                <button
                  type="button"
                  onClick={() => toggleFavorite(r.id)}
                  aria-pressed={fav}
                  aria-label={fav ? t('rest.unfavorite') : t('rest.favorite')}
                  className="qz-glass grid size-10 shrink-0 place-items-center rounded-full border border-border shadow-card transition-transform duration-200 ease-spring hover:scale-110 active:scale-90"
                >
                  <Heart key={String(fav)} className={clsx('size-5', fav && 'animate-heart fill-danger-600 text-danger-600')} />
                </button>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm">
                <span className="inline-flex items-center gap-1 tabular">
                  <Star className="size-4 fill-saffron-500 text-saffron-500" aria-hidden />
                  <b>{r.rating.toFixed(1)}</b>
                  <span className="text-ink-muted">({r.rating_count.toLocaleString()})</span>
                </span>
                <button type="button" onClick={() => setInfo(true)} className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline">
                  <Info className="size-4" aria-hidden />
                  {t('rest.moreInfo')}
                </button>
              </div>
              <ul className="mt-3 flex flex-wrap gap-2 text-body-sm">
                <Chip>
                  <span className={clsx('size-2 rounded-full', r.is_open ? 'animate-pulse bg-success-600' : 'bg-danger-600')} aria-hidden />
                  {r.is_open ? t('rest.openNow') : t('rest.closed')}
                </Chip>
                <Chip>
                  <Clock className="size-4 text-ink-muted" aria-hidden />
                  {t('rest.minutes', { n: r.delivery_time_minutes })}
                </Chip>
                <Chip>
                  <Bike className="size-4 text-ink-muted" aria-hidden />
                  {r.has_free_delivery ? t('rest.freeDelivery') : formatPKR(r.delivery_fee)}
                </Chip>
                <Chip>
                  {t('rest.minOrder')}: {formatPKR(r.min_order_amount)}
                </Chip>
                {r.business_type === 'home_chef' && <Chip>{t('rest.homeChef')}</Chip>}
              </ul>
            </div>
          </div>
          {!r.is_open && (
            <p className="mt-4 rounded-md bg-warning-50 px-4 py-3 text-body-sm font-medium text-warning-600">{t('rest.closedNote', { time: formatClock(r.opens_at) })}</p>
          )}
          {r.accepts_pickup && <ModeSwitch value={pickup ? 'pickup' : 'delivery'} onChange={setMode} minutes={r.delivery_time_minutes} className="mt-5 max-w-sm" />}

          {/* Available deals */}
          {(dealItems.length > 0 || OFFERS.length > 0 || r.has_free_delivery) && (
            <section className="mt-5" aria-labelledby="h-offers">
              <h2 id="h-offers" className="text-body font-bold">
                {t('rest.offers')}
              </h2>
              <ul className="-mx-4 mt-2.5 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
                {r.has_free_delivery && (
                  <Offer icon={<Bike className="size-5" />} title={t('rest.freeDelivery')} lead={t('rest.offerFreeLead')} />
                )}
                {dealItems.map((i) => (
                  <Offer
                    key={i.id}
                    icon={<BadgePercent className="size-5" />}
                    title={t('rest.offerItem', { n: i.discount_percent, name: name(i) })}
                    lead={t('rest.offerItemLead')}
                    onClick={() => setItem(i)}
                  />
                ))}
                {OFFERS.map((o) => (
                  <Offer
                    key={o.code}
                    icon={<TicketPercent className="size-5" />}
                    title={o.type === 'fixed' ? t('rest.offerFixed', { amount: formatPKR(o.value) }) : t('rest.offerPercent', { n: o.value, max: formatPKR(o.max_discount) })}
                    lead={t('rest.offerCode', { code: o.code, min: formatPKR(o.min_order) })}
                    code={o.code}
                  />
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <div className="container-page">
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0">
            {/* Sticky tabs + search */}
            <div className="sticky top-[72px] z-30 -mx-4 border-b border-border bg-surface-0 px-4 pt-3 md:mx-0 md:px-0">
              <div className="relative mb-3">
                <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
                <label htmlFor="menu-q" className="sr-only">
                  {t('rest.searchMenu')}
                </label>
                <input
                  id="menu-q"
                  type="search"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder={t('rest.searchMenu')}
                  className="h-10 w-full rounded-pill border-0 bg-surface-100 ps-10 pe-4 text-body-sm outline-none focus:ring-2 focus:ring-brand-600/40"
                />
              </div>
              <div ref={tabsRef} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label={t('rest.categories')}>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    data-tab={c.id}
                    aria-selected={activeCat === c.id}
                    onClick={() => jump(c.id)}
                    className={clsx(
                      'relative h-9 shrink-0 rounded-pill px-4 text-body-sm font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-300 ease-out-soft active:scale-95',
                      activeCat === c.id
                        ? 'bg-brand-600 bg-gradient-brand text-white shadow-glow dark:text-white'
                        : 'bg-surface-100 text-ink-muted hover:bg-brand-50 hover:text-brand-600',
                    )}
                  >
                    {name(c)}
                  </button>
                ))}
              </div>
            </div>

            {popular.length > 0 && (
              <section className="mt-6" aria-labelledby="h-popular">
                <h2 id="h-popular" className="text-h2 font-bold">
                  {t('rest.popular')}
                </h2>
                <div className="-mx-4 mt-2 flex gap-4 overflow-x-auto px-4 pt-2 pb-4 md:mx-0 md:grid md:grid-cols-4 md:px-0">
                  {popular.map((i) => (
                    <button key={i.id} type="button" onClick={() => setItem(i)} className="qz-lift group w-40 shrink-0 rounded-lg border border-border bg-surface-0 p-2 text-start shadow-card md:w-auto">
                      <div className="relative overflow-hidden rounded-md">
                        <FoodImage src={i.image_url} alt="" seed={`${i.id}${i.name}`} kind={r.cuisines[0]?.slug} className="aspect-square w-full transition-transform duration-500 ease-out-soft group-hover:scale-110" />
                        <span className="absolute bottom-2 end-2 grid size-8 place-items-center rounded-full bg-surface-0 text-brand-600 shadow-card transition-[background-color,color,transform] duration-300 ease-spring group-hover:scale-110 group-hover:bg-brand-600 group-hover:text-white">
                          <Plus className="size-4 transition-transform duration-300 group-hover:rotate-90" aria-hidden />
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-1 px-1 font-semibold transition-colors group-hover:text-brand-600">{name(i)}</p>
                      <p className="px-1 pb-1 text-body-sm text-ink-muted tabular">{formatPKR(unitPrice(i))}</p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {categories.length === 0 && <EmptyState icon={<Search />} title={t('rest.noItems')} lead={t('rest.noItemsLead')} />}

            {categories.map((c) => (
              <section key={c.id} id={`cat-${c.id}`} data-cat={c.id} className="mt-8 scroll-mt-44" aria-labelledby={`h-cat-${c.id}`}>
                <h2 id={`h-cat-${c.id}`} className="text-h2 font-bold">
                  {name(c)}
                </h2>
                {shop ? (
                  <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {c.items.map((i) => (
                      <li key={i.id}>
                        <ProductTile item={i} restaurant={r} onOpen={() => setItem(i)} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="mt-4 grid gap-3 xl:grid-cols-2">
                    {c.items.map((i) => (
                      <li key={i.id}>
                        <MenuRow item={i} kind={r.cuisines[0]?.slug} onOpen={() => setItem(i)} inCart={myCart?.lines.filter((l) => l.item_id === i.id).reduce((s, l) => s + l.quantity, 0) ?? 0} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Reviews */}
            <section className="mt-12" aria-labelledby="h-reviews">
              <div className="flex items-end justify-between">
                <h2 id="h-reviews" className="text-h2 font-bold">
                  {t('rest.reviews')}
                </h2>
                <Rating value={r.rating} count={r.rating_count} />
              </div>
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {r.reviews.map((rv) => (
                  <li key={rv.id}>
                    <Card interactive className="h-full p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{rv.customer_name}</span>
                        <Rating value={rv.rating} />
                      </div>
                      <p className="mt-2 text-body-sm">{rv.comment}</p>
                      <p className="mt-2 text-label text-ink-muted">{formatDate(rv.created_at, i18n.language)}</p>
                      {rv.reply && (
                        <p className="mt-3 rounded-md bg-surface-100 px-3 py-2 text-body-sm">
                          <span className="font-semibold">{t('rest.ownerReply')}: </span>
                          {rv.reply}
                        </p>
                      )}
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Desktop cart */}
          <aside className="hidden lg:block">
            <Card className="sticky top-24 overflow-hidden">
              <h2 className="border-b border-border px-5 py-4 text-h3 font-bold">{t('rest.yourOrder')}</h2>
              <CartPanel compact />
            </Card>
          </aside>
        </div>
      </div>

      {/* Mobile cart bar */}
      {count > 0 && myCart && (
        <div className="fixed inset-x-0 bottom-0 z-40 animate-sheet p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
          <button
            type="button"
            onClick={openCart}
            className="qz-shine relative flex h-14 w-full items-center gap-3 overflow-hidden rounded-pill bg-brand-600 bg-gradient-brand px-5 text-white shadow-glow transition-transform active:scale-[0.98]"
          >
            <span key={count} className="grid size-8 animate-bump place-items-center rounded-full bg-white/20 text-body-sm font-bold tabular">{count}</span>
            <span className="flex-1 text-start">
              <span className="block leading-tight font-semibold">{t('cart.view')}</span>
              <span className="block text-label opacity-80">{pickup ? t('checkout.pickup') : t('cart.inclDelivery')}</span>
            </span>
            <span className="font-bold tabular">{formatPKR(barTotal)}</span>
          </button>
        </div>
      )}
      {count > 0 && <div className="h-24 lg:hidden" aria-hidden />}

      <ItemModal item={item} restaurant={r} onClose={() => setItem(null)} />

      <Modal open={info} onClose={() => setInfo(false)} title={name(r)} size="sm">
        <div className="space-y-4 p-5 text-body">
          <p className="text-ink-muted">{r.description}</p>
          <p className="flex gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden />
            {r.address}, {r.area}, {r.city}
          </p>
          <p className="flex gap-3">
            <Clock className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden />
            {t('rest.hours', { from: formatClock(r.opens_at), to: formatClock(r.closes_at) })}
          </p>
          <p className="flex gap-3">
            <Phone className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden />
            <a href={`tel:${r.phone}`} className="text-brand-600 hover:underline">
              {r.phone}
            </a>
          </p>
          <p className="flex gap-3">
            <Bike className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden />
            {formatKm(r.distance_km)} · {r.accepts_pickup ? t('rest.pickupOk') : t('rest.deliveryOnly')}
          </p>
        </div>
      </Modal>
    </>
  )
}

function Offer({ icon, title, lead, code, onClick }: { icon: React.ReactNode; title: string; lead: string; code?: string; onClick?: () => void }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code!)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked: the code is visible anyway */
    }
  }
  const body = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-danger-600 to-saffron-500 text-white shadow-[0_6px_16px_-6px_rgb(220_38_38/0.6)] transition-transform duration-300 ease-spring group-hover:-rotate-12 group-hover:scale-110">
        {icon}
      </span>
      <span className="min-w-0 flex-1 text-start">
        <span className="block truncate text-body-sm font-bold">{title}</span>
        <span className="block truncate text-label text-ink-muted">{lead}</span>
      </span>
    </>
  )
  const cls = 'group flex w-[19rem] shrink-0 items-center gap-3 rounded-md border border-dashed border-border-strong bg-surface-0 p-3 shadow-card'
  return (
    <li>
      {onClick ? (
        <button type="button" onClick={onClick} className={clsx(cls, 'transition-[border-color,background-color] duration-200 hover:border-brand-600 hover:bg-brand-50')}>
          {body}
        </button>
      ) : (
        <div className={cls}>
          {body}
          {code && (
            <button
              type="button"
              onClick={copy}
              aria-label={t('rest.copyCode', { code })}
              className="grid size-9 shrink-0 place-items-center rounded-full text-brand-600 hover:bg-brand-50"
            >
              {copied ? <Check className="size-4 animate-pop text-success-600" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            </button>
          )}
          <span className="sr-only" role="status">
            {copied ? t('rest.copied') : ''}
          </span>
        </div>
      )}
    </li>
  )
}

function Chip({ children }: { children: React.ReactNode }) {
  return <li className="qz-glass inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-1 font-medium shadow-card tabular">{children}</li>
}

function MenuRow({ item, onOpen, inCart, kind }: { item: MenuItem; onOpen: () => void; inCart: number; kind?: string }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const price = unitPrice(item)
  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!item.is_available}
      className={clsx(
        'group flex h-full w-full gap-4 rounded-lg border bg-surface-0 p-4 text-start shadow-card transition-[box-shadow,border-color,transform] duration-300 ease-out-soft',
        inCart ? 'border-brand-600 shadow-glow' : 'border-border enabled:hover:-translate-y-0.5 enabled:hover:border-brand-600/40 enabled:hover:shadow-hover',
        !item.is_available && 'cursor-not-allowed opacity-60',
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {inCart > 0 && <Tag tone="brand">{t('rest.inCart', { n: inCart })}</Tag>}
          {item.is_daily_deal && <Tag tone="saffron">{t('item.deal')}</Tag>}
          {!item.is_available && <Tag tone="danger">{t('item.soldOut')}</Tag>}
        </div>
        <h3 className="mt-1 font-bold transition-colors group-hover:text-brand-600">{name(item)}</h3>
        <p className="mt-0.5 line-clamp-2 text-body-sm text-ink-muted">{item.description}</p>
        <p className="mt-2 flex items-baseline gap-2 tabular">
          <span className="font-bold">{formatPKR(price)}</span>
          {item.discount_percent > 0 && (
            <>
              <span className="text-body-sm text-ink-muted line-through">{formatPKR(item.price)}</span>
              <span className="text-body-sm font-semibold text-success-600">−{item.discount_percent}%</span>
            </>
          )}
        </p>
      </div>
      <div className="relative shrink-0">
        <span className="block overflow-hidden rounded-md">
          <FoodImage src={item.image_url} alt="" seed={`${item.id}${item.name}`} kind={kind} className="size-24 transition-transform duration-500 ease-out-soft group-hover:scale-110 sm:size-28" />
        </span>
        {item.is_available && (
          <span
            className={clsx(
              'absolute end-2 bottom-2 grid size-9 place-items-center rounded-full shadow-raised transition-[background-color,color,transform] duration-300 ease-spring group-hover:scale-110',
              inCart ? 'bg-brand-600 bg-gradient-brand text-white' : 'bg-surface-0 text-brand-600 group-hover:bg-brand-600 group-hover:text-white',
            )}
          >
            {inCart ? <ShoppingBag className="size-4" aria-hidden /> : <Plus className="size-5" aria-hidden />}
          </span>
        )}
      </div>
    </button>
  )
}

function RestaurantSkeleton() {
  return (
    <>
      <div className="container-page">
        <div className="py-7">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="mt-3 h-4 w-1/3" />
          <div className="mt-5 grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        </div>
        <div className="mt-8 grid gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    </>
  )
}

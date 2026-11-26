import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { ArrowRight, Clock, PackageCheck, Pill, ShoppingBasket, Store, Truck, Wheat, X } from 'lucide-react'
import type { BusinessType, MenuItem } from '@/types/domain'
import { Chip, EmptyState } from '@/components/ui/primitives'
import { useLocalName } from '@/lib/format'
import { fetchRestaurant, fetchRestaurants } from '@/mocks/api'
import { SHOP_CATEGORIES } from '@/mocks/data'
import { RestaurantCard, RestaurantCardSkeleton } from './RestaurantCard'
import { ProductTile } from './ProductTile'
import { Reveal } from '@/components/ui/Reveal'
import { ItemModal } from './ItemModal'

const TYPES: { key: BusinessType | ''; icon: typeof Store }[] = [
  { key: '', icon: Store },
  { key: 'grocery', icon: ShoppingBasket },
  { key: 'pharmacy', icon: Pill },
  { key: 'bakery', icon: Wheat },
]

export default function ShopsPage() {
  const { t } = useTranslation()
  const name = useLocalName()
  const [params, setParams] = useSearchParams()
  const type = (params.get('type') ?? '') as BusinessType | ''
  const aisle = params.get('aisle') ?? ''
  const [item, setItem] = useState<MenuItem | null>(null)

  const shops = useQuery({
    queryKey: ['restaurants', 'shops', type, aisle],
    queryFn: () => fetchRestaurants({ vertical: 'shops', shop_type: type || undefined, aisle: aisle || undefined }),
    placeholderData: keepPreviousData,
  })
  const mart = useQuery({ queryKey: ['restaurant', 'qz-mart'], queryFn: () => fetchRestaurant('qz-mart') })
  const picks = (mart.data?.categories.flatMap((c) => c.items) ?? []).filter((i) => i.is_available && (i.is_popular || i.discount_percent > 0)).slice(0, 6)

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const aisleInfo = SHOP_CATEGORIES.find((c) => c.slug === aisle)

  return (
    <>
      {/* QZ Mart hero */}
      <section className="relative overflow-hidden bg-brand-fill text-white">
        <div className="pointer-events-none absolute -end-32 -top-40 size-[520px] animate-drift rounded-full bg-white/[0.07]" aria-hidden />
        <div className="container-page relative grid items-center gap-6 py-8 md:grid-cols-[1.2fr_1fr] md:py-10">
          <div>
            <p className="inline-flex items-center gap-2 rounded-pill bg-white/15 px-3 py-1 text-label font-bold tracking-wide uppercase">
              <ShoppingBasket className="size-4" aria-hidden />
              {t('shops.kicker')}
            </p>
            <h1 className="mt-3 animate-rise font-display text-[30px] leading-[38px] font-extrabold tracking-[-0.02em] sm:text-[44px] sm:leading-[52px]">{t('shops.title')}</h1>
            <p style={{ '--d': '90ms' } as React.CSSProperties} className="mt-2 max-w-lg animate-rise text-body-lg text-white/85">{t('shops.lead')}</p>
            <div style={{ '--d': '180ms' } as React.CSSProperties} className="mt-6 flex animate-rise flex-wrap items-center gap-3">
              <Link to="/r/qz-mart" className="inline-flex h-12 items-center gap-2 rounded-md bg-white px-6 font-bold text-brand-700 shadow-raised hover:bg-brand-50">
                {t('shops.shopMart')}
                <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
              </Link>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-body-sm font-medium text-white/85">
                <li className="inline-flex items-center gap-1.5">
                  <Clock className="size-4" aria-hidden />
                  {t('shops.perk20')}
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Truck className="size-4" aria-hidden />
                  {t('shops.perkFree')}
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <PackageCheck className="size-4" aria-hidden />
                  {t('shops.perkFresh')}
                </li>
              </ul>
            </div>
          </div>
          <div className="relative hidden animate-pop md:block" style={{ '--d': '150ms' } as React.CSSProperties} aria-hidden>
            <img src="/images/food/grocery-hero.webp" alt="" className="aspect-[3/2] w-full rounded-xl object-cover shadow-raised ring-4 ring-white/20" />
            <span className="absolute -bottom-4 start-6 inline-flex items-center gap-2 rounded-pill bg-saffron-500 px-4 py-2 text-body-sm font-extrabold text-navy-900 shadow-raised">
              {t('shops.badge')}
            </span>
          </div>
        </div>
      </section>

      <div className="container-page space-y-10 py-8 md:py-10">
        {/* Aisles */}
        <Reveal as="section" aria-labelledby="h-aisles">
          <h2 id="h-aisles" className="text-h2 font-bold">
            {t('shops.aisles')}
          </h2>
          <ul className="qz-stagger -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-8 md:px-0">
            {SHOP_CATEGORIES.map((c) => (
              <li key={c.slug} className="shrink-0">
                <button
                  type="button"
                  onClick={() => set('aisle', aisle === c.slug ? '' : c.slug)}
                  aria-pressed={aisle === c.slug}
                  className="group flex w-20 flex-col items-center gap-2 text-center md:w-full"
                >
                  <span
                    className={clsx(
                      'block size-20 overflow-hidden rounded-xl bg-surface-100 ring-2 ring-offset-2 ring-offset-surface-0 transition duration-300 group-hover:-translate-y-1 md:size-24',
                      aisle === c.slug ? 'ring-brand-600' : 'ring-transparent group-hover:ring-brand-600/50',
                    )}
                  >
                    <img src={c.image} alt="" className="size-full object-cover" loading="lazy" />
                  </span>
                  <span className={clsx('text-body-sm leading-tight font-semibold', aisle === c.slug ? 'text-brand-600' : 'group-hover:text-brand-600')}>{name(c)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Quick picks from QZ Mart */}
        {!aisle && !type && picks.length > 0 && mart.data && (
          <Reveal as="section" aria-labelledby="h-picks" className="rounded-xl bg-surface-50 p-4 md:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 id="h-picks" className="text-h2 font-bold">
                  {t('shops.picks')}
                </h2>
                <p className="text-body-sm text-ink-muted">{t('shops.picksLead')}</p>
              </div>
              <Link to="/r/qz-mart" className="shrink-0 text-body-sm font-semibold text-brand-600 hover:underline">
                {t('home.seeAll')}
              </Link>
            </div>
            <ul className="qz-stagger -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-6 md:px-0">
              {picks.map((i) => (
                <li key={i.id} className="w-40 shrink-0 md:w-auto">
                  <ProductTile item={i} restaurant={mart.data} onOpen={() => setItem(i)} />
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {/* Stores */}
        <Reveal as="section" aria-labelledby="h-stores">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="h-stores" className="text-h2 font-bold">
                {aisleInfo ? t('shops.storesWith', { aisle: name(aisleInfo) }) : t('shops.stores')}
              </h2>
              <p className="text-body-sm text-ink-muted" role="status">
                {shops.data ? t('shops.count', { count: shops.data.length }) : t('system.loading')}
              </p>
            </div>
            {aisleInfo && (
              <button type="button" onClick={() => set('aisle', '')} className="inline-flex items-center gap-1 rounded-pill bg-brand-50 px-3 py-1.5 text-body-sm font-semibold text-brand-600">
                {name(aisleInfo)}
                <X className="size-4" aria-label={t('list.remove', { label: name(aisleInfo) })} />
              </button>
            )}
          </div>
          <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
            {TYPES.map(({ key, icon: I }) => (
              <Chip key={key || 'all'} active={type === key} onClick={() => set('type', key)} icon={<I className="size-4" aria-hidden />}>
                {key ? t(`shops.type.${key}`) : t('shops.all')}
              </Chip>
            ))}
          </div>
          <div className="qz-stagger mt-5 grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shops.isLoading && Array.from({ length: 4 }, (_, i) => <RestaurantCardSkeleton key={i} />)}
            {shops.data?.map((r) => <RestaurantCard key={r.id} r={r} />)}
          </div>
          {shops.data?.length === 0 && <EmptyState icon={<Store />} title={t('shops.none')} lead={t('shops.noneLead')} />}
        </Reveal>
      </div>

      {mart.data && <ItemModal item={item} restaurant={mart.data} onClose={() => setItem(null)} />}
    </>
  )
}

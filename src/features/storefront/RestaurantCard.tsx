import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { BadgePercent, Bike, Clock, Heart, Star } from 'lucide-react'
import { isShop, type RestaurantSummary } from '@/types/domain'
import { trackAdClick } from '@/mocks/ads'
import { CoverImage } from '@/components/ui/FoodImage'
import { Skeleton } from '@/components/ui/primitives'
import { formatClock, formatKm, formatPKR, useLocalName } from '@/lib/format'
import { favoritesStore, toggleFavorite } from '@/mocks/api'

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k+` : String(n))

export function RestaurantCard({ r, className }: { r: RestaurantSummary; className?: string }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const fav = favoritesStore.useStore((f) => f.includes(r.id))

  return (
    <article className={clsx('group relative', className)}>
      <Link to={`/r/${r.slug}`} onClick={() => r.ad_id && trackAdClick(r.ad_id)} className="block rounded-md focus-visible:outline-offset-4">
        <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-surface-100">
          <CoverImage
            src={r.cover_url}
            alt=""
            seed={r.slug}
            kind={r.cuisines[0]?.slug}
            className={clsx('size-full transition-transform duration-500 ease-out group-hover:scale-[1.06]', !r.is_open && 'grayscale-[70%]')}
          />
          <div className="absolute start-2.5 top-2.5 flex flex-col items-start gap-1.5">
            {r.deal_percent > 0 && (
              <Badge tone="deal">
                <BadgePercent className="size-3.5" aria-hidden />
                {t('rest.upToOff', { n: r.deal_percent })}
              </Badge>
            )}
            {r.has_free_delivery && <Badge tone="brand">{t('rest.freeDelivery')}</Badge>}
            {r.is_promoted && <Badge tone="saffron">{t('rest.featured')}</Badge>}
            {r.business_type === 'home_chef' && <Badge tone="white">{t('rest.homeChef')}</Badge>}
          </div>
          {!r.is_open ? (
            <div className="absolute inset-0 grid place-items-center bg-navy-900/55">
              <span className="rounded-pill bg-surface-0 px-3 py-1 text-body-sm font-semibold text-ink">{t('rest.opensAt', { time: formatClock(r.opens_at) })}</span>
            </div>
          ) : (
            <span className="absolute bottom-2.5 start-2.5 inline-flex items-center gap-1 rounded-pill bg-surface-0 px-2.5 py-1 text-label font-bold text-ink shadow-card tabular">
              <Clock className="size-3.5" aria-hidden />
              {t('rest.minutes', { n: r.delivery_time_minutes })}
            </span>
          )}
        </div>
        <div className="mt-2.5">
          <div className="flex items-start gap-2">
            <h3 className="flex min-w-0 flex-1 items-center gap-1.5 text-body font-bold">
              <span className="truncate">{name(r)}</span>
              {r.ad_id && <AdTag />}
            </h3>
            <span className="inline-flex shrink-0 items-center gap-1 text-body-sm tabular">
              <Star className="size-4 fill-saffron-500 text-saffron-500" aria-hidden />
              <b className="font-semibold">{r.rating.toFixed(1)}</b>
              <span className="text-ink-muted">({compact(r.rating_count)})</span>
            </span>
          </div>
          <p className="truncate text-body-sm text-ink-muted">
            {isShop(r) ? `${t(`shops.type.${r.business_type}`)} · ${r.area}` : `${r.price_level} · ${r.cuisines.map((c) => name(c)).join(' · ')}`}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-body-sm text-ink-muted">
            <Bike className="size-4" aria-hidden />
            <span className={clsx('tabular', r.has_free_delivery && 'font-semibold text-brand-600')}>{r.has_free_delivery ? t('rest.free') : formatPKR(r.delivery_fee)}</span>
            <span aria-hidden>·</span>
            <span className="tabular">{formatKm(r.distance_km)}</span>
            <span aria-hidden>·</span>
            <span className="truncate tabular">{t('rest.minShort', { amount: formatPKR(r.min_order_amount) })}</span>
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggleFavorite(r.id)}
        aria-pressed={fav}
        aria-label={fav ? t('rest.unfavorite') : t('rest.favorite')}
        className="absolute end-2.5 top-2.5 grid size-9 place-items-center rounded-full bg-surface-0 text-ink shadow-card transition-transform hover:scale-110"
      >
        <Heart className={clsx('size-[18px]', fav && 'fill-danger-600 text-danger-600')} />
      </button>
    </article>
  )
}

/** "Ad" marker for paid placements. Always visible so sponsored results are never disguised. */
export function AdTag({ className }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <span className={clsx('inline-flex shrink-0 items-center rounded-sm border border-border-strong px-1.5 text-[11px] leading-[18px] font-semibold text-ink-muted', className)} title={t('ads.adTitle')}>
      {t('ads.adTag')}
    </span>
  )
}

function Badge({ tone, children }: { tone: 'brand' | 'saffron' | 'white' | 'deal'; children: React.ReactNode }) {
  const tones = {
    brand: 'bg-brand-600 text-white',
    saffron: 'bg-saffron-500 text-navy-900',
    white: 'bg-white text-navy-900',
    deal: 'bg-danger-600 text-white',
  }
  return (
    <span
      className={clsx('inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-label font-bold shadow-card', tones[tone])}
    >
      {children}
    </span>
  )
}

export function RestaurantCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[16/9] rounded-md" />
      <Skeleton className="mt-3 h-5 w-2/3" />
      <Skeleton className="mt-2 h-4 w-1/2" />
    </div>
  )
}

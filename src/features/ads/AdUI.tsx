import { useTranslation } from 'react-i18next'
import { Image as ImageIcon, LayoutList, Search } from 'lucide-react'
import { Tag } from '@/components/ui/primitives'
import type { AdCampaign, AdPlacement, AdStatus } from '@/mocks/ads'

export const PLACEMENT_ICON: Record<AdPlacement, typeof Search> = {
  home_banner: ImageIcon,
  featured_listing: LayoutList,
  search_top: Search,
}

const STATUS_TONE: Record<AdStatus, 'neutral' | 'brand' | 'saffron' | 'success' | 'danger'> = {
  pending_review: 'saffron',
  active: 'success',
  paused: 'neutral',
  ended: 'neutral',
  rejected: 'danger',
}

export function AdStatusTag({ status }: { status: AdStatus }) {
  const { t } = useTranslation()
  return <Tag tone={STATUS_TONE[status]}>{t(`ads.status.${status}`)}</Tag>
}

export const ctr = (c: Pick<AdCampaign, 'clicks' | 'impressions'>) => (c.impressions ? (c.clicks / c.impressions) * 100 : 0)

/** What the customer will see: a home banner, or a listing card with the "Ad" label. */
export function AdPreview({ placement, headline, subline, image, business }: { placement: AdPlacement; headline: string; subline: string; image: string | null; business: string }) {
  const { t } = useTranslation()
  if (placement === 'home_banner') {
    return (
      <div className="relative flex min-h-36 overflow-hidden rounded-xl bg-navy-900 p-4 text-white">
        {image && <img src={image} alt="" className="absolute inset-y-0 end-0 h-full w-1/2 object-cover" />}
        <span className="absolute inset-y-0 end-[30%] w-[25%] bg-gradient-to-r from-navy-900 to-transparent rtl:bg-gradient-to-l" aria-hidden />
        <span className="relative flex max-w-[60%] flex-col">
          <span className="mb-1.5 flex items-center gap-1.5 text-label text-white/75">
            <span className="rounded-sm bg-white/90 px-1.5 text-[11px] leading-[18px] font-semibold text-navy-900">{t('ads.adTag')}</span>
            <span className="truncate">{business}</span>
          </span>
          <span className="text-h3 leading-tight font-extrabold">{headline || t('ads.previewHeadline')}</span>
          <span className="mt-1 text-body-sm text-white/80">{subline}</span>
        </span>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface-0 p-3">
      {image && <img src={image} alt="" className="size-16 shrink-0 rounded-md object-cover" />}
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-bold">
          <span className="truncate">{business}</span>
          <span className="shrink-0 rounded-sm border border-border-strong px-1.5 text-[11px] leading-[18px] font-semibold text-ink-muted">{t('ads.adTag')}</span>
        </p>
        <p className="text-body-sm text-ink-muted">{t(placement === 'search_top' ? 'ads.previewSearch' : 'ads.previewListing')}</p>
      </div>
    </div>
  )
}

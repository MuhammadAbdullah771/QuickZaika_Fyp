import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { CalendarClock, LayoutDashboard, Megaphone, MessageSquareText, ReceiptText, Settings, UtensilsCrossed, Wallet } from 'lucide-react'
import { PanelLayout, type PanelNavItem } from '@/components/layout/PanelLayout'
import { Rating } from '@/components/ui/primitives'
import { useLocalName } from '@/lib/format'
import { FeedbackButton } from '@/features/feedback/FeedbackDialog'
import { MY_RESTAURANT, partnerOrdersStore, reviewsStore, shopStore } from '@/mocks/partner'

export function PartnerLayout() {
  const pending = partnerOrdersStore.useStore((l) => l.filter((o) => o.status === 'pending').length)
  const unanswered = reviewsStore.useStore((l) => l.filter((r) => !r.reply).length)

  const nav: PanelNavItem[] = [
    { to: '/restaurant', labelKey: 'panel.dashboard', icon: LayoutDashboard, end: true },
    { to: '/restaurant/orders', labelKey: 'panel.orders', icon: ReceiptText, badge: pending },
    { to: '/restaurant/menu', labelKey: 'panel.menu', icon: UtensilsCrossed },
    { to: '/restaurant/hours', labelKey: 'panel.hours', icon: CalendarClock },
    { to: '/restaurant/wallet', labelKey: 'panel.wallet', icon: Wallet, groupKey: 'partner.groupBusiness' },
    { to: '/restaurant/ads', labelKey: 'panel.ads', icon: Megaphone },
    { to: '/restaurant/reviews', labelKey: 'panel.reviews', icon: MessageSquareText, badge: unanswered },
    { to: '/restaurant/settings', labelKey: 'panel.settings', icon: Settings },
  ]

  return <PanelLayout variant="partner" titleKey="panel.restaurantTitle" nav={nav} headerExtra={
        <>
          <FeedbackButton role="restaurant" />
          <OpenSwitch />
        </>
      } sidebarFooter={<RestaurantCard />} />
}

/** Top-bar switch: whether the restaurant is taking orders right now. */
export function OpenSwitch() {
  const { t } = useTranslation()
  const shop = shopStore.useStore()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={shop.is_open}
      onClick={() => shopStore.set((s) => ({ ...s, is_open: !s.is_open }))}
      className={clsx(
        'inline-flex h-10 shrink-0 items-center gap-2 rounded-pill border ps-2 pe-3 text-body-sm font-semibold transition-colors',
        shop.is_open ? 'border-success-600/30 bg-success-50 text-success-600' : 'border-border-strong bg-surface-100 text-ink-muted',
      )}
    >
      <span className={clsx('relative h-6 w-10 rounded-pill transition-colors', shop.is_open ? 'bg-success-600' : 'bg-border-strong')} aria-hidden>
        <span className={clsx('absolute top-0.5 size-5 rounded-full bg-white shadow-card transition-all', shop.is_open ? 'start-[18px]' : 'start-0.5')} />
      </span>
      <span className="hidden xs:inline">{shop.is_open ? t('partner.open') : t('partner.closed')}</span>
    </button>
  )
}

function RestaurantCard() {
  const name = useLocalName()
  const { t } = useTranslation()
  const shop = shopStore.useStore()
  return (
    <div className="flex items-center gap-3 rounded-md bg-white/5 p-2.5">
      <img src={MY_RESTAURANT.cover_url ?? ''} alt="" className="size-11 shrink-0 rounded-sm object-cover" />
      <div className="min-w-0">
        <p className="truncate text-body-sm font-semibold">{name(MY_RESTAURANT)}</p>
        <p className="flex items-center gap-2 text-label text-white/60">
          <Rating value={MY_RESTAURANT.rating} className="text-white [&_svg]:size-3.5" />
          <span className="inline-flex items-center gap-1">
            <span className={clsx('size-1.5 rounded-full', shop.is_open ? 'bg-success-600' : 'bg-white/40')} aria-hidden />
            {shop.is_open ? t('partner.open') : t('partner.closed')}
          </span>
        </p>
      </div>
    </div>
  )
}

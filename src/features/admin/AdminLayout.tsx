import { useTranslation } from 'react-i18next'
import { BarChart3, MessageSquareHeart, Bike, CreditCard, LayoutDashboard, LifeBuoy, Megaphone, ReceiptText, Route, Settings, Store, TicketPercent, Users } from 'lucide-react'
import { PanelLayout, type PanelNavItem } from '@/components/layout/PanelLayout'
import { adminOrdersStore, adminRestaurantsStore, needsRider, refundsStore, ridersStore, settlementsStore, ticketsStore } from '@/mocks/admin'
import { adsStore } from '@/mocks/ads'
import { feedbackStore } from '@/features/feedback/feedback'
import { FeedbackAlert } from './AdminFeedbackPage'

export function AdminLayout() {
  const flagged = adminOrdersStore.useStore((l) => l.filter((o) => o.flag).length)
  const unassigned = adminOrdersStore.useStore((l) => l.filter(needsRider).length)
  const pendingPartners = adminRestaurantsStore.useStore((l) => l.filter((r) => r.status === 'pending').length)
  const pendingRiders = ridersStore.useStore((l) => l.filter((r) => !r.verified).length)
  const pendingMoney = settlementsStore.useStore((l) => l.filter((s) => s.status === 'pending').length) + refundsStore.useStore((l) => l.filter((r) => r.status === 'requested').length)
  const openTickets = ticketsStore.useStore((l) => l.filter((x) => x.status === 'open').length)
  const newFeedback = feedbackStore.useStore((l) => l.filter((f) => f.status === 'new').length)
  const pendingAds = adsStore.useStore((l) => l.filter((c) => c.status === 'pending_review').length)

  const nav: PanelNavItem[] = [
    { to: '/admin', labelKey: 'panel.dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', labelKey: 'panel.orders', icon: ReceiptText, badge: flagged, groupKey: 'admin.groupOps' },
    { to: '/admin/dispatch', labelKey: 'panel.dispatch', icon: Route, badge: unassigned },
    { to: '/admin/support', labelKey: 'panel.support', icon: LifeBuoy, badge: openTickets },
    { to: '/admin/feedback', labelKey: 'panel.feedback', icon: MessageSquareHeart, badge: newFeedback },
    { to: '/admin/restaurants', labelKey: 'panel.restaurants', icon: Store, badge: pendingPartners, groupKey: 'admin.groupPeople' },
    { to: '/admin/riders', labelKey: 'panel.riders', icon: Bike, badge: pendingRiders },
    { to: '/admin/customers', labelKey: 'panel.customers', icon: Users },
    { to: '/admin/payments', labelKey: 'panel.payments', icon: CreditCard, badge: pendingMoney, groupKey: 'admin.groupMoney' },
    { to: '/admin/coupons', labelKey: 'panel.coupons', icon: TicketPercent },
    { to: '/admin/ads', labelKey: 'panel.ads', icon: Megaphone, badge: pendingAds },
    { to: '/admin/reports', labelKey: 'panel.reports', icon: BarChart3 },
    { to: '/admin/settings', labelKey: 'panel.settings', icon: Settings, groupKey: 'admin.groupSystem' },
  ]

  return (
    <>
      <PanelLayout variant="admin" titleKey="panel.adminTitle" nav={nav} headerExtra={<LivePill />} sidebarFooter={<SystemCard />} />
      <FeedbackAlert />
    </>
  )
}

function LivePill() {
  const { t } = useTranslation()
  const active = adminOrdersStore.useStore((l) => l.filter((o) => ['pending', 'accepted', 'preparing', 'ready_for_pickup', 'picked_up'].includes(o.status)).length)
  const online = ridersStore.useStore((l) => l.filter((r) => r.status !== 'offline').length)
  return (
    <div className="hidden h-10 items-center gap-3 rounded-pill border border-border bg-surface-0 px-4 text-body-sm md:flex" role="status">
      <span className="relative flex size-2.5" aria-hidden>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-success-600 opacity-60" />
        <span className="relative inline-flex size-2.5 rounded-full bg-success-600" />
      </span>
      <span className="font-semibold">{t('admin.liveOrders', { count: active })}</span>
      <span className="h-4 w-px bg-border" aria-hidden />
      <span className="text-ink-muted">{t('admin.ridersOnline', { count: online })}</span>
    </div>
  )
}

function SystemCard() {
  const { t } = useTranslation()
  return (
    <div className="rounded-md bg-white/5 p-3">
      <p className="flex items-center gap-2 text-body-sm font-semibold">
        <span className="size-2 rounded-full bg-success-600" aria-hidden />
        {t('admin.systemsOk')}
      </p>
      <p className="mt-0.5 text-label text-white/55">{t('admin.systemsMeta')}</p>
    </div>
  )
}

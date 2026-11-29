import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Compass, House, ReceiptText, ShoppingBag, User } from 'lucide-react'
import { Avatar } from '@/components/ui/primitives'
import { useSession } from '@/features/auth/session'

/** Index of the tab that matches the current page (2 is the cart button, never active); -1 means none. */
function activeIndex(pathname: string, signedIn: boolean) {
  if (pathname === '/') return 0
  if (pathname === '/restaurants' || pathname === '/shops') return 1
  if (pathname.startsWith('/orders')) return 3
  if (pathname === '/account' || (!signedIn && pathname === '/login')) return 4
  return -1
}

/**
 * Floating glass tab bar for phones (hidden from md up). The cart sits in a raised
 * centre button; a soft pill slides behind whichever tab is active.
 */
export function MobileTabBar({ count, bump, onCart, strip }: { count: number; bump: number; onCart: () => void; strip?: ReactNode }) {
  const { t, i18n } = useTranslation()
  const user = useSession()
  const { pathname } = useLocation()
  const idx = activeIndex(pathname, !!user)
  const dir = i18n.dir() === 'rtl' ? -1 : 1

  const tabs = [
    { to: '/', label: t('nav.tabHome'), icon: House },
    { to: '/restaurants', label: t('nav.tabExplore'), icon: Compass },
    null,
    { to: '/orders', label: t('nav.tabOrders'), icon: ReceiptText },
    { to: user ? '/account' : '/login', label: user ? t('nav.tabAccount') : t('nav.signIn'), icon: User },
  ]

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 animate-tabbar px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      {strip}
      <nav aria-label={t('nav.tabs')} className="qz-tabbar relative grid h-16 grid-cols-5 items-stretch rounded-[22px]">
        {/* Sliding highlight behind the active tab */}
        <span
          aria-hidden
          className={clsx(
            'pointer-events-none absolute inset-y-2 start-0 flex w-1/5 justify-center transition-[transform,opacity] duration-500 ease-spring',
            idx < 0 ? 'opacity-0' : 'opacity-100',
          )}
          style={{ transform: `translateX(${Math.max(idx, 0) * 100 * dir}%)` }}
        >
          <span className="h-full w-[78%] rounded-2xl bg-brand-50 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--qz-brand-600)_14%,transparent)]" />
        </span>

        {tabs.map((tab, i) =>
          tab === null ? (
            <div key="cart" className="relative flex justify-center">
              <button
                type="button"
                onClick={onCart}
                aria-label={t('cart.open', { count })}
                className="qz-shine absolute -top-6 grid size-[60px] place-items-center overflow-hidden rounded-full bg-brand-600 bg-gradient-brand text-white shadow-glow ring-[5px] ring-surface-0 transition-transform duration-200 active:scale-90"
              >
                <ShoppingBag key={`bag-${bump}`} className={clsx('size-6', bump > 0 && 'animate-wiggle')} aria-hidden />
                {count > 0 && (
                  <span
                    key={bump}
                    className="absolute end-2.5 top-2.5 grid h-5 min-w-5 animate-bump place-items-center rounded-pill bg-saffron-500 bg-gradient-saffron px-1 text-[11px] font-bold text-navy-900 ring-2 ring-brand-600 tabular"
                  >
                    {count}
                  </span>
                )}
              </button>
              <span className="mt-auto pb-2 text-[11px] font-semibold text-ink-muted">{t('nav.tabCart')}</span>
            </div>
          ) : (
            <Link
              key={tab.to + i}
              to={tab.to}
              aria-current={idx === i ? 'page' : undefined}
              className={clsx(
                'relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors duration-200 active:scale-95',
                idx === i ? 'text-brand-600' : 'text-ink-muted',
              )}
            >
              {i === 4 && user ? (
                <span key={String(idx === i)} className={clsx('rounded-full ring-2 transition-colors', idx === i ? 'animate-icon-pop ring-brand-600' : 'ring-transparent')}>
                  <Avatar src={user.avatar_url} name={user.name} size={24} />
                </span>
              ) : (
                <tab.icon key={String(idx === i)} className={clsx('size-[22px]', idx === i && 'animate-icon-pop')} strokeWidth={idx === i ? 2.4 : 2} aria-hidden />
              )}
              <span className="max-w-full truncate px-1">{tab.label}</span>
            </Link>
          ),
        )}
      </nav>
    </div>
  )
}

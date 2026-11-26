import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Banknote, Bike, ChefHat, ChevronDown, LayoutDashboard, LogOut, MapPin, ReceiptText, ShoppingBag, ShoppingBasket, User } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { Avatar } from '@/components/ui/primitives'
import { Modal } from '@/components/ui/Modal'
import { cartCount, cartSubtotal, useCart } from '@/features/cart/cart'
import { formatPKR, useLocalName } from '@/lib/format'
import { CartPanel } from '@/features/cart/CartPanel'
import { homeFor, logout, useSession } from '@/features/auth/session'
import { addressesStore } from '@/mocks/api'
import { ChatAssistant } from '@/features/assistant/ChatAssistant'
import { LanguageToggle, ThemeToggle } from './Toggles'

export interface StorefrontContext {
  openCart: () => void
}

const navLink = ({ isActive }: { isActive: boolean }) =>
  clsx('relative px-3 py-2 text-body-sm font-semibold', isActive ? 'text-brand-600 after:absolute after:inset-x-3 after:-bottom-[17px] after:h-[3px] after:rounded-pill after:bg-brand-600' : 'text-ink-muted hover:text-ink')

export function StorefrontLayout() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()
  const cart = useCart()
  const count = cartCount(cart)
  const name = useLocalName()
  const user = useSession()
  const [cartOpen, setCartOpen] = useState(false)
  const address = addressesStore.useStore((l) => l.find((a) => a.is_default) ?? l[0])
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [bump, setBump] = useState(0)
  const lastCount = useRef(count)

  useEffect(() => {
    setCartOpen(false)
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Re-key the cart badge when items are added so it plays the bump animation.
  useEffect(() => {
    if (count > lastCount.current) setBump((b) => b + 1)
    lastCount.current = count
  }, [count])

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface-0 focus:p-3">
        {t('nav.skip')}
      </a>

      <header
        className={clsx(
          'sticky top-0 z-40 border-b transition-[box-shadow,background-color,border-color] duration-300',
          scrolled ? 'border-transparent bg-surface-0/85 shadow-card backdrop-blur-md' : 'border-border bg-surface-0',
        )}
      >
        <div className="container-page flex h-[72px] items-center gap-1 sm:gap-2">
          <Link to="/" className="shrink-0" aria-label={t('nav.home')}>
            <span className="hidden sm:block">
              <Logo size={58} />
            </span>
            <span className="block sm:hidden">
              <Logo size={40} showWordmark={false} />
            </span>
          </Link>
          {address && (
            <Link
              to={user ? '/account?tab=addresses' : '/login'}
              className="ms-4 hidden min-w-0 items-center gap-2 rounded-pill px-3 py-2 text-body-sm hover:bg-surface-100 lg:inline-flex"
            >
              <MapPin className="size-5 shrink-0 text-brand-600" aria-hidden />
              <span className="min-w-0 leading-tight">
                <span className="block text-label text-ink-muted">{t('home.deliverTo')}</span>
                <span className="block max-w-52 truncate font-semibold">
                  {address.label} · {address.area}
                </span>
              </span>
              <ChevronDown className="size-4 shrink-0 text-ink-muted" aria-hidden />
            </Link>
          )}
          <nav className="ms-auto hidden items-center gap-1 md:flex" aria-label="Main">
            <NavLink to="/" end className={navLink}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/restaurants" className={navLink}>
              {t('nav.restaurants')}
            </NavLink>
            <NavLink to="/shops" className={navLink}>
              {t('nav.shops')}
            </NavLink>
            {user && (
              <NavLink to="/orders" className={navLink}>
                {t('nav.orders')}
              </NavLink>
            )}
          </nav>
          <span className="ms-auto md:ms-2" />
          <LanguageToggle />
          <ThemeToggle />
          {user ? (
            <UserMenu />
          ) : (
            <>
              <Link
                to="/login"
                state={{ from: location.pathname }}
                className="ms-1 inline-flex h-10 shrink-0 items-center rounded-md border border-ink px-3 text-body-sm font-semibold whitespace-nowrap hover:bg-surface-100 sm:px-4"
              >
                {t('nav.signIn')}
              </Link>
              <Link
                to="/register"
                className="ms-1 hidden h-10 shrink-0 items-center rounded-md bg-brand-600 px-4 text-body-sm font-semibold whitespace-nowrap text-ink-inverse hover:bg-brand-700 sm:inline-flex"
              >
                {t('nav.signUp')}
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={t('cart.open', { count })}
            className="relative ms-1 inline-flex size-10 items-center justify-center rounded-pill text-ink transition-transform hover:bg-surface-100 active:scale-90"
          >
            <ShoppingBag key={`bag-${bump}`} className={clsx('size-6', bump > 0 && 'animate-wiggle')} />
            {count > 0 && (
              <span
                key={bump}
                className="absolute -end-0.5 -top-0.5 grid h-5 min-w-5 animate-bump place-items-center rounded-pill bg-saffron-500 px-1 text-[11px] font-bold text-navy-900 tabular"
              >
                {count}
              </span>
            )}
          </button>
        </div>
        {VERTICAL_PAGES.includes(location.pathname) && <VerticalTabs />}
      </header>

      <main id="main" key={location.pathname} className="animate-page flex-1 bg-surface-0">
        <Outlet context={{ openCart: () => setCartOpen(true) } satisfies StorefrontContext} />
      </main>

      {/* Mobile: keep an unfinished cart one tap away while browsing (restaurant pages have their own bar). */}
      {count > 0 && cart.restaurant && (location.pathname === '/' || location.pathname === '/restaurants') && (
        <>
          <div className="h-24 md:hidden" aria-hidden />
          <div className="fixed inset-x-0 bottom-0 z-40 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
            <button type="button" onClick={() => setCartOpen(true)} className="flex h-14 w-full items-center gap-3 rounded-pill bg-brand-600 px-5 text-ink-inverse shadow-raised">
              <span className="grid size-8 place-items-center rounded-full bg-white/20 text-body-sm font-bold tabular">{count}</span>
              <span className="min-w-0 flex-1 text-start">
                <span className="block leading-tight font-semibold">{t('cart.view')}</span>
                <span className="block truncate text-label opacity-80">{name(cart.restaurant)}</span>
              </span>
              <span className="font-bold tabular">{formatPKR(cartSubtotal(cart))}</span>
            </button>
          </div>
        </>
      )}

      <footer className="border-t border-border bg-surface-50">
        <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <Logo size={68} />
            <p className="max-w-xs text-body-sm text-ink-muted">{t('footer.tagline')}</p>
            <p className="inline-flex items-center gap-2 rounded-pill bg-success-50 px-3 py-1.5 text-label font-semibold text-success-600">
              <Banknote className="size-4" aria-hidden />
              {t('footer.cod')}
            </p>
          </div>
          <FooterCol title={t('footer.explore')}>
            <Link to="/restaurants">{t('nav.restaurants')}</Link>
            <Link to="/restaurants?cuisine=biryani">Biryani</Link>
            <Link to="/restaurants?cuisine=bbq">BBQ</Link>
            <Link to="/orders">{t('nav.orders')}</Link>
          </FooterCol>
          <FooterCol title={t('footer.partnerTitle')}>
            <Link to="/partner" aria-label={t('nav.partner')} className="!block w-fit">
              <Logo variant="partner" size={36} />
            </Link>
            <span className="text-ink-muted">{t('footer.partnerLead')}</span>
            <Link to="/partner" className="font-semibold !text-brand-600">
              {t('nav.partner')} →
            </Link>
            <Link to="/restaurant/login">{t('auth.partnerLogin')}</Link>
          </FooterCol>
          <FooterCol title={t('footer.riderTitle')}>
            <Link to="/rider" aria-label={t('nav.rider')} className="!block w-fit">
              <Logo variant="rider" size={46} />
            </Link>
            <span className="text-ink-muted">{t('footer.riderLead')}</span>
            <Link to="/rider" className="font-semibold !text-brand-600">
              {t('nav.rider')} →
            </Link>
          </FooterCol>
        </div>
        <div className="border-t border-border">
          <p className="container-page py-5 text-label text-ink-muted">
            © {year} Quick Zaika. {t('footer.rights')}
          </p>
        </div>
      </footer>

      <ChatAssistant lifted={count > 0 && (location.pathname === '/' || location.pathname === '/restaurants' || location.pathname.startsWith('/r/'))} />

      <Modal open={cartOpen} onClose={() => setCartOpen(false)} title={t('cart.title')} side>
        <CartPanel onNavigate={() => setCartOpen(false)} />
      </Modal>
    </div>
  )
}

const VERTICAL_PAGES = ['/', '/restaurants', '/shops']

/** Service switcher under the header: food delivery, pick-up, grocery & shops, home chefs. */
function VerticalTabs() {
  const { t } = useTranslation()
  const { pathname, search } = useLocation()
  const q = new URLSearchParams(search)
  const tabs = [
    { to: '/restaurants', label: t('vertical.delivery'), icon: Bike, active: pathname === '/' || (pathname === '/restaurants' && !q.get('pickup') && !q.get('chef')) },
    { to: '/restaurants?pickup=1', label: t('vertical.pickup'), icon: ShoppingBag, active: pathname === '/restaurants' && !!q.get('pickup') },
    { to: '/shops', label: t('vertical.shops'), icon: ShoppingBasket, active: pathname === '/shops', isNew: true },
    { to: '/restaurants?chef=1', label: t('vertical.chefs'), icon: ChefHat, active: pathname === '/restaurants' && !!q.get('chef') },
  ]
  return (
    <nav aria-label={t('vertical.label')} className="border-t border-border">
      <ul className="container-page flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(({ to, label, icon: I, active, isNew }) => (
          <li key={to} className="shrink-0">
            <Link
              to={to}
              aria-current={active ? 'page' : undefined}
              className={clsx(
                'relative flex h-12 items-center gap-2 px-3 text-body-sm font-semibold whitespace-nowrap transition-colors sm:px-4',
                active ? 'text-brand-600 after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t-pill after:bg-brand-600' : 'text-ink-muted hover:text-ink',
              )}
            >
              <I className="size-[18px]" aria-hidden />
              {label}
              {isNew && <span className="rounded-pill bg-saffron-500 px-1.5 text-[10px] leading-4 font-bold text-navy-900 uppercase">{t('vertical.new')}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-body font-bold">{title}</h2>
      <div className="mt-3 flex flex-col gap-2.5 text-body-sm [&_a]:text-ink [&_a:hover]:text-brand-600">{children}</div>
    </div>
  )
}

function UserMenu() {
  const { t } = useTranslation()
  const user = useSession()!
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const location = useLocation()

  useEffect(() => setOpen(false), [location])
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const item = 'flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-body-sm font-semibold hover:bg-surface-100'
  const panel = homeFor(user.role)

  return (
    <div ref={ref} className="relative ms-1">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" aria-label={t('account.title')} className="rounded-full">
        <Avatar src={user.avatar_url} name={user.name} size={38} />
      </button>
      {open && (
        <div role="menu" className="absolute end-0 top-12 w-60 rounded-md border border-border bg-surface-0 p-1.5 shadow-raised">
          <div className="border-b border-border px-3 py-2.5">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-label text-ink-muted">{user.email}</p>
          </div>
          {panel !== '/' && (
            <Link role="menuitem" to={panel} className={item}>
              <LayoutDashboard className="size-4" aria-hidden />
              {t('account.panel')}
            </Link>
          )}
          <Link role="menuitem" to="/orders" className={item}>
            <ReceiptText className="size-4" aria-hidden />
            {t('nav.orders')}
          </Link>
          <Link role="menuitem" to="/account" className={item}>
            <User className="size-4" aria-hidden />
            {t('account.title')}
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              logout()
              navigate('/')
            }}
            className={clsx(item, 'text-danger-600')}
          >
            <LogOut className="size-4" aria-hidden />
            {t('auth.logout')}
          </button>
        </div>
      )}
    </div>
  )
}

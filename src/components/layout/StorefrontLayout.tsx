import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { ArrowUp, Banknote, Code2, MessageSquareHeart, ShieldCheck, Bike, ChefHat, ChevronDown, LayoutDashboard, LogOut, MapPin, ReceiptText, ShoppingBag, ShoppingBasket, User } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { Avatar } from '@/components/ui/primitives'
import { Modal } from '@/components/ui/Modal'
import { cartCount, cartSubtotal, useCart } from '@/features/cart/cart'
import { formatPKR, useLocalName } from '@/lib/format'
import { CartPanel } from '@/features/cart/CartPanel'
import { homeFor, logout, useSession } from '@/features/auth/session'
import { addressesStore } from '@/mocks/api'
import { ChatAssistant } from '@/features/assistant/ChatAssistant'
import { WelcomeIntro } from '@/features/welcome/WelcomeIntro'
import { InstallPrompt } from '@/features/pwa/InstallPrompt'
import { FeedbackDialog } from '@/features/feedback/FeedbackDialog'
import { MobileTabBar } from './MobileTabBar'
import { LanguageToggle, ThemeToggle } from './Toggles'

export interface StorefrontContext {
  openCart: () => void
}

const navLink = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'relative rounded-pill px-3.5 py-2 text-body-sm font-semibold transition-colors duration-200',
    isActive ? 'bg-brand-50 text-brand-600' : 'text-ink-muted hover:bg-surface-100 hover:text-ink',
  )

export function StorefrontLayout() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()
  const cart = useCart()
  const count = cartCount(cart)
  const name = useLocalName()
  const user = useSession()
  const [cartOpen, setCartOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const address = addressesStore.useStore((l) => l.find((a) => a.is_default) ?? l[0])
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [farDown, setFarDown] = useState(false)
  const progress = useRef<HTMLDivElement>(null)
  const [bump, setBump] = useState(0)
  const lastCount = useRef(count)
  const tabs = !NO_TABS.some((p) => location.pathname === p || location.pathname.startsWith(`${p}/`))
  // Unfinished cart summary above the tab bar while browsing (restaurant pages have their own bar).
  const strip = tabs && count > 0 && !!cart.restaurant && ['/', '/restaurants', '/shops'].includes(location.pathname)

  useEffect(() => {
    setCartOpen(false)
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        setScrolled(y > 8)
        setFarDown(y > 900)
        const max = document.documentElement.scrollHeight - window.innerHeight
        progress.current?.style.setProperty('transform', `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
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
          scrolled ? 'qz-glass border-transparent shadow-card' : 'border-border bg-surface-0',
        )}
      >
        <div
          ref={progress}
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-brand-600 via-brand-600 to-saffron-500 transition-transform duration-150 ease-out rtl:origin-right rtl:bg-gradient-to-l"
          style={{ transform: 'scaleX(0)' }}
          aria-hidden
        />
        <div className="container-page flex h-[72px] items-center gap-1 sm:gap-2">
          <Link to="/" className="shrink-0 transition-transform duration-300 ease-out-soft hover:scale-[1.03] active:scale-95" aria-label={t('nav.home')}>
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
              className="group ms-4 hidden min-w-0 items-center gap-2 rounded-pill border border-transparent px-3 py-1.5 text-body-sm transition-colors hover:border-border hover:bg-surface-50 lg:inline-flex"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition-transform duration-300 ease-spring group-hover:-translate-y-0.5">
                <MapPin className="size-4" aria-hidden />
              </span>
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
            <UserMenu onFeedback={() => setFeedbackOpen(true)} />
          ) : (
            <>
              <Link
                to="/login"
                state={{ from: location.pathname }}
                className="ms-1 inline-flex h-10 shrink-0 items-center rounded-pill border border-border-strong px-3 text-body-sm font-semibold whitespace-nowrap transition-colors hover:border-brand-600 hover:text-brand-600 sm:px-4"
              >
                {t('nav.signIn')}
              </Link>
              <Link
                to="/register"
                className="qz-shine relative ms-1 hidden h-10 shrink-0 items-center overflow-hidden rounded-pill bg-brand-600 bg-gradient-brand px-4 text-body-sm font-semibold whitespace-nowrap text-white shadow-[0_4px_14px_-6px_rgb(40_102_255/0.6)] transition-[transform,box-shadow] duration-200 hover:-translate-y-px hover:shadow-glow active:scale-95 sm:inline-flex"
              >
                {t('nav.signUp')}
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={t('cart.open', { count })}
            className={clsx(
              'relative ms-1 size-10 items-center justify-center rounded-pill transition-[transform,background-color,color] duration-200 active:scale-90',
              tabs ? 'hidden md:inline-flex' : 'inline-flex',
              count > 0 ? 'bg-brand-50 text-brand-600 hover:bg-brand-100' : 'text-ink hover:bg-surface-100',
            )}
          >
            <ShoppingBag key={`bag-${bump}`} className={clsx('size-6', bump > 0 && 'animate-wiggle')} />
            {count > 0 && (
              <span
                key={bump}
                className="absolute -end-1 -top-1 grid h-5 min-w-5 animate-bump place-items-center rounded-pill bg-saffron-500 bg-gradient-saffron px-1 text-[11px] font-bold text-navy-900 shadow-glow-saffron ring-2 ring-surface-0 tabular"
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

      <footer className="relative border-t border-border bg-surface-50">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-600/50 to-transparent" aria-hidden />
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
            <button type="button" onClick={() => setFeedbackOpen(true)} className="inline-flex items-center gap-1.5 font-semibold text-brand-600 transition-transform duration-200 hover:translate-x-1 rtl:hover:-translate-x-1">
              <MessageSquareHeart className="size-4" aria-hidden />
              {t('feedback.button')}
            </button>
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
          <div className="container-page grid grid-cols-[minmax(0,1fr)] items-center gap-6 py-6 text-center lg:grid-cols-[1fr_auto_1fr] lg:text-start">
            {/* Left: brand + copyright */}
            <div className="space-y-1 lg:pe-8">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-brand-600 uppercase">
                <span className="size-1.5 rounded-full bg-brand-600" aria-hidden />
                Quick Zaika
              </p>
              <p className="text-body-sm font-semibold text-ink">
                © {year} Quick Zaika. {t('footer.rights')}
              </p>
              <p className="text-label text-ink-muted">{t('footer.platform')}</p>
            </div>

            {/* Centre: development team card */}
            <div className="relative mx-auto max-w-full lg:before:absolute lg:before:inset-y-3 lg:before:-start-8 lg:before:w-px lg:before:bg-border lg:after:absolute lg:after:inset-y-3 lg:after:-end-8 lg:after:w-px lg:after:bg-border">
              <div className="rounded-lg border border-border bg-surface-0 px-4 pt-2.5 pb-3 shadow-card">
                <p className="flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-ink-muted uppercase">
                  <Code2 className="size-3.5 text-brand-600" aria-hidden />
                  {t('footer.developedBy')}
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  {DEV_TEAM.map((m) => {
                    const initials = m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')
                    const inner = (
                      <>
                        <span className="grid size-7 place-items-center rounded-md bg-brand-600 text-[11px] font-bold text-white">{initials}</span>
                        <span className="text-body-sm font-bold text-ink">{m.name}</span>
                      </>
                    )
                    const cls = 'inline-flex items-center gap-2 rounded-md border border-border bg-surface-50 py-1.5 ps-1.5 pe-3 transition-colors'
                    return m.href ? (
                      <a key={m.name} href={m.href} target="_blank" rel="noopener noreferrer" className={clsx(cls, 'hover:border-brand-600 hover:bg-brand-50')}>
                        {inner}
                      </a>
                    ) : (
                      <span key={m.name} className={cls}>
                        {inner}
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Right: supervisor */}
            <div className="flex flex-col items-center gap-1.5 lg:items-end lg:ps-8">
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-ink-muted uppercase">
                <ShieldCheck className="size-3.5 text-brand-600" aria-hidden />
                {t('footer.supervisedBy')}
              </p>
              <a
                href="https://weconnectinovativesolutions.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="We Connect Innovative Solutions"
                className="inline-flex items-center rounded-lg border border-border bg-surface-0 px-3 py-1.5 shadow-card transition-colors hover:border-brand-600"
              >
                <img src="/brand/weconnect-logo.png" alt="We Connect Innovative Solutions" width={175} height={53} className="h-10 w-auto" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={t('nav.backToTop')}
        tabIndex={farDown ? 0 : -1}
        aria-hidden={!farDown}
        className={clsx(
          'fixed start-6 bottom-6 z-40 hidden size-12 place-items-center rounded-full border border-border bg-surface-0 text-brand-600 shadow-raised transition-[opacity,transform,box-shadow] duration-300 ease-out-soft hover:-translate-y-1 hover:shadow-glow md:grid',
          farDown ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
        )}
      >
        <ArrowUp className="size-5" aria-hidden />
      </button>

      {/* Phones: room under the footer so the floating tab bar never covers content. */}
      {tabs && <div className={clsx('md:hidden', strip ? 'h-[156px]' : 'h-24')} aria-hidden />}
      {tabs && (
        <MobileTabBar
          count={count}
          bump={bump}
          onCart={() => setCartOpen(true)}
          strip={
            strip && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="qz-shine relative mb-2 flex h-12 w-full animate-sheet items-center gap-3 overflow-hidden rounded-pill bg-navy-900 ps-2 pe-4 text-white shadow-raised transition-transform active:scale-[0.98] dark:bg-brand-600 dark:bg-gradient-brand"
              >
                <span key={bump} className="grid size-8 animate-bump place-items-center rounded-full bg-saffron-500 bg-gradient-saffron text-body-sm font-bold text-navy-900 tabular">{count}</span>
                <span className="min-w-0 flex-1 truncate text-start text-body-sm">
                  <span className="font-semibold">{t('cart.view')}</span>
                  <span className="opacity-70"> · {name(cart.restaurant!)}</span>
                </span>
                <span className="text-body-sm font-bold tabular">{formatPKR(cartSubtotal(cart))}</span>
              </button>
            )
          }
        />
      )}

      <WelcomeIntro />
      <InstallPrompt />
      <FeedbackDialog open={feedbackOpen} onClose={() => setFeedbackOpen(false)} role="customer" />

      <ChatAssistant
        mobileBottom={
          tabs
            ? strip
              ? 172
              : 112
            : count > 0 && location.pathname.startsWith('/r/')
              ? 96
              : 16
        }
      />

      <Modal open={cartOpen} onClose={() => setCartOpen(false)} title={t('cart.title')} side>
        <CartPanel onNavigate={() => setCartOpen(false)} />
      </Modal>
    </div>
  )
}

/** Footer credits. Add `href` to a member to make their name a link. */
const DEV_TEAM: { name: string; href?: string }[] = [
  { name: 'Muhammad Abdullah', href: 'https://9digitalsolutions.online' },
  { name: 'Shahryar Khan', href: 'https://www.linkedin.com/in/shehryar-khan-3aab4b3b7' },
]

const VERTICAL_PAGES = ['/', '/restaurants', '/shops']
// Pages with their own bottom bar or a focused task: no tab bar there.
const NO_TABS = ['/r', '/checkout', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email']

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
                'group relative flex h-12 items-center gap-2 px-3 text-body-sm font-semibold whitespace-nowrap transition-colors sm:px-4',
                'after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t-pill after:bg-brand-600 after:transition-transform after:duration-300 after:ease-out-soft',
                active ? 'text-brand-600 after:scale-x-100' : 'text-ink-muted after:scale-x-0 hover:text-ink hover:after:scale-x-50',
              )}
            >
              <I className="size-[18px] transition-transform duration-300 ease-spring group-hover:-translate-y-0.5 group-hover:scale-110" aria-hidden />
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
      <div className="mt-3 flex flex-col items-start gap-2.5 text-body-sm [&_a]:text-ink [&_a]:transition-[color,transform] [&_a]:duration-200 [&_a:hover]:translate-x-1 [&_a:hover]:text-brand-600 rtl:[&_a:hover]:-translate-x-1">{children}</div>
    </div>
  )
}

function UserMenu({ onFeedback }: { onFeedback: () => void }) {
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

  const item =
    'flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-body-sm font-semibold transition-[background-color,padding] duration-200 hover:bg-surface-100 hover:ps-4 [&>svg]:text-ink-muted'
  const panel = homeFor(user.role)

  return (
    <div ref={ref} className="relative ms-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('account.title')}
        className={clsx('rounded-full ring-2 ring-offset-2 ring-offset-surface-0 transition-[box-shadow] duration-200 hover:ring-brand-600/50', open ? 'ring-brand-600' : 'ring-transparent')}
      >
        <Avatar src={user.avatar_url} name={user.name} size={38} />
      </button>
      {open && (
        <div role="menu" className="absolute end-0 top-12 w-60 animate-menu rounded-lg border border-border bg-surface-0 p-1.5 shadow-raised">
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
              setOpen(false)
              onFeedback()
            }}
            className={item}
          >
            <MessageSquareHeart className="size-4" aria-hidden />
            {t('feedback.button')}
          </button>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              logout()
              navigate('/')
            }}
            className={clsx(item, 'text-danger-600 hover:bg-danger-50 [&>svg]:!text-danger-600')}
          >
            <LogOut className="size-4" aria-hidden />
            {t('auth.logout')}
          </button>
        </div>
      )}
    </div>
  )
}

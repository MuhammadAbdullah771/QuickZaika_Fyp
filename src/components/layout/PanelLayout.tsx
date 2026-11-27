import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, matchPath, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { ExternalLink, LogOut, Menu, X, type LucideIcon } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { Avatar } from '@/components/ui/primitives'
import { logout, useSession } from '@/features/auth/session'
import { LanguageToggle, ThemeToggle } from './Toggles'

export interface PanelNavItem {
  to: string
  labelKey: string
  icon: LucideIcon
  end?: boolean
  /** Count bubble, e.g. new orders waiting. */
  badge?: number
  /** Small heading printed above this item to group the nav. */
  groupKey?: string
}

interface PanelLayoutProps {
  variant: 'partner' | 'admin'
  titleKey: string
  nav: PanelNavItem[]
  /** Controls placed in the top bar before the toggles (e.g. the open/closed switch). */
  headerExtra?: ReactNode
  /** Card at the bottom of the sidebar (restaurant identity, environment...). */
  sidebarFooter?: ReactNode
}

/**
 * Shared shell for the restaurant (partner) and admin panels.
 * Phones: top bar plus slide-over drawer. Laptops (lg) and up: fixed navy sidebar.
 */
export function PanelLayout({ variant, titleKey, nav, headerExtra, sidebarFooter }: PanelLayoutProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  const current = nav.find((n) => matchPath({ path: n.to, end: !!n.end }, location.pathname))

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900 bg-[radial-gradient(120%_60%_at_0%_0%,rgb(40_102_255/0.28),transparent_60%),radial-gradient(80%_40%_at_100%_100%,rgb(255_159_28/0.1),transparent_70%)] text-white">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Link to={nav[0]!.to} aria-label={t(titleKey)}>
          <Logo variant={variant === 'admin' ? 'customer' : 'partner'} size={30} inverse />
        </Link>
        {variant === 'admin' && (
          <span className="rounded-sm bg-white/10 px-1.5 py-0.5 text-label font-semibold uppercase tracking-[0.06em] text-white/80">Admin</span>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label={t(titleKey)}>
        {nav.map((item) => (
          <div key={item.to}>
            {item.groupKey && <p className="mt-5 mb-1.5 px-3 text-label font-semibold uppercase tracking-[0.08em] text-white/40">{t(item.groupKey)}</p>}
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                clsx(
                  'group relative mt-0.5 flex items-center gap-3 rounded-md px-3 py-2.5 text-body-sm font-semibold transition-[background-color,color,padding] duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-white/15 to-white/[0.03] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] rtl:bg-gradient-to-l'
                    : 'text-white/65 hover:bg-white/5 hover:ps-4 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute inset-y-2 start-0 w-1 animate-[qz-grow-y_0.3s_var(--qz-ease-out)_both] rounded-pill bg-saffron-500 shadow-[0_0_12px_rgb(255_159_28/0.8)]" aria-hidden />}
                  <item.icon
                    className={clsx('size-[18px] shrink-0 transition-[color,transform] duration-300 ease-spring group-hover:scale-110', isActive ? 'text-saffron-500' : 'text-white/50 group-hover:text-white/80')}
                    aria-hidden
                  />
                  <span className="me-auto truncate">{t(item.labelKey)}</span>
                  {!!item.badge && (
                    <span className="grid h-5 min-w-5 animate-pulse-ring place-items-center rounded-pill bg-saffron-500 px-1.5 text-[11px] font-bold text-navy-900 tabular">{item.badge}</span>
                  )}
                </>
              )}
            </NavLink>
          </div>
        ))}
      </nav>
      {sidebarFooter && <div className="shrink-0 border-t border-white/10 p-3">{sidebarFooter}</div>}
    </div>
  )

  return (
    <div className="min-h-dvh bg-surface-50 lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:bg-[linear-gradient(to_right,var(--color-navy-900)_264px,var(--color-surface-50)_264px)] rtl:lg:bg-[linear-gradient(to_left,var(--color-navy-900)_264px,var(--color-surface-50)_264px)]">
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-dvh">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t(titleKey)}>
          <button type="button" className="absolute inset-0 animate-[qz-fade_0.25s_ease-out_both] bg-navy-900/60 backdrop-blur-sm" aria-label={t('nav.close')} onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 start-0 w-[min(288px,86vw)] animate-drawer-start shadow-raised">
            {sidebar}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('nav.close')}
              className="absolute end-3 top-3 grid size-10 place-items-center rounded-md text-white/80 hover:bg-white/10"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-40 border-b border-border bg-surface-0/90 backdrop-blur supports-[backdrop-filter]:bg-surface-0/75">
          <div className="flex h-16 items-center gap-1.5 px-4 sm:gap-2 md:px-6">
            <button
              type="button"
              className="-ms-1 inline-flex size-10 items-center justify-center rounded-md text-ink hover:bg-surface-100 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label={t('nav.menu')}
              aria-expanded={open}
            >
              <Menu className="size-5" />
            </button>
            <div className="me-auto min-w-0">
              <p className="hidden truncate text-label font-semibold uppercase tracking-[0.08em] text-ink-muted sm:block">{t(titleKey)}</p>
              <p className="truncate font-display text-h3 font-bold leading-tight">{t(current?.labelKey ?? titleKey)}</p>
            </div>
            {headerExtra}
            <span className="hidden sm:contents">
              <LanguageToggle />
              <ThemeToggle />
            </span>
            <PanelUserMenu />
          </div>
        </header>
        <main className="flex-1 px-4 py-5 md:px-6 md:py-7">
          <div key={location.pathname} className="mx-auto w-full max-w-[1320px] animate-page">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

function PanelUserMenu() {
  const { t } = useTranslation()
  const user = useSession()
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

  if (!user) return null
  const item = 'flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-body-sm font-semibold hover:bg-surface-100'

  return (
    <div ref={ref} className="relative ms-1">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" aria-label={t('account.title')} className="flex items-center gap-2 rounded-pill">
        <Avatar src={user.avatar_url} name={user.name} size={36} />
      </button>
      {open && (
        <div role="menu" className="absolute end-0 top-12 w-64 animate-menu rounded-lg border border-border bg-surface-0 p-1.5 shadow-raised">
          <div className="border-b border-border px-3 py-2.5">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-label text-ink-muted">{user.email}</p>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2 sm:hidden">
            <LanguageToggle />
            <ThemeToggle />
          </div>
          <Link role="menuitem" to="/" className={item}>
            <ExternalLink className="size-4" aria-hidden />
            {t('panel.viewStore')}
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              navigate(logout(), { replace: true })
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

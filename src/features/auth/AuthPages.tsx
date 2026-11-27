import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { ArrowLeft, BadgeCheck, Check, ChefHat, ClipboardCheck, Eye, EyeOff, KeyRound, LockKeyhole, MailCheck, ShieldCheck, Store, Wallet } from 'lucide-react'
import { Button, buttonClass } from '@/components/ui/Button'
import { Alert, Input, Select } from '@/components/ui/primitives'
import { Logo } from '@/components/ui/Logo'
import { LanguageToggle, ThemeToggle } from '@/components/layout/Toggles'
import { useLocalName } from '@/lib/format'
import { isEmail, isPkMobile, isStrongPassword } from '@/lib/validation'
import { CUISINES } from '@/mocks/data'
import {
  AuthError,
  demoAccountsFor,
  forgotPassword,
  homeFor,
  login,
  loginWithGoogle,
  LOGIN_PATH,
  logout,
  markEmailVerifiedDemo,
  register,
  registerPartner,
  resendVerification,
  resetPassword,
  useSession,
  type Portal,
} from './session'

/* ================================================================ shells */

/** Customer sign-in pages: inside the storefront layout, with a photo side panel on desktop. */
function AuthShell({ title, lead, children, footer }: { title: string; lead?: string; children: ReactNode; footer?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div className="container-page grid min-h-[calc(100dvh-72px)] items-center py-8 lg:py-12">
      <div className="mx-auto grid w-full max-w-md animate-sheet overflow-hidden rounded-xl border border-border bg-surface-0 shadow-[0_40px_80px_-30px_rgb(11_27_77/0.35)] lg:max-w-5xl lg:grid-cols-2">
        <aside className="relative hidden min-h-[620px] overflow-hidden lg:block" aria-hidden>
          <img src="/images/food/cover-biryani.webp" alt="" className="absolute inset-0 size-full scale-110 object-cover motion-safe:animate-[qz-drift_24s_ease-in-out_infinite]" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/45 to-navy-900/5" />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-600/30 to-transparent mix-blend-multiply" />
          <div className="qz-glass absolute start-8 top-8 animate-pop rounded-lg border border-white/50 px-3 py-2 shadow-raised" style={{ '--d': '200ms' } as React.CSSProperties}>
            <Logo size={40} />
          </div>
          <div className="absolute inset-x-8 bottom-8 text-white">
            <p className="animate-rise font-display text-[34px] leading-[40px] font-extrabold tracking-[-0.02em]" style={{ '--d': '250ms' } as React.CSSProperties}>
              {t('home.title')}
            </p>
            <ul className="mt-4 space-y-2 text-body-sm text-white/90">
              {(['perkCod', 'perkFast', 'perkLocal'] as const).map((k, i) => (
                <li
                  key={k}
                  className="flex w-fit animate-rise items-center gap-2 rounded-pill border border-white/15 bg-white/10 py-1 ps-1 pe-3 backdrop-blur-md"
                  style={{ '--d': `${380 + i * 100}ms` } as React.CSSProperties}
                >
                  <span className="grid size-6 place-items-center rounded-full bg-saffron-500 text-navy-900">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                  {t(`home.${k}`)}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="flex animate-rise flex-col justify-center p-6 sm:p-10" style={{ '--d': '120ms' } as React.CSSProperties}>
          <span className="mb-4 block h-1 w-12 rounded-pill bg-gradient-to-r from-brand-600 to-saffron-500 rtl:bg-gradient-to-l" aria-hidden />
          <h1 className="text-h1 font-extrabold tracking-[-0.01em]">{title}</h1>
          {lead && <p className="mt-1 text-body text-ink-muted">{lead}</p>}
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 border-t border-border pt-5 text-center text-body-sm text-ink-muted">{footer}</div>}
        </div>
      </div>
    </div>
  )
}

type StaffPortal = Exclude<Portal, 'customer'>

/** Partner, admin and console sign-in: full-page, outside the storefront. */
function PortalShell({ portal, title, lead, children, footer, wide }: { portal: StaffPortal; title: string; lead?: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const { t } = useTranslation()

  if (portal === 'console')
    return (
      <div className="grid min-h-dvh place-items-center bg-navy-900 px-4 py-10">
        <meta name="robots" content="noindex, nofollow" />
        <div className="w-full max-w-sm">
          <div className="mb-6 flex items-center justify-between">
            <Logo inverse size={36} />
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-white/10 px-3 py-1 text-label font-semibold text-white/80">
              <LockKeyhole className="size-3.5" aria-hidden />
              {t('auth.console.badge')}
            </span>
          </div>
          <div className="animate-sheet rounded-lg bg-surface-0 p-6 shadow-raised sm:p-8">
            <h1 className="text-h2 font-extrabold">{title}</h1>
            {lead && <p className="mt-1 text-body-sm text-ink-muted">{lead}</p>}
            <div className="mt-6">{children}</div>
          </div>
          <p className="mt-5 text-center text-label text-white/50">{t('auth.staffNotice')}</p>
        </div>
      </div>
    )

  const partner = portal === 'restaurant'
  const perks = partner
    ? [
        [ClipboardCheck, 'auth.partner.perk1'],
        [Wallet, 'auth.partner.perk2'],
        [ChefHat, 'auth.partner.perk3'],
      ]
    : [
        [ShieldCheck, 'auth.admin.perk1'],
        [ClipboardCheck, 'auth.admin.perk2'],
        [Store, 'auth.admin.perk3'],
      ]

  return (
    <div className="grid min-h-dvh bg-surface-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-navy-900 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col" aria-hidden>
        {partner ? (
          <>
            <img src="/images/food/cover-bbq.webp" alt="" className="absolute inset-0 size-full scale-110 object-cover opacity-55 motion-safe:animate-[qz-drift_24s_ease-in-out_infinite]" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/70 to-navy-900/20" />
          </>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(91,140,255,0.35),transparent_45%),linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:auto,32px_32px,32px_32px]" />
        )}
        <div className="relative flex flex-1 flex-col p-10 xl:p-14">
          <Logo variant={partner ? 'partner' : 'customer'} inverse size={44} />
          <div className="mt-auto">
            <p className="text-label font-semibold tracking-[0.08em] text-saffron-500 uppercase">{t(partner ? 'auth.partner.eyebrow' : 'auth.admin.eyebrow')}</p>
            <p className="mt-3 max-w-md animate-rise font-display text-[36px] leading-[44px] font-extrabold tracking-[-0.02em]" style={{ '--d': '120ms' } as React.CSSProperties}>
              {t(partner ? 'auth.partner.asideTitle' : 'auth.admin.asideTitle')}
            </p>
            <ul className="mt-6 space-y-3">
              {perks.map(([Icon, key], i) => {
                const I = Icon as typeof Check
                return (
                  <li key={key as string} className="flex animate-rise items-center gap-3 text-body text-white/85" style={{ '--d': `${260 + i * 100}ms` } as React.CSSProperties}>
                    <span className="grid size-9 place-items-center rounded-md bg-gradient-to-br from-white/20 to-white/5 text-saffron-500 ring-1 ring-white/15 backdrop-blur">
                      <I className="size-[18px]" />
                    </span>
                    {t(key as string)}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </aside>

      <main className="flex min-w-0 flex-col">
        <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Link to={partner ? '/partner' : '/'} className="inline-flex items-center gap-1.5 rounded-pill px-2 py-1.5 text-body-sm font-semibold text-ink-muted hover:text-ink">
            <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
            <span className="lg:hidden">
              <Logo variant={partner ? 'partner' : 'customer'} size={30} />
            </span>
            <span className="hidden lg:inline">{t(partner ? 'auth.partner.back' : 'auth.backToSite')}</span>
          </Link>
          <div className="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>
        <div className={clsx('mx-auto flex w-full flex-1 animate-rise flex-col justify-center px-4 pb-12 sm:px-8', wide ? 'max-w-2xl' : 'max-w-[420px]')}>
          <span className="mb-4 block h-1 w-12 rounded-pill bg-gradient-to-r from-brand-600 to-saffron-500 rtl:bg-gradient-to-l" aria-hidden />
          <h1 className="text-h1 font-extrabold tracking-[-0.01em]">{title}</h1>
          {lead && <p className="mt-1 text-body text-ink-muted">{lead}</p>}
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-7 border-t border-border pt-5 text-center text-body-sm text-ink-muted">{footer}</div>}
        </div>
      </main>
    </div>
  )
}

/* ================================================================ pieces */

function PasswordInput({ label, value, onChange, error, autoComplete, hint }: { label: string; value: string; onChange: (v: string) => void; error?: string; autoComplete: string; hint?: string }) {
  const { t } = useTranslation()
  const [show, setShow] = useState(false)
  return (
    <Input
      label={label}
      type={show ? 'text' : 'password'}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      error={error}
      hint={hint}
      autoComplete={autoComplete}
      trailing={
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')} className="grid size-9 place-items-center rounded-md text-ink-muted hover:bg-surface-100">
          {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      }
    />
  )
}

/** Where to go after auth: the in-app page that sent us here, else the role's home. */
function useRedirect() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  return from && from.startsWith('/') && !from.startsWith('//') ? from : undefined
}

function useAuthMessage(portal: Portal) {
  const { t } = useTranslation()
  return (err: unknown): { tone: 'danger' | 'warning'; text: ReactNode } => {
    if (!(err instanceof AuthError)) return { tone: 'danger', text: t('checkout.failed') }
    switch (err.code) {
      case 'wrong_portal':
        return {
          tone: 'warning',
          text: (
            <>
              {t(`auth.wrongPortal.${err.portal}`)}{' '}
              <Link to={LOGIN_PATH[err.portal!]} className="font-bold underline">
                {t('auth.goThere')}
              </Link>
            </>
          ),
        }
      case 'throttled':
        return { tone: 'warning', text: t('auth.throttled', { s: err.retryAfter }) }
      case 'pending':
        return { tone: 'warning', text: t(portal === 'restaurant' ? 'auth.pendingPartner' : 'auth.pending') }
      case 'restricted':
        return { tone: 'danger', text: t('auth.restricted') }
      case 'taken':
        return { tone: 'danger', text: t('auth.taken') }
      case 'expired':
        return { tone: 'danger', text: t('auth.resetExpired') }
      default:
        return { tone: 'danger', text: t('auth.invalid') }
    }
  }
}

function GoogleButton({ label }: { label: string }) {
  const navigate = useNavigate()
  const from = useRedirect()
  const [loading, setLoading] = useState(false)
  return (
    <button
      type="button"
      disabled={loading}
      onClick={async () => {
        setLoading(true)
        try {
          await loginWithGoogle()
          navigate(from ?? '/', { replace: true })
        } finally {
          setLoading(false)
        }
      }}
      className="flex h-12 w-full items-center justify-center gap-3 rounded-md border border-border-strong bg-surface-0 text-body font-semibold transition-colors hover:bg-surface-50 disabled:opacity-60"
    >
      <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      {loading ? '…' : label}
    </button>
  )
}

function OrDivider() {
  const { t } = useTranslation()
  return (
    <div className="my-5 flex items-center gap-3 text-label font-semibold text-ink-muted uppercase">
      <span className="h-px flex-1 bg-border" />
      {t('auth.or')}
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

function DemoAccounts({ portal, onPick }: { portal: Portal; onPick: (email: string, password: string) => void }) {
  const { t } = useTranslation()
  const list = demoAccountsFor(portal)
  if (!list.length) return null
  return (
    <details className="mt-6 rounded-md border border-dashed border-border-strong p-3 text-body-sm">
      <summary className="cursor-pointer font-semibold text-ink-muted">{t('auth.demo')}</summary>
      <ul className="mt-2 space-y-1">
        {list.map((a) => (
          <li key={a.email}>
            <button type="button" onClick={() => onPick(a.email, a.password)} className="flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-start hover:bg-surface-100">
              <span className="truncate">{a.email}</span>
              {a.status === 'pending' && <span className="shrink-0 text-label font-semibold text-warning-600">{t('auth.demoPending')}</span>}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-1 px-2 text-label text-ink-muted">{t('auth.demoPassword')}</p>
    </details>
  )
}

/** A different account is already signed in on this browser tab. */
function SignedInNotice() {
  const { t } = useTranslation()
  const user = useSession()!
  const navigate = useNavigate()
  return (
    <div className="rounded-md border border-border p-5 text-center">
      <p className="text-body-sm text-ink-muted">{t('auth.signedInAs')}</p>
      <p className="mt-1 truncate font-semibold">{user.email}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Link to={homeFor(user.role)} className={buttonClass('primary', 'md')}>
          {t('auth.continue')}
        </Link>
        <Button variant="secondary" onClick={() => navigate(logout(), { replace: true })}>
          {t('auth.logout')}
        </Button>
      </div>
    </div>
  )
}

function LoginForm({ portal }: { portal: Portal }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const from = useRedirect()
  const message = useAuthMessage(portal)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<ReturnType<typeof message> | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!isEmail(email) || !password) return setError({ tone: 'danger', text: t('auth.fillBoth') })
    setLoading(true)
    try {
      const u = await login(email, password, portal)
      navigate(from ?? homeFor(u.role), { replace: true })
    } catch (err) {
      setError(message(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label={t('auth.email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" inputMode="email" />
        <PasswordInput label={t('auth.password')} value={password} onChange={setPassword} autoComplete="current-password" />
        {portal !== 'console' && (
          <div className="text-end">
            <Link to="/forgot-password" state={{ back: LOGIN_PATH[portal] }} className="text-body-sm font-semibold text-brand-600 hover:underline">
              {t('auth.forgot')}
            </Link>
          </div>
        )}
        {error && <Alert tone={error.tone}>{error.text}</Alert>}
        <Button type="submit" block size="lg" loading={loading}>
          {t('nav.signIn')}
        </Button>
      </form>
      <DemoAccounts
        portal={portal}
        onPick={(e, p) => {
          setEmail(e)
          setPassword(p)
        }}
      />
    </>
  )
}

/* ================================================================ customer */

export function LoginPage() {
  const { t } = useTranslation()
  const from = useRedirect()
  const user = useSession()

  if (user?.role === 'customer') return <Navigate to={from ?? '/'} replace />

  return (
    <AuthShell
      title={t('auth.welcome')}
      lead={t('auth.loginLead')}
      footer={
        <>
          {t('auth.noAccount')}{' '}
          <Link to="/register" state={{ from }} className="font-semibold text-brand-600 hover:underline">
            {t('auth.createAccount')}
          </Link>
          <span className="mt-3 block text-label">
            {t('auth.partnerHere')}{' '}
            <Link to={LOGIN_PATH.restaurant} className="font-semibold text-ink hover:underline">
              {t('auth.partnerLogin')}
            </Link>
          </span>
        </>
      }
    >
      {user ? (
        <SignedInNotice />
      ) : (
        <>
          <GoogleButton label={t('auth.google')} />
          <OrDivider />
          <LoginForm portal="customer" />
        </>
      )}
    </AuthShell>
  )
}

export function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const from = useRedirect()
  const user = useSession()
  const message = useAuthMessage('customer')
  const [v, setV] = useState({ name: '', email: '', phone: '', password: '' })
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<ReturnType<typeof message> | null>(null)
  const [loading, setLoading] = useState(false)

  if (user && !loading) return <Navigate to={from ?? homeFor(user.role)} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const errs: Record<string, string> = {}
    if (v.name.trim().length < 2) errs.name = t('validation.required')
    if (!isEmail(v.email)) errs.email = t('validation.email')
    if (!isPkMobile(v.phone)) errs.phone = t('validation.phone')
    if (!isStrongPassword(v.password)) errs.password = t('validation.password')
    setErrors(errs)
    if (Object.keys(errs).length) return
    if (!agree) return setError({ tone: 'danger', text: t('auth.mustAgree') })
    setLoading(true)
    try {
      await register(v)
      navigate('/verify-email', { replace: true, state: { from } })
    } catch (err) {
      setError(message(err))
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title={t('auth.createAccount')}
      lead={t('auth.registerLead')}
      footer={
        <>
          {t('auth.haveAccount')}{' '}
          <Link to="/login" state={{ from }} className="font-semibold text-brand-600 hover:underline">
            {t('nav.signIn')}
          </Link>
        </>
      }
    >
      <GoogleButton label={t('auth.googleSignUp')} />
      <OrDivider />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label={t('auth.name')} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={errors.name} autoComplete="name" />
        <Input label={t('auth.email')} type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} error={errors.email} autoComplete="email" hint={t('auth.emailHint')} />
        <Input label={t('auth.phone')} value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} error={errors.phone} placeholder="03XX XXXXXXX" inputMode="tel" autoComplete="tel" />
        <PasswordInput label={t('auth.password')} value={v.password} onChange={(p) => setV({ ...v, password: p })} error={errors.password} hint={t('auth.passwordHint')} autoComplete="new-password" />
        <label className="flex items-start gap-3 text-body-sm">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 size-4 accent-[var(--qz-brand-600)]" />
          <span className="text-ink-muted">{t('auth.agree')}</span>
        </label>
        {error && <Alert tone={error.tone}>{error.text}</Alert>}
        <Button type="submit" block size="lg" loading={loading}>
          {t('auth.createAccount')}
        </Button>
      </form>
    </AuthShell>
  )
}

/** After sign-up (UC-1.1 step 4): confirmation that a verification email was sent. */
export function VerifyEmailPage() {
  const { t } = useTranslation()
  const user = useSession()
  const from = useRedirect()
  const [cooldown, setCooldown] = useState(0)
  const [resent, setResent] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(id)
  }, [cooldown])

  if (!user) return <Navigate to="/login" replace />
  const verified = !!user.email_verified_at

  return (
    <AuthShell title={verified ? t('auth.verify.doneTitle') : t('auth.verify.title')}>
      <div className="text-center">
        <span className={clsx('mx-auto grid size-16 place-items-center rounded-full', verified ? 'bg-success-50 text-success-600' : 'bg-brand-50 text-brand-600')}>
          {verified ? <BadgeCheck className="size-8" aria-hidden /> : <MailCheck className="size-8" aria-hidden />}
        </span>
        {verified ? (
          <p className="mt-4 text-body text-ink-muted">{t('auth.verify.doneLead')}</p>
        ) : (
          <>
            <p className="mt-4 text-body text-ink-muted">{t('auth.verify.lead')}</p>
            <p className="mt-1 font-semibold break-all">{user.email}</p>
            <p className="mt-3 text-body-sm text-ink-muted">{t('auth.verify.spam')}</p>
          </>
        )}
      </div>

      <div className="mt-6 space-y-3">
        <Link to={from ?? '/'} className={buttonClass('primary', 'lg', 'w-full')}>
          {verified ? t('auth.verify.start') : t('auth.verify.browse')}
        </Link>
        {!verified && (
          <>
            <Button
              variant="secondary"
              block
              disabled={cooldown > 0}
              onClick={async () => {
                await resendVerification()
                setResent(true)
                setCooldown(60)
              }}
            >
              {cooldown > 0 ? t('auth.verify.resendIn', { s: cooldown }) : t('auth.verify.resend')}
            </Button>
            {resent && <Alert tone="success">{t('auth.verify.resent')}</Alert>}
            <button type="button" onClick={markEmailVerifiedDemo} className="block w-full rounded-md border border-dashed border-border-strong px-3 py-2 text-body-sm font-semibold text-ink-muted hover:bg-surface-100">
              {t('auth.verify.demo')}
            </button>
          </>
        )}
      </div>
    </AuthShell>
  )
}

export function ForgotPasswordPage() {
  const { t } = useTranslation()
  const location = useLocation()
  const back = (location.state as { back?: string } | null)?.back ?? LOGIN_PATH.customer
  const message = useAuthMessage('customer')
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<ReturnType<typeof message> | null>(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!isEmail(email)) return setError({ tone: 'danger', text: t('validation.email') })
    setError(null)
    setLoading(true)
    try {
      await forgotPassword(email)
      setSent(true)
    } catch (err) {
      setError(message(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title={t('auth.forgotTitle')}
      lead={sent ? undefined : t('auth.forgotLead')}
      footer={
        <Link to={back} className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline">
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
          {t('auth.backToLogin')}
        </Link>
      }
    >
      {sent ? (
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-50 text-success-600">
            <MailCheck className="size-8" aria-hidden />
          </span>
          <p className="mt-4 text-body">{t('auth.sent', { email })}</p>
          <p className="mt-2 text-body-sm text-ink-muted">{t('auth.sentExpiry')}</p>
          <Link
            to={`/reset-password?token=demo&email=${encodeURIComponent(email)}`}
            state={{ back }}
            className="mt-5 block rounded-md border border-dashed border-border-strong px-3 py-2 text-body-sm font-semibold text-ink-muted hover:bg-surface-100"
          >
            {t('auth.openResetDemo')}
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Input label={t('auth.email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          {error && <Alert tone={error.tone}>{error.text}</Alert>}
          <Button type="submit" block size="lg" loading={loading}>
            {t('auth.sendLink')}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

/** Landing page of the emailed reset link: /reset-password?token=…&email=… */
export function ResetPasswordPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const location = useLocation()
  const back = (location.state as { back?: string } | null)?.back ?? LOGIN_PATH.customer
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''
  const message = useAuthMessage('customer')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<ReturnType<typeof message> | null>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!isStrongPassword(pw)) errs.pw = t('validation.password')
    else if (pw !== pw2) errs.pw2 = t('auth.mismatch')
    setErrors(errs)
    if (Object.keys(errs).length) return
    setLoading(true)
    setError(null)
    try {
      await resetPassword({ token, email, password: pw })
      setDone(true)
    } catch (err) {
      setError(message(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title={done ? t('auth.resetDoneTitle') : t('auth.resetTitle')} lead={done ? undefined : t('auth.resetLead')}>
      {done ? (
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-50 text-success-600">
            <KeyRound className="size-8" aria-hidden />
          </span>
          <p className="mt-4 text-body text-ink-muted">{t('auth.resetDoneLead')}</p>
          <Link to={back} className={buttonClass('primary', 'lg', 'mt-6 w-full')}>
            {t('nav.signIn')}
          </Link>
        </div>
      ) : !token ? (
        <Alert>{t('auth.resetExpired')}</Alert>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Input label={t('auth.email')} type="email" value={email} readOnly autoComplete="username" />
          <PasswordInput label={t('auth.newPassword')} value={pw} onChange={setPw} error={errors.pw} hint={t('auth.passwordHint')} autoComplete="new-password" />
          <PasswordInput label={t('auth.confirmPassword')} value={pw2} onChange={setPw2} error={errors.pw2} autoComplete="new-password" />
          {error && <Alert tone={error.tone}>{error.text}</Alert>}
          <Button type="submit" block size="lg" loading={loading}>
            {t('auth.resetSave')}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

/* ================================================================ restaurant partner */

export function PartnerLoginPage() {
  const { t } = useTranslation()
  const user = useSession()
  if (user?.role === 'restaurant') return <Navigate to="/restaurant" replace />
  return (
    <PortalShell
      portal="restaurant"
      title={t('auth.partner.title')}
      lead={t('auth.partner.lead')}
      footer={
        <>
          {t('auth.partner.new')}{' '}
          <Link to="/restaurant/register" className="font-semibold text-brand-600 hover:underline">
            {t('auth.partner.register')}
          </Link>
        </>
      }
    >
      {user ? <SignedInNotice /> : <LoginForm portal="restaurant" />}
    </PortalShell>
  )
}

const CITIES = ['Lahore']
const AREAS = ['Gulberg', 'Johar Town', 'DHA', 'Model Town', 'Bahria Town', 'Iqbal Town', 'Cantt', 'Garden Town']

/** UC-1.6 Register Restaurant: owner account + restaurant (approval pending) + verification email. */
export function PartnerRegisterPage() {
  const { t } = useTranslation()
  const name = useLocalName()
  const message = useAuthMessage('restaurant')
  const [v, setV] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    restaurant_name: '',
    business_type: 'restaurant',
    restaurant_phone: '',
    city: CITIES[0]!,
    area: AREAS[0]!,
    address: '',
    cuisine: CUISINES[0]!.slug,
  })
  const [agree, setAgree] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<ReturnType<typeof message> | null>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const errs: Record<string, string> = {}
    if (v.name.trim().length < 2) errs.name = t('validation.required')
    if (!isEmail(v.email)) errs.email = t('validation.email')
    if (!isPkMobile(v.phone)) errs.phone = t('validation.phone')
    if (!isStrongPassword(v.password)) errs.password = t('validation.password')
    if (v.restaurant_name.trim().length < 2) errs.restaurant_name = t('validation.required')
    if (!isPkMobile(v.restaurant_phone)) errs.restaurant_phone = t('validation.phone')
    if (v.address.trim().length < 5) errs.address = t('validation.required')
    setErrors(errs)
    if (Object.keys(errs).length) return
    if (!agree) return setError({ tone: 'danger', text: t('auth.mustAgree') })
    setLoading(true)
    try {
      await registerPartner({ ...v, address: `${v.address.trim()}, ${v.area}` })
      setDone(true)
      window.scrollTo({ top: 0 })
    } catch (err) {
      setError(message(err))
    } finally {
      setLoading(false)
    }
  }

  if (done)
    return (
      <PortalShell portal="restaurant" title={t('auth.partner.doneTitle')} lead={t('auth.partner.doneLead', { name: v.restaurant_name.trim() })}>
        <ol className="space-y-4">
          {[
            { icon: MailCheck, title: t('auth.partner.step1'), lead: t('auth.partner.step1Lead', { email: v.email.trim() }), state: 'now' },
            { icon: ShieldCheck, title: t('auth.partner.step2'), lead: t('auth.partner.step2Lead'), state: 'next' },
            { icon: Store, title: t('auth.partner.step3'), lead: t('auth.partner.step3Lead'), state: 'next' },
          ].map((s, i) => (
            <li key={i} className="flex gap-4 rounded-md border border-border p-4">
              <span className={clsx('grid size-10 shrink-0 place-items-center rounded-full', s.state === 'now' ? 'bg-brand-600 text-white' : 'bg-surface-100 text-ink-muted')}>
                <s.icon className="size-5" aria-hidden />
              </span>
              <span>
                <span className="block font-semibold">{s.title}</span>
                <span className="block text-body-sm break-words text-ink-muted">{s.lead}</span>
              </span>
            </li>
          ))}
        </ol>
        <Alert tone="warning">
          <span className="mt-4 block">{t('auth.partner.pendingNote')}</span>
        </Alert>
        <Link to={LOGIN_PATH.restaurant} className={buttonClass('primary', 'lg', 'mt-6 w-full')}>
          {t('auth.partner.toLogin')}
        </Link>
      </PortalShell>
    )

  return (
    <PortalShell
      portal="restaurant"
      wide
      title={t('auth.partner.registerTitle')}
      lead={t('auth.partner.registerLead')}
      footer={
        <>
          {t('auth.partner.already')}{' '}
          <Link to={LOGIN_PATH.restaurant} className="font-semibold text-brand-600 hover:underline">
            {t('nav.signIn')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-8">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 flex items-center gap-2 text-label font-bold tracking-[0.06em] text-ink-muted uppercase">
            <span className="grid size-6 place-items-center rounded-full bg-brand-600 text-[12px] text-white">1</span>
            {t('auth.partner.ownerSection')}
          </legend>
          <Input label={t('auth.name')} value={v.name} onChange={set('name')} error={errors.name} autoComplete="name" />
          <Input label={t('auth.phone')} value={v.phone} onChange={set('phone')} error={errors.phone} placeholder="03XX XXXXXXX" inputMode="tel" autoComplete="tel" />
          <Input label={t('auth.email')} type="email" value={v.email} onChange={set('email')} error={errors.email} autoComplete="email" className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <PasswordInput label={t('auth.password')} value={v.password} onChange={(p) => setV((s) => ({ ...s, password: p }))} error={errors.password} hint={t('auth.passwordHint')} autoComplete="new-password" />
          </div>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 flex items-center gap-2 text-label font-bold tracking-[0.06em] text-ink-muted uppercase">
            <span className="grid size-6 place-items-center rounded-full bg-brand-600 text-[12px] text-white">2</span>
            {t('auth.partner.restaurantSection')}
          </legend>
          <Input label={t('auth.partner.restaurantName')} value={v.restaurant_name} onChange={set('restaurant_name')} error={errors.restaurant_name} autoComplete="organization" />
          <Select label={t('auth.partner.type')} value={v.business_type} onChange={set('business_type')}>
            <option value="restaurant">{t('join.partner.typeRestaurant')}</option>
            <option value="home_chef">{t('join.partner.typeHomeChef')}</option>
            <option value="bakery">{t('shops.type.bakery')}</option>
            <option value="grocery">{t('shops.type.grocery')}</option>
            <option value="pharmacy">{t('shops.type.pharmacy')}</option>
          </Select>
          <Input label={t('auth.partner.restaurantPhone')} value={v.restaurant_phone} onChange={set('restaurant_phone')} error={errors.restaurant_phone} placeholder="03XX XXXXXXX" inputMode="tel" />
          <Select label={t('auth.partner.cuisine')} value={v.cuisine} onChange={set('cuisine')}>
            {CUISINES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {name(c)}
              </option>
            ))}
          </Select>
          <Select label={t('auth.partner.city')} value={v.city} onChange={set('city')}>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
          <Select label={t('auth.partner.area')} value={v.area} onChange={set('area')}>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </Select>
          <Input label={t('auth.partner.address')} value={v.address} onChange={set('address')} error={errors.address} autoComplete="street-address" className="sm:col-span-2" hint={t('auth.partner.addressHint')} />
        </fieldset>

        <div className="space-y-4">
          <label className="flex items-start gap-3 text-body-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 size-4 accent-[var(--qz-brand-600)]" />
            <span className="text-ink-muted">{t('auth.partner.agree')}</span>
          </label>
          {error && <Alert tone={error.tone}>{error.text}</Alert>}
          <Button type="submit" block size="lg" loading={loading}>
            {t('auth.partner.submit')}
          </Button>
        </div>
      </form>
    </PortalShell>
  )
}

/* ================================================================ staff */

export function AdminLoginPage() {
  const { t } = useTranslation()
  const user = useSession()
  if (user?.role === 'admin' || user?.role === 'super_admin') return <Navigate to="/admin" replace />
  return (
    <PortalShell portal="admin" title={t('auth.admin.title')} lead={t('auth.admin.lead')} footer={<span className="inline-flex items-center gap-1.5"><LockKeyhole className="size-4" aria-hidden />{t('auth.staffNotice')}</span>}>
      {user ? <SignedInNotice /> : <LoginForm portal="admin" />}
    </PortalShell>
  )
}

/** Unlisted super admin sign-in (path from VITE_CONSOLE_PATH). Nothing in the app links here. */
export function ConsoleLoginPage() {
  const { t } = useTranslation()
  const user = useSession()
  if (user?.role === 'super_admin') return <Navigate to="/admin" replace />
  return (
    <PortalShell portal="console" title={t('auth.console.title')} lead={t('auth.console.lead')}>
      {user ? <SignedInNotice /> : <LoginForm portal="console" />}
    </PortalShell>
  )
}

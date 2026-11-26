import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Bike,
  CalendarClock,
  ChartNoAxesColumn,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Fuel,
  Megaphone,
  PhoneCall,
  ShieldCheck,
  Smartphone,
  Store,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { Button, buttonClass } from '@/components/ui/Button'
import { CoverImage } from '@/components/ui/FoodImage'
import { Input, Select } from '@/components/ui/primitives'

const AREAS = ['Gulberg', 'Johar Town', 'DHA Phase 3', 'Model Town', 'Bahria Town', 'Iqbal Town', 'Cantt', 'Garden Town']
const PHONE = /^03\d{9}$/

type Field = { name: string; type: 'text' | 'tel' | 'select'; options?: { value: string; labelKey?: string; label?: string }[]; placeholder?: string; wide?: boolean }

interface JoinConfig {
  ns: 'partner' | 'rider'
  icon: LucideIcon
  coverSeed: string
  coverKind: string
  photo: string
  /** Partners register through the real sign-up page instead of the lead form. */
  registerTo?: string
  signInTo?: string
  stats: string[]
  benefits: { icon: LucideIcon; key: string }[]
  steps: { icon: LucideIcon; key: string }[]
  requirements: string[]
  fields: Field[]
  faq: string[]
  float: ReactNode
}

function JoinPage({ config: c }: { config: JoinConfig }) {
  const { t } = useTranslation()
  const k = (s: string) => t(`join.${c.ns}.${s}`)
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(c.fields.map((f) => [f.name, f.type === 'select' ? (f.options?.[0]?.value ?? '') : ''])))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    for (const f of c.fields) {
      const v = values[f.name]?.trim() ?? ''
      if (!v) next[f.name] = t('join.required')
      else if (f.type === 'tel' && !PHONE.test(v.replace(/[\s-]/g, ''))) next[f.name] = t('join.badPhone')
    }
    setErrors(next)
    if (Object.keys(next).length === 0) setSent(true)
  }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="pointer-events-none absolute -top-40 -end-40 size-[560px] rounded-full bg-brand-600/35 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-48 start-1/4 size-[420px] rounded-full bg-saffron-500/20 blur-3xl" aria-hidden />
        <div className="container-page relative grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="max-w-xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-pill bg-white/10 px-3 py-1.5 text-body-sm font-semibold ring-1 ring-white/15">
              <c.icon className="size-4 text-saffron-500" aria-hidden />
              {k('eyebrow')}
            </span>
            <h1 className="font-display text-[34px] leading-[40px] font-extrabold tracking-[-0.03em] sm:text-[50px] sm:leading-[56px]">
              {k('title')}
              <span className="block bg-gradient-to-r from-saffron-500 to-[#FFD08A] bg-clip-text pb-1 text-transparent">{k('titleAccent')}</span>
            </h1>
            <p className="mt-5 text-body-lg text-white/75">{k('lead')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {c.registerTo ? (
                <Link to={c.registerTo} className={buttonClass('accent', 'lg', 'rounded-pill px-7')}>
                  {k('cta')}
                  <ArrowRight className="size-5 rtl:rotate-180" aria-hidden />
                </Link>
              ) : (
                <a href="#apply" className={buttonClass('accent', 'lg', 'rounded-pill px-7')}>
                  {k('cta')}
                  <ArrowRight className="size-5 rtl:rotate-180" aria-hidden />
                </a>
              )}
              {c.signInTo ? (
                <Link to={c.signInTo} className={buttonClass('ghost', 'lg', 'rounded-pill text-white hover:bg-white/10')}>
                  {t('join.partner.signIn')}
                </Link>
              ) : (
                <a href="#how" className={buttonClass('ghost', 'lg', 'rounded-pill text-white hover:bg-white/10')}>
                  {t('join.how')}
                </a>
              )}
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {c.stats.map((s) => (
                <div key={s}>
                  <dt className="text-label text-white/60">{k(`stat.${s}.label`)}</dt>
                  <dd className="mt-1 font-display text-h2 font-bold tabular">{k(`stat.${s}.value`)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="overflow-hidden rounded-[28px] bg-surface-0 text-ink shadow-raised ring-1 ring-white/10">
              <CoverImage src={c.photo} alt="" seed={c.coverSeed} kind={c.coverKind} className="aspect-[16/10] w-full" />
              <div className="flex items-center gap-3 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-600">
                  <c.icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-h3 font-bold">{k('card.title')}</p>
                  <p className="truncate text-body-sm text-ink-muted">{k('card.lead')}</p>
                </div>
              </div>
            </div>
            <div className="absolute -top-5 end-4 sm:-end-6">{c.float}</div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="container-page py-16 md:py-20" aria-labelledby="why-h">
        <div className="max-w-2xl">
          <p className="text-label font-semibold uppercase tracking-[0.08em] text-brand-600">{t('join.why')}</p>
          <h2 id="why-h" className="mt-2 font-display text-h1 font-bold">
            {k('whyTitle')}
          </h2>
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {c.benefits.map((b, i) => (
            <li key={b.key} className="group rounded-lg border border-border bg-surface-0 p-6 shadow-card transition-transform hover:-translate-y-0.5">
              <span className={clsx('grid size-12 place-items-center rounded-md', i % 2 ? 'bg-saffron-50 text-saffron-700' : 'bg-brand-50 text-brand-600')}>
                <b.icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-5 font-display text-h3 font-bold">{k(`b.${b.key}.title`)}</h3>
              <p className="mt-2 text-body-sm text-ink-muted">{k(`b.${b.key}.lead`)}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Steps */}
      <section id="how" className="scroll-mt-20 border-y border-border bg-surface-0 py-16 md:py-20" aria-labelledby="how-h">
        <div className="container-page">
          <h2 id="how-h" className="font-display text-h1 font-bold">
            {t('join.how')}
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {c.steps.map((s, i) => (
              <li key={s.key} className="relative">
                {i < c.steps.length - 1 && <span className="absolute top-6 start-16 end-0 hidden h-px border-t-2 border-dashed border-border-strong md:block" aria-hidden />}
                <span className="relative grid size-12 place-items-center rounded-full bg-navy-900 text-white">
                  <s.icon className="size-5" aria-hidden />
                  <span className="absolute -end-1 -top-1 grid size-5 place-items-center rounded-full bg-saffron-500 text-[11px] font-bold text-navy-900 tabular">{i + 1}</span>
                </span>
                <h3 className="mt-5 font-display text-h3 font-bold">{k(`s.${s.key}.title`)}</h3>
                <p className="mt-2 max-w-xs text-body-sm text-ink-muted">{k(`s.${s.key}.lead`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Apply */}
      <section id="apply" className="container-page scroll-mt-20 py-16 md:py-20" aria-labelledby="apply-h">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="apply-h" className="font-display text-h1 font-bold">
              {k('applyTitle')}
            </h2>
            <p className="mt-3 text-body-lg text-ink-muted">{k('applyLead')}</p>
            <h3 className="mt-8 text-label font-semibold uppercase tracking-[0.08em] text-ink-muted">{t('join.youNeed')}</h3>
            <ul className="mt-3 space-y-3">
              {c.requirements.map((r) => (
                <li key={r} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success-600" aria-hidden />
                  <span>{k(`req.${r}`)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-3 rounded-lg bg-surface-100 p-4">
              <PhoneCall className="size-5 shrink-0 text-brand-600" aria-hidden />
              <p className="text-body-sm">
                {t('join.callUs')} <a href="tel:+924211112345" className="font-semibold text-brand-600 tabular hover:underline">042-111-12345</a>
              </p>
            </div>
          </div>

          <div className="rounded-[24px] border border-border bg-surface-0 p-6 shadow-card sm:p-8">
            {c.registerTo ? (
              <div className="py-4 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-brand-600">
                  <Store className="size-8" aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-h2 font-bold">{t('join.partner.ctaTitle')}</h3>
                <p className="mx-auto mt-2 max-w-sm text-ink-muted">{t('join.partner.ctaLead')}</p>
                <Link to={c.registerTo} className={buttonClass('primary', 'lg', 'mt-6 w-full sm:w-auto sm:px-10')}>
                  {k('cta')}
                  <ArrowRight className="size-5 rtl:rotate-180" aria-hidden />
                </Link>
                {c.signInTo && (
                  <p className="mt-5 text-body-sm text-ink-muted">
                    {t('auth.partner.already')}{' '}
                    <Link to={c.signInTo} className="font-semibold text-brand-600 hover:underline">
                      {t('nav.signIn')}
                    </Link>
                  </p>
                )}
              </div>
            ) : sent ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-50 text-success-600">
                  <BadgeCheck className="size-8" aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-h2 font-bold">{t('join.sentTitle')}</h3>
                <p className="mx-auto mt-2 max-w-sm text-ink-muted">{t('join.sentLead', { phone: values.phone })}</p>
                <Link to="/" className={buttonClass('secondary', 'md', 'mt-6')}>
                  {t('system.goHome')}
                </Link>
              </div>
            ) : (
              <form noValidate onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
                {c.fields.map((f) =>
                  f.type === 'select' ? (
                    <Select key={f.name} label={k(`f.${f.name}`)} value={values[f.name]} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))} className={clsx(f.wide && 'sm:col-span-2')}>
                      {f.options!.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.labelKey ? k(o.labelKey) : o.label}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      key={f.name}
                      label={k(`f.${f.name}`)}
                      type={f.type}
                      inputMode={f.type === 'tel' ? 'numeric' : undefined}
                      placeholder={f.placeholder}
                      value={values[f.name]}
                      error={errors[f.name]}
                      onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                      className={clsx(f.wide && 'sm:col-span-2')}
                    />
                  ),
                )}
                <div className="sm:col-span-2">
                  <Button type="submit" size="lg" className="w-full">
                    {k('submit')}
                  </Button>
                  <p className="mt-3 text-center text-label text-ink-muted">{t('join.privacy')}</p>
                  {c.ns === 'rider' && (
                    <p className="mt-4 flex items-center justify-center gap-2 rounded-md bg-surface-100 px-3 py-2.5 text-body-sm text-ink-muted">
                      <Smartphone className="size-4 shrink-0 text-brand-600" aria-hidden />
                      {t('join.rider.appNote')}
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-border bg-surface-0 py-16 md:py-20" aria-labelledby="faq-h">
        <div className="container-page max-w-3xl">
          <h2 id="faq-h" className="font-display text-h1 font-bold">
            {t('join.faq')}
          </h2>
          <div className="mt-8 divide-y divide-border rounded-lg border border-border">
            {c.faq.map((q) => (
              <details key={q} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold">
                  {k(`faq.${q}.q`)}
                  <ChevronDown className="size-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="pb-5 text-ink-muted">{k(`faq.${q}.a`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

function FloatCard({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: 'success' | 'saffron' }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-surface-0 p-3.5 pe-5 text-ink shadow-raised ring-1 ring-border">
      <span className={clsx('grid size-10 place-items-center rounded-md', tone === 'success' ? 'bg-success-50 text-success-600' : 'bg-saffron-50 text-saffron-700')}>
        <Icon className="size-5" aria-hidden />
      </span>
      <span>
        <span className="block text-label text-ink-muted">{label}</span>
        <span className="block font-display text-h3 font-bold tabular">{value}</span>
      </span>
    </div>
  )
}

const areaOptions = AREAS.map((a) => ({ value: a, label: a }))

export function PartnerLandingPage() {
  const { t } = useTranslation()
  return (
    <JoinPage
      config={{
        ns: 'partner',
        icon: Store,
        coverSeed: 'Karahi house',
        coverKind: 'desi',
        photo: '/images/food/cover-bbq.webp',
        registerTo: '/restaurant/register',
        signInTo: '/restaurant/login',
        stats: ['customers', 'commission', 'payout'],
        benefits: [
          { icon: Megaphone, key: 'reach' },
          { icon: Wallet, key: 'payouts' },
          { icon: Smartphone, key: 'panel' },
          { icon: ChartNoAxesColumn, key: 'insights' },
        ],
        steps: [
          { icon: FileText, key: 'apply' },
          { icon: ShieldCheck, key: 'verify' },
          { icon: Store, key: 'live' },
        ],
        requirements: ['cnic', 'license', 'bank', 'menu'],
        fields: [],
        faq: ['cost', 'payout', 'homechef', 'rider'],
        float: <FloatCard icon={Banknote} label={t('join.partner.floatLabel')} value="Rs 23,010" tone="success" />,
      }}
    />
  )
}

export function RiderLandingPage() {
  const { t } = useTranslation()
  return (
    <JoinPage
      config={{
        ns: 'rider',
        icon: Bike,
        coverSeed: 'Biryani house',
        coverKind: 'biryani',
        photo: '/images/food/cover-burgers.webp',
        stats: ['perTrip', 'weekly', 'payout'],
        benefits: [
          { icon: CalendarClock, key: 'flexible' },
          { icon: Banknote, key: 'earn' },
          { icon: Fuel, key: 'fuel' },
          { icon: ShieldCheck, key: 'insurance' },
        ],
        steps: [
          { icon: FileText, key: 'apply' },
          { icon: BadgeCheck, key: 'verify' },
          { icon: Clock, key: 'ride' },
        ],
        requirements: ['age', 'cnic', 'bike', 'phone'],
        fields: [
          { name: 'name', type: 'text' },
          { name: 'phone', type: 'tel', placeholder: '03XX XXXXXXX' },
          { name: 'cnic', type: 'text', placeholder: '35202-XXXXXXX-X' },
          { name: 'area', type: 'select', options: areaOptions },
          { name: 'vehicle', type: 'select', wide: true, options: [{ value: 'motorbike', labelKey: 'vMotorbike' }, { value: 'bicycle', labelKey: 'vBicycle' }] },
        ],
        faq: ['hours', 'cash', 'payout', 'bike'],
        float: <FloatCard icon={Wallet} label={t('join.rider.floatLabel')} value="Rs 1,840" tone="saffron" />,
      }}
    />
  )
}

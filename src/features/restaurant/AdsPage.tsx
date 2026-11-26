import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { CreditCard, Eye, Megaphone, MousePointerClick, Pause, Play, Plus, ShoppingBag, Square, Wallet } from 'lucide-react'
import { PageHeader, Panel, Segmented, StatCard } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Alert, EmptyState, Input } from '@/components/ui/primitives'
import { formatPKR, useLocalName } from '@/lib/format'
import { RESTAURANTS } from '@/mocks/data'
import { walletBalance, walletStore } from '@/mocks/partner'
import {
  adBalance,
  addDaysIso,
  adsStore,
  adWalletStore,
  billedPerDay,
  createCampaign,
  daysBetween,
  endCampaign,
  pauseCampaign,
  PLACEMENTS,
  pricingStore,
  resumeCampaign,
  todayIso,
  topUpAds,
  type AdPlacement,
  type AdStatus,
  type TopupMethod,
} from '@/mocks/ads'
import { AdPreview, AdStatusTag, ctr, PLACEMENT_ICON } from '@/features/ads/AdUI'

const ME = RESTAURANTS[0]!
type Filter = 'all' | AdStatus

export default function AdsPage() {
  const { t } = useTranslation()
  const all = adsStore.useStore()
  const txs = adWalletStore.useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [topup, setTopup] = useState(false)
  const [create, setCreate] = useState(false)

  const mine = all.filter((c) => c.restaurant_id === ME.id)
  const list = filter === 'all' ? mine : mine.filter((c) => c.status === filter)
  const spend = mine.reduce((s, c) => s + c.spent, 0)
  const impressions = mine.reduce((s, c) => s + c.impressions, 0)
  const clicks = mine.reduce((s, c) => s + c.clicks, 0)
  const orders = mine.reduce((s, c) => s + c.orders, 0)
  const balance = adBalance(txs)
  const n = (v: number) => v.toLocaleString()

  return (
    <>
      <PageHeader
        title={t('ads.title')}
        lead={t('ads.lead')}
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setCreate(true)}>
            {t('ads.create')}
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="relative flex flex-col overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-raised">
          <div className="absolute -end-20 -top-24 size-72 rounded-full bg-brand-600/50 blur-3xl" aria-hidden />
          <div className="relative">
            <p className="flex items-center gap-2 text-body-sm font-semibold text-white/70">
              <Wallet className="size-4" aria-hidden />
              {t('ads.balance')}
            </p>
            <p className="mt-1 font-display text-[40px] leading-[48px] font-extrabold tabular">{formatPKR(balance)}</p>
            <p className="mt-1 text-body-sm text-white/70">{t('ads.balanceLead')}</p>
            <Button variant="accent" className="mt-5" onClick={() => setTopup(true)} icon={<CreditCard className="size-4" />}>
              {t('ads.topUp')}
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <StatCard icon={<Wallet />} label={t('ads.spend')} value={formatPKR(spend)} tone="saffron" />
          <StatCard icon={<Eye />} label={t('ads.impressions')} value={n(impressions)} tone="brand" />
          <StatCard icon={<MousePointerClick />} label={t('ads.clicks')} value={`${n(clicks)} · ${ctr({ clicks, impressions }).toFixed(1)}%`} tone="brand" />
          <StatCard icon={<ShoppingBag />} label={t('ads.orders')} value={n(orders)} tone="success" />
        </div>
      </div>

      <Panel
        className="mt-6"
        title={t('ads.campaigns')}
        action={
          <Segmented
            label={t('ads.campaigns')}
            value={filter}
            onChange={setFilter}
            options={(['all', 'active', 'pending_review', 'paused', 'ended', 'rejected'] as Filter[]).map((f) => ({
              value: f,
              label: f === 'all' ? t('ads.all') : t(`ads.status.${f}`),
              count: f === 'all' ? mine.length : mine.filter((c) => c.status === f).length,
            }))}
          />
        }
        bodyClassName="p-0"
      >
        {list.length === 0 ? (
          <EmptyState icon={<Megaphone />} title={t('ads.none')} lead={t('ads.noneLead')} action={<Button onClick={() => setCreate(true)}>{t('ads.create')}</Button>} />
        ) : (
          <ul className="divide-y divide-border">
            {list.map((c) => {
              const I = PLACEMENT_ICON[c.placement]
              const pct = Math.min(100, Math.round((c.spent / c.budget) * 100))
              return (
                <li key={c.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_auto] md:items-center">
                  <div className="flex min-w-0 gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
                      <I className="size-[18px]" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-semibold">{c.headline}</span>
                        <AdStatusTag status={c.status} />
                      </p>
                      <p className="text-body-sm text-ink-muted">
                        {t(`ads.placement.${c.placement}`)} · {c.starts_at} → {c.ends_at}
                        {c.keywords.length > 0 && ` · ${c.keywords.join(', ')}`}
                      </p>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="h-1.5 w-40 overflow-hidden rounded-pill bg-surface-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('ads.budgetUsed')}>
                          <div className="h-full rounded-pill bg-brand-600" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-label text-ink-muted tabular">
                          {formatPKR(c.spent)} / {formatPKR(c.budget)}
                        </span>
                      </div>
                      <p className="mt-1 text-label text-ink-muted tabular">
                        {t('ads.statsLine', { impressions: n(c.impressions), clicks: n(c.clicks), ctr: ctr(c).toFixed(1), orders: n(c.orders) })}
                      </p>
                      {c.status === 'rejected' && c.reject_reason && <p className="mt-1 text-body-sm text-danger-600">{t('ads.rejectedBecause', { reason: c.reject_reason })}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2 md:justify-end">
                    {c.status === 'active' && (
                      <Button size="sm" variant="secondary" icon={<Pause className="size-4" />} onClick={() => pauseCampaign(c.id)}>
                        {t('ads.pause')}
                      </Button>
                    )}
                    {c.status === 'paused' && (
                      <Button size="sm" variant="secondary" icon={<Play className="size-4" />} onClick={() => resumeCampaign(c.id)}>
                        {t('ads.resume')}
                      </Button>
                    )}
                    {(c.status === 'active' || c.status === 'paused') && (
                      <Button size="sm" variant="secondary" icon={<Square className="size-4" />} onClick={() => endCampaign(c.id)}>
                        {t('ads.end')}
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>

      <TopUpModal open={topup} onClose={() => setTopup(false)} />
      <CreateModal open={create} onClose={() => setCreate(false)} balance={balance} onTopUp={() => setTopup(true)} />
    </>
  )
}

function TopUpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const earnings = walletBalance(walletStore.useStore())
  const [amount, setAmount] = useState(5000)
  const [method, setMethod] = useState<TopupMethod>('jazzcash')
  const [done, setDone] = useState(false)
  const close = () => {
    setDone(false)
    onClose()
  }
  const invalid = amount < 500 || (method === 'earnings' && amount > earnings)
  return (
    <Modal
      open={open}
      onClose={close}
      title={t('ads.topUp')}
      size="sm"
      footer={
        done ? (
          <Button block onClick={close}>
            {t('partner.done')}
          </Button>
        ) : (
          <Button
            block
            variant="accent"
            disabled={invalid}
            onClick={() => {
              topUpAds(amount, method)
              setDone(true)
            }}
          >
            {t('ads.payAmount', { amount: formatPKR(amount || 0) })}
          </Button>
        )
      }
    >
      <div className="space-y-4 p-5">
        {done ? (
          <Alert tone="success">{t('ads.topUpDone', { amount: formatPKR(amount) })}</Alert>
        ) : (
          <>
            <Input label={t('partner.amount')} type="number" inputMode="numeric" value={amount || ''} onChange={(e) => setAmount(Number(e.target.value))} hint={t('ads.topUpHint')} />
            <div className="flex flex-wrap gap-2">
              {[2000, 5000, 10000, 25000].map((v) => (
                <button key={v} type="button" onClick={() => setAmount(v)} className={clsx('h-8 rounded-pill border px-3 text-body-sm font-semibold', amount === v ? 'border-brand-600 bg-brand-50 text-brand-600' : 'border-border hover:bg-surface-100')}>
                  {formatPKR(v)}
                </button>
              ))}
            </div>
            <fieldset>
              <legend className="mb-2 text-body-sm font-semibold">{t('ads.payWith')}</legend>
              <div className="grid gap-2">
                {(['jazzcash', 'easypaisa', 'card', 'earnings'] as TopupMethod[]).map((m) => (
                  <label key={m} className={clsx('flex cursor-pointer items-center gap-3 rounded-md border p-3', method === m ? 'border-brand-600 bg-brand-50' : 'border-border')}>
                    <input type="radio" name="topup-method" checked={method === m} onChange={() => setMethod(m)} className="accent-brand-600" />
                    <span className="flex-1 font-semibold">{t(`ads.method.${m}`)}</span>
                    {m === 'earnings' && <span className="text-label text-ink-muted tabular">{formatPKR(earnings)}</span>}
                  </label>
                ))}
              </div>
            </fieldset>
            {method === 'earnings' && amount > earnings && <Alert tone="danger">{t('partner.overBalance')}</Alert>}
          </>
        )}
      </div>
    </Modal>
  )
}

function CreateModal({ open, onClose, balance, onTopUp }: { open: boolean; onClose: () => void; balance: number; onTopUp: () => void }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const price = pricingStore.useStore()
  const [placement, setPlacement] = useState<AdPlacement>('featured_listing')
  const [headline, setHeadline] = useState('')
  const [subline, setSubline] = useState('')
  const [keywords, setKeywords] = useState('')
  const [startsAt, setStartsAt] = useState(addDaysIso(1))
  const [endsAt, setEndsAt] = useState(addDaysIso(7))
  const [budgetInput, setBudgetInput] = useState(5000)
  const [dailyCap, setDailyCap] = useState(500)
  const [done, setDone] = useState<number | null>(null)

  const perDay = billedPerDay(placement)
  const days = daysBetween(startsAt, endsAt)
  const budget = perDay ? days * price.home_banner : budgetInput
  const datesBad = endsAt < startsAt || startsAt < todayIso()
  const errors = {
    headline: placement === 'home_banner' && headline.trim().length < 4 ? t('ads.errHeadline') : undefined,
    keywords: placement === 'search_top' && !keywords.trim() ? t('ads.errKeywords') : undefined,
    budget: budget < price.min_budget ? t('ads.errMin', { min: formatPKR(price.min_budget) }) : undefined,
  }
  const short = budget > balance
  const invalid = Boolean(errors.headline || errors.keywords || errors.budget || datesBad || short)

  const close = () => {
    setDone(null)
    setHeadline('')
    setSubline('')
    setKeywords('')
    onClose()
  }
  const submit = () => {
    const id = createCampaign(ME.id, {
      placement,
      headline: headline.trim() || name(ME),
      subline: subline.trim(),
      image: ME.cover_url,
      keywords: keywords
        .split(',')
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean),
      budget,
      daily_cap: perDay ? 0 : dailyCap,
      starts_at: startsAt,
      ends_at: endsAt,
    })
    setDone(id)
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={t('ads.create')}
      size="lg"
      footer={
        done ? (
          <Button block onClick={close}>
            {t('partner.done')}
          </Button>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <p className="text-body-sm">
              <span className="text-ink-muted">{t('ads.total')} </span>
              <span className="font-bold tabular">{formatPKR(budget)}</span>
            </p>
            <Button variant="accent" disabled={invalid} onClick={submit}>
              {t('ads.submit')}
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-5 p-5">
        {done ? (
          <Alert tone="success">{t('ads.submitted', { id: done })}</Alert>
        ) : (
          <>
            <fieldset>
              <legend className="mb-2 text-body-sm font-semibold">{t('ads.where')}</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {PLACEMENTS.map((p) => {
                  const I = PLACEMENT_ICON[p]
                  return (
                    <label key={p} className={clsx('flex cursor-pointer flex-col gap-1 rounded-lg border-2 p-3', placement === p ? 'border-brand-600 bg-brand-50' : 'border-border hover:border-border-strong')}>
                      <input type="radio" name="placement" className="sr-only" checked={placement === p} onChange={() => setPlacement(p)} />
                      <I className="size-5 text-brand-600" aria-hidden />
                      <span className="font-bold">{t(`ads.placement.${p}`)}</span>
                      <span className="text-label text-ink-muted">{t(`ads.placementLead.${p}`)}</span>
                      <span className="mt-1 text-body-sm font-bold text-brand-700 tabular">
                        {billedPerDay(p) ? t('ads.perDay', { price: formatPKR(price[p]) }) : t('ads.perClick', { price: formatPKR(price[p]) })}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={placement === 'home_banner' ? t('ads.headline') : t('ads.headlineOptional')} value={headline} maxLength={40} onChange={(e) => setHeadline(e.target.value)} placeholder={t('ads.headlinePh')} error={headline ? errors.headline : undefined} />
              {placement === 'home_banner' && <Input label={t('ads.subline')} value={subline} maxLength={60} onChange={(e) => setSubline(e.target.value)} placeholder={t('ads.sublinePh')} />}
              {placement === 'search_top' && <Input label={t('ads.keywords')} value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="nihari, paye, nashta" hint={t('ads.keywordsHint')} error={errors.keywords} />}
              <Input label={t('ads.starts')} type="date" min={todayIso()} value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
              <Input label={t('ads.ends')} type="date" min={startsAt} value={endsAt} onChange={(e) => setEndsAt(e.target.value)} error={datesBad ? t('ads.errDates') : undefined} />
              {!perDay && (
                <>
                  <Input label={t('ads.budget')} type="number" inputMode="numeric" value={budgetInput || ''} onChange={(e) => setBudgetInput(Number(e.target.value))} error={errors.budget} hint={t('ads.estClicks', { n: Math.floor(budget / price[placement]) })} />
                  <Input label={t('ads.dailyCap')} type="number" inputMode="numeric" value={dailyCap || ''} onChange={(e) => setDailyCap(Number(e.target.value))} hint={t('ads.dailyCapHint')} />
                </>
              )}
            </div>
            {perDay && <p className="text-body-sm text-ink-muted">{t('ads.bannerCost', { days, price: formatPKR(price.home_banner), total: formatPKR(budget) })}</p>}
            {perDay && errors.budget && <Alert tone="warning">{errors.budget}</Alert>}

            <div>
              <p className="mb-2 text-body-sm font-semibold">{t('ads.preview')}</p>
              <AdPreview placement={placement} headline={headline} subline={subline} image={ME.cover_url} business={name(ME)} />
            </div>

            {short && (
              <Alert tone="warning">
                {t('ads.short', { amount: formatPKR(budget - balance) })}{' '}
                <button type="button" className="font-bold underline" onClick={onTopUp}>
                  {t('ads.topUp')}
                </button>
              </Alert>
            )}
            <p className="text-label text-ink-muted">{t('ads.reviewNote')}</p>
          </>
        )}
      </div>
    </Modal>
  )
}

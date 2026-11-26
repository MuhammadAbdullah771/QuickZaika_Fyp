import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Clock, Megaphone, Radio, Wallet, X } from 'lucide-react'
import { PageHeader, Panel, Segmented, StatCard } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Alert, EmptyState, Input } from '@/components/ui/primitives'
import { formatDateTime, formatPKR, useLocalName } from '@/lib/format'
import { RESTAURANTS } from '@/mocks/data'
import { adsStore, approveCampaign, isLive, PLACEMENTS, pricingStore, rejectCampaign, type AdCampaign, type AdPricing, type AdStatus } from '@/mocks/ads'
import { AdPreview, AdStatusTag, ctr, PLACEMENT_ICON } from '@/features/ads/AdUI'

const BY_ID = new Map(RESTAURANTS.map((r) => [r.id, r]))
type Filter = 'all' | AdStatus

export default function AdminAdsPage() {
  const { t, i18n } = useTranslation()
  const name = useLocalName()
  const all = adsStore.useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [rejecting, setRejecting] = useState<AdCampaign | null>(null)

  const pending = all.filter((c) => c.status === 'pending_review')
  const live = all.filter((c) => isLive(c)).length
  const revenue = all.reduce((s, c) => s + c.spent, 0)
  const held = pending.reduce((s, c) => s + c.budget, 0)
  const list = filter === 'all' ? all : all.filter((c) => c.status === filter)
  const biz = (c: AdCampaign) => {
    const r = BY_ID.get(c.restaurant_id)
    return r ? name(r) : `#${c.restaurant_id}`
  }

  return (
    <>
      <PageHeader title={t('adminAds.title')} lead={t('adminAds.lead')} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Radio />} label={t('adminAds.live')} value={live} tone="success" />
        <StatCard icon={<Wallet />} label={t('adminAds.revenue')} value={formatPKR(revenue)} tone="brand" />
        <StatCard icon={<Clock />} label={t('adminAds.pending')} value={pending.length} tone="saffron" />
        <StatCard icon={<Megaphone />} label={t('adminAds.held')} value={formatPKR(held)} tone="navy" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title={t('adminAds.review')} lead={t('adminAds.reviewLead')} bodyClassName="p-0">
          {pending.length === 0 ? (
            <EmptyState icon={<Check />} title={t('adminAds.reviewEmpty')} />
          ) : (
            <ul className="divide-y divide-border">
              {pending.map((c) => (
                <li key={c.id} className="grid gap-4 p-5 md:grid-cols-[1fr_1.1fr]">
                  <div className="min-w-0">
                    <p className="font-bold">{biz(c)}</p>
                    <p className="text-body-sm text-ink-muted">
                      {t(`ads.placement.${c.placement}`)} · {c.starts_at} → {c.ends_at}
                    </p>
                    <p className="mt-1 text-body-sm">
                      {t('ads.budget')}: <span className="font-semibold tabular">{formatPKR(c.budget)}</span>
                      {c.daily_cap > 0 && <span className="text-ink-muted"> · {t('ads.dailyCap')}: {formatPKR(c.daily_cap)}</span>}
                    </p>
                    {c.keywords.length > 0 && <p className="text-body-sm text-ink-muted">{t('ads.keywords')}: {c.keywords.join(', ')}</p>}
                    <p className="text-label text-ink-muted">{formatDateTime(c.created_at, i18n.language)}</p>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" icon={<Check className="size-4" />} onClick={() => approveCampaign(c.id)}>
                        {t('adminAds.approve')}
                      </Button>
                      <Button size="sm" variant="secondary" icon={<X className="size-4" />} onClick={() => setRejecting(c)}>
                        {t('adminAds.reject')}
                      </Button>
                    </div>
                  </div>
                  <AdPreview placement={c.placement} headline={c.headline} subline={c.subline} image={c.image} business={biz(c)} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <PricingPanel />
      </div>

      <Panel
        className="mt-6"
        title={t('adminAds.allCampaigns')}
        action={
          <Segmented
            label={t('adminAds.allCampaigns')}
            value={filter}
            onChange={setFilter}
            options={(['all', 'active', 'pending_review', 'paused', 'ended', 'rejected'] as Filter[]).map((f) => ({
              value: f,
              label: f === 'all' ? t('ads.all') : t(`ads.status.${f}`),
            }))}
          />
        }
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-body-sm">
            <thead className="bg-surface-50 text-start text-label text-ink-muted uppercase">
              <tr>
                <th className="px-5 py-3 text-start font-semibold">{t('adminAds.colBusiness')}</th>
                <th className="px-3 py-3 text-start font-semibold">{t('adminAds.colPlacement')}</th>
                <th className="px-3 py-3 text-start font-semibold">{t('adminAds.colStatus')}</th>
                <th className="px-3 py-3 text-end font-semibold">{t('adminAds.colSpend')}</th>
                <th className="px-3 py-3 text-end font-semibold">{t('ads.clicks')}</th>
                <th className="px-3 py-3 text-end font-semibold">CTR</th>
                <th className="px-5 py-3 text-end font-semibold">{t('ads.orders')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.map((c) => {
                const I = PLACEMENT_ICON[c.placement]
                return (
                  <tr key={c.id}>
                    <td className="px-5 py-3">
                      <p className="font-semibold">{biz(c)}</p>
                      <p className="max-w-[260px] truncate text-label text-ink-muted">{c.headline}</p>
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1.5">
                        <I className="size-4 text-brand-600" aria-hidden />
                        {t(`ads.placement.${c.placement}`)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <AdStatusTag status={c.status} />
                    </td>
                    <td className="px-3 py-3 text-end tabular">
                      {formatPKR(c.spent)} <span className="text-ink-muted">/ {formatPKR(c.budget)}</span>
                    </td>
                    <td className="px-3 py-3 text-end tabular">{c.clicks.toLocaleString()}</td>
                    <td className="px-3 py-3 text-end tabular">{ctr(c).toFixed(1)}%</td>
                    <td className="px-5 py-3 text-end tabular">{c.orders.toLocaleString()}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <RejectModal campaign={rejecting} onClose={() => setRejecting(null)} />
    </>
  )
}

function PricingPanel() {
  const { t } = useTranslation()
  const price = pricingStore.useStore()
  const [draft, setDraft] = useState<AdPricing>(price)
  const [saved, setSaved] = useState(false)
  const field = (k: keyof AdPricing) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaved(false)
    setDraft((d) => ({ ...d, [k]: Number(e.target.value) }))
  }
  const invalid = Object.values(draft).some((v) => !Number.isFinite(v) || v <= 0)
  return (
    <Panel title={t('adminAds.pricing')} lead={t('adminAds.pricingLead')}>
      <div className="space-y-4">
        {PLACEMENTS.map((p) => (
          <Input key={p} label={t(p === 'home_banner' ? 'adminAds.ratePerDay' : 'adminAds.ratePerClick', { placement: t(`ads.placement.${p}`) })} type="number" inputMode="numeric" value={draft[p] || ''} onChange={field(p)} />
        ))}
        <Input label={t('adminAds.minBudget')} type="number" inputMode="numeric" value={draft.min_budget || ''} onChange={field('min_budget')} />
        {saved && <Alert tone="success">{t('adminAds.saved')}</Alert>}
        <Button
          block
          disabled={invalid}
          onClick={() => {
            pricingStore.set(draft)
            setSaved(true)
          }}
        >
          {t('adminAds.save')}
        </Button>
      </div>
    </Panel>
  )
}

function RejectModal({ campaign, onClose }: { campaign: AdCampaign | null; onClose: () => void }) {
  const { t } = useTranslation()
  const [reason, setReason] = useState('')
  const presets = ['adminAds.reasonImage', 'adminAds.reasonClaim', 'adminAds.reasonText']
  const close = () => {
    setReason('')
    onClose()
  }
  return (
    <Modal
      open={campaign !== null}
      onClose={close}
      title={t('adminAds.rejectTitle')}
      size="sm"
      footer={
        <Button
          block
          disabled={reason.trim().length < 5}
          onClick={() => {
            if (campaign) rejectCampaign(campaign.id, reason.trim())
            close()
          }}
        >
          {t('adminAds.reject')}
        </Button>
      }
    >
      <div className="space-y-4 p-5">
        <p className="text-body-sm text-ink-muted">{t('adminAds.rejectLead')}</p>
        <div className="flex flex-wrap gap-2">
          {presets.map((k) => (
            <button key={k} type="button" onClick={() => setReason(t(k))} className="h-8 rounded-pill border border-border px-3 text-body-sm font-semibold hover:bg-surface-100">
              {t(k)}
            </button>
          ))}
        </div>
        <Input label={t('adminAds.reason')} value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
    </Modal>
  )
}

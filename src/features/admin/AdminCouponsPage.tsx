import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { CalendarRange, Copy, Pencil, Plus, TicketPercent } from 'lucide-react'
import { MeterBar, PageHeader, StatusPill } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input, Select, Toggle } from '@/components/ui/primitives'
import { formatDate, formatPKR } from '@/lib/format'
import { couponsStore, saveCoupon, toggleCoupon, type AdminCoupon, type CouponDraft } from '@/mocks/admin'

const today = new Date().toISOString().slice(0, 10)
const BLANK: CouponDraft = { code: '', description: '', type: 'percent', value: 10, min_order: 500, max_discount: 200, limit: null, per_user: 1, starts_at: today, ends_at: today, active: true, first_order_only: false }

export default function AdminCouponsPage() {
  const { t, i18n } = useTranslation()
  const coupons = couponsStore.useStore()
  const [draft, setDraft] = useState<CouponDraft | null>(null)

  return (
    <>
      <PageHeader
        title={t('admin.couponsTitle')}
        lead={t('admin.couponsLead')}
        actions={
          <Button icon={<Plus className="size-5" />} onClick={() => setDraft({ ...BLANK })}>
            {t('admin.newCoupon')}
          </Button>
        }
      />

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {coupons.map((c) => {
          const expired = c.ends_at < today
          const live = c.active && !expired
          return (
            <li key={c.id} className={clsx('flex flex-col overflow-hidden rounded-lg border bg-surface-0 shadow-card', live ? 'border-border' : 'border-border opacity-80')}>
              <div className={clsx('relative flex items-center gap-4 px-5 py-4', live ? 'bg-navy-900 text-white' : 'bg-surface-100')}>
                <span className={clsx('grid size-12 shrink-0 place-items-center rounded-md', live ? 'bg-saffron-500 text-navy-900' : 'bg-surface-0 text-ink-muted')}>
                  <TicketPercent className="size-6" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-h2 font-bold leading-none tracking-wide">{c.type === 'percent' ? `${c.value}%` : formatPKR(c.value)}</p>
                  <p className={clsx('mt-1 truncate text-body-sm', live ? 'text-white/70' : 'text-ink-muted')}>{c.description}</p>
                </div>
                {/* Ticket notches */}
                <span className="absolute -bottom-2.5 -start-2.5 size-5 rounded-full bg-surface-50" aria-hidden />
                <span className="absolute -bottom-2.5 -end-2.5 size-5 rounded-full bg-surface-50" aria-hidden />
              </div>
              <div className="flex flex-1 flex-col border-t-2 border-dashed border-border p-5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(c.code)}
                    className="inline-flex items-center gap-2 rounded-sm border border-dashed border-border-strong px-2.5 py-1 font-mono text-body-sm font-bold tracking-wider hover:border-brand-600"
                    aria-label={t('admin.copyCode', { code: c.code })}
                  >
                    {c.code}
                    <Copy className="size-3.5 text-ink-muted" aria-hidden />
                  </button>
                  <StatusPill tone={live ? 'success' : expired ? 'neutral' : 'warning'}>{live ? t('admin.cps.live') : expired ? t('admin.cps.expired') : t('admin.cps.paused')}</StatusPill>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-body-sm">
                  <div>
                    <dt className="text-label text-ink-muted">{t('admin.minOrder')}</dt>
                    <dd className="font-semibold tabular">{formatPKR(c.min_order)}</dd>
                  </div>
                  <div>
                    <dt className="text-label text-ink-muted">{t('admin.maxDiscount')}</dt>
                    <dd className="font-semibold tabular">{formatPKR(c.max_discount)}</dd>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5 text-ink-muted">
                    <CalendarRange className="size-4" aria-hidden />
                    {formatDate(c.starts_at, i18n.language)} – {formatDate(c.ends_at, i18n.language)}
                    {c.first_order_only && <span className="ms-auto rounded-sm bg-brand-50 px-1.5 py-0.5 text-label font-semibold text-brand-700">{t('admin.firstOrder')}</span>}
                  </div>
                </dl>

                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-label">
                    <span className="font-semibold">{t('admin.redemptions')}</span>
                    <span className="text-ink-muted tabular">
                      {c.used.toLocaleString()} / {c.limit ? c.limit.toLocaleString() : '∞'}
                    </span>
                  </div>
                  <MeterBar value={c.limit ? c.used : 1} max={c.limit ?? 1} className={c.limit ? undefined : 'opacity-40'} />
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <Toggle checked={c.active} onChange={() => toggleCoupon(c.id)} label={t('admin.active')} />
                  <Button size="sm" variant="secondary" icon={<Pencil className="size-4" />} onClick={() => setDraft(toDraft(c))}>
                    {t('admin.edit')}
                  </Button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <CouponModal draft={draft} onClose={() => setDraft(null)} />
    </>
  )
}

function toDraft(c: AdminCoupon): CouponDraft {
  const { used: _used, ...rest } = c
  void _used
  return rest
}

function CouponModal({ draft, onClose }: { draft: CouponDraft | null; onClose: () => void }) {
  const { t } = useTranslation()
  const [d, setD] = useState<CouponDraft | null>(draft)
  const [prev, setPrev] = useState(draft)
  if (draft !== prev) {
    setPrev(draft)
    setD(draft)
  }
  const set = <K extends keyof CouponDraft>(k: K, v: CouponDraft[K]) => setD((x) => (x ? { ...x, [k]: v } : x))
  const num = (v: string) => Math.max(0, Number(v) || 0)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!d || !d.code.trim()) return
    saveCoupon({ ...d, code: d.code.trim().toUpperCase(), max_discount: d.type === 'fixed' ? d.value : d.max_discount })
    onClose()
  }

  return (
    <Modal
      open={!!draft}
      onClose={onClose}
      title={draft?.id ? t('admin.editCoupon') : t('admin.newCoupon')}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="coupon-form">
            {t('common.save')}
          </Button>
        </>
      }
    >
      {d && (
        <form id="coupon-form" onSubmit={submit} className="grid gap-4 p-5 sm:grid-cols-2">
          <Input label={t('admin.code')} value={d.code} onChange={(e) => set('code', e.target.value.toUpperCase().replace(/\s/g, ''))} required maxLength={16} className="font-mono" />
          <Select label={t('admin.discountType')} value={d.type} onChange={(e) => set('type', e.target.value as CouponDraft['type'])}>
            <option value="percent">{t('admin.percent')}</option>
            <option value="fixed">{t('admin.fixed')}</option>
          </Select>
          <div className="sm:col-span-2">
            <Input label={t('admin.description')} value={d.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          <Input label={d.type === 'percent' ? t('admin.valuePct') : t('admin.valueRs')} type="number" inputMode="numeric" value={d.value} onChange={(e) => set('value', num(e.target.value))} />
          <Input label={t('admin.maxDiscount')} type="number" inputMode="numeric" value={d.type === 'fixed' ? d.value : d.max_discount} disabled={d.type === 'fixed'} onChange={(e) => set('max_discount', num(e.target.value))} />
          <Input label={t('admin.minOrder')} type="number" inputMode="numeric" value={d.min_order} onChange={(e) => set('min_order', num(e.target.value))} />
          <Input label={t('admin.totalLimit')} type="number" inputMode="numeric" value={d.limit ?? ''} placeholder="∞" hint={t('admin.limitHint')} onChange={(e) => set('limit', e.target.value ? num(e.target.value) : null)} />
          <Input label={t('admin.startsAt')} type="date" value={d.starts_at} onChange={(e) => set('starts_at', e.target.value)} />
          <Input label={t('admin.endsAt')} type="date" value={d.ends_at} min={d.starts_at} onChange={(e) => set('ends_at', e.target.value)} />
          <Input label={t('admin.perUser')} type="number" inputMode="numeric" value={d.per_user} onChange={(e) => set('per_user', Math.max(1, num(e.target.value)))} />
          <div className="space-y-3 sm:col-span-2">
            <Toggle checked={d.first_order_only} onChange={(v) => set('first_order_only', v)} label={t('admin.firstOrder')} description={t('admin.firstOrderHint')} />
            <Toggle checked={d.active} onChange={(v) => set('active', v)} label={t('admin.active')} />
          </div>
        </form>
      )}
    </Modal>
  )
}

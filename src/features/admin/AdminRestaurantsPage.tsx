import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Ban, CheckCircle2, ChefHat, FileCheck2, FileX2, Mail, MapPin, Phone, PlayCircle, Star, Store } from 'lucide-react'
import { PageHeader, Panel, SearchField, Segmented, StatusPill, Table, type PillTone } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { CoverImage } from '@/components/ui/FoodImage'
import { Textarea } from '@/components/ui/primitives'
import { formatDate, formatPKR } from '@/lib/format'
import { adminRestaurantsStore, setRestaurantStatus, type AdminRestaurant, type PartnerStatus } from '@/mocks/admin'

const TONE: Record<PartnerStatus, PillTone> = { active: 'success', pending: 'warning', suspended: 'danger' }
const DOCS = ['cnic', 'food_license', 'bank', 'menu'] as const
type Filter = 'all' | PartnerStatus

export default function AdminRestaurantsPage() {
  const { t, i18n } = useTranslation()
  const list = adminRestaurantsStore.useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')
  const [action, setAction] = useState<{ r: AdminRestaurant; kind: 'reject' | 'suspend' } | null>(null)
  const [reason, setReason] = useState('')

  const pending = list.filter((r) => r.status === 'pending')
  const needle = q.trim().toLowerCase()
  const rows = list.filter((r) => r.status !== 'pending' || filter === 'pending').filter((r) => (filter === 'all' || r.status === filter) && (!needle || [r.name, r.owner, r.area, r.cuisine].some((s) => s.toLowerCase().includes(needle))))

  const confirm = () => {
    if (!action) return
    // A rejected application is parked as suspended so it stays on record with the reason.
    setRestaurantStatus(action.r.id, 'suspended', reason.trim() || t(action.kind === 'reject' ? 'admin.rejectedNote' : 'admin.suspendedNote'))
    setAction(null)
    setReason('')
  }

  return (
    <>
      <PageHeader title={t('admin.restaurantsTitle')} lead={t('admin.restaurantsLead', { active: list.filter((r) => r.status === 'active').length })} />

      {pending.length > 0 && (
        <section className="mb-8" aria-labelledby="apps-h">
          <div className="mb-3 flex items-center gap-2">
            <h2 id="apps-h" className="font-display text-h3 font-bold">
              {t('admin.applications')}
            </h2>
            <span className="rounded-pill bg-saffron-500 px-2 py-0.5 text-label font-bold text-navy-900 tabular">{pending.length}</span>
          </div>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pending.map((r) => {
              const missing = DOCS.filter((d) => !r.docs[d])
              return (
                <li key={r.id} className="flex flex-col overflow-hidden rounded-lg border border-border bg-surface-0 shadow-card">
                  <div className="relative h-24">
                    <CoverImage src={r.cover_url} alt="" seed={r.name} kind={r.cuisine} className="size-full" />
                    <span className="absolute start-3 top-3">
                      <StatusPill tone={missing.length ? 'warning' : 'brand'} className="bg-surface-0/95">
                        {missing.length ? t('admin.docsMissing', { count: missing.length }) : t('admin.readyToReview')}
                      </StatusPill>
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-display text-h3 font-bold">{r.name}</p>
                        <p className="flex items-center gap-1.5 text-body-sm text-ink-muted">
                          {r.type === 'home_chef' ? <ChefHat className="size-3.5" aria-hidden /> : <Store className="size-3.5" aria-hidden />}
                          {t(`admin.type.${r.type}`)} · {r.cuisine} · {r.area}
                        </p>
                      </div>
                      <span className="shrink-0 text-label text-ink-muted">{formatDate(r.joined_at, i18n.language)}</span>
                    </div>
                    <p className="mt-3 text-body-sm">
                      <span className="font-semibold">{r.owner}</span> · <span className="tabular text-ink-muted">{r.phone}</span>
                    </p>
                    <ul className="mt-3 grid grid-cols-2 gap-2">
                      {DOCS.map((d) => (
                        <li key={d} className={clsx('flex items-center gap-1.5 rounded-md px-2.5 py-2 text-label font-semibold', r.docs[d] ? 'bg-success-50 text-success-600' : 'bg-danger-50 text-danger-600')}>
                          {r.docs[d] ? <FileCheck2 className="size-4 shrink-0" aria-hidden /> : <FileX2 className="size-4 shrink-0" aria-hidden />}
                          <span className="truncate">{t(`admin.doc.${d}`)}</span>
                          <span className="sr-only">{r.docs[d] ? t('admin.docOk') : t('admin.docNo')}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 flex gap-2 pt-1 [&>*]:flex-1">
                      <Button variant="secondary" onClick={() => setAction({ r, kind: 'reject' })}>
                        {t('admin.reject')}
                      </Button>
                      <Button disabled={missing.length > 0} icon={<CheckCircle2 className="size-4" />} onClick={() => setRestaurantStatus(r.id, 'active')}>
                        {t('admin.approve')}
                      </Button>
                    </div>
                    {missing.length > 0 && <p className="mt-2 text-label text-ink-muted">{t('admin.approveHint')}</p>}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segmented
          label={t('admin.restaurantsTitle')}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t('admin.f.all') },
            { value: 'active', label: t('admin.ps.active'), count: list.filter((r) => r.status === 'active').length },
            { value: 'suspended', label: t('admin.ps.suspended'), count: list.filter((r) => r.status === 'suspended').length },
            { value: 'pending', label: t('admin.ps.pending'), count: pending.length },
          ]}
        />
        <SearchField value={q} onChange={setQ} placeholder={t('admin.searchPartners')} className="ms-auto w-full sm:w-72" />
      </div>

      <Panel bodyClassName="p-0">
        <Table
          minWidth={960}
          head={[
            { label: t('admin.th.restaurant') },
            { label: t('admin.th.owner') },
            { label: t('admin.th.rating') },
            { label: t('admin.th.orders30'), end: true },
            { label: t('admin.th.revenue30'), end: true },
            { label: t('partner.th.status') },
            { label: <span className="sr-only">{t('admin.actions')}</span>, end: true },
          ]}
        >
          {rows.map((r) => (
            <tr key={r.id} className={clsx('hover:bg-surface-50', r.status === 'suspended' && 'bg-danger-50/30')}>
              <td className="px-5 py-3">
                <div className="flex items-center gap-3">
                  <CoverImage src={r.cover_url} alt="" seed={r.name} kind={r.cuisine} className="size-10 shrink-0 rounded-md" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{r.name}</p>
                    <p className="flex items-center gap-1 text-label text-ink-muted">
                      <MapPin className="size-3" aria-hidden />
                      {r.area} · {r.cuisine}
                    </p>
                  </div>
                </div>
                {r.note && <p className="mt-1.5 max-w-sm text-label text-danger-600">{r.note}</p>}
              </td>
              <td className="px-5 py-3">
                <p>{r.owner}</p>
                <p className="flex items-center gap-2 text-label text-ink-muted">
                  <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 hover:text-brand-600">
                    <Phone className="size-3" aria-hidden />
                    <span className="tabular">{r.phone}</span>
                  </a>
                  <a href={`mailto:${r.email}`} className="hover:text-brand-600" aria-label={r.email}>
                    <Mail className="size-3" />
                  </a>
                </p>
              </td>
              <td className="px-5 py-3">
                {r.rating ? (
                  <span className="inline-flex items-center gap-1 font-semibold tabular">
                    <Star className="size-3.5 fill-saffron-500 text-saffron-500" aria-hidden />
                    {r.rating.toFixed(1)}
                  </span>
                ) : (
                  <span className="text-ink-muted">–</span>
                )}
              </td>
              <td className="px-5 py-3 text-end tabular">{r.orders_30d.toLocaleString()}</td>
              <td className="whitespace-nowrap px-5 py-3 text-end tabular">
                <p className="font-semibold">{formatPKR(r.revenue_30d)}</p>
                <p className="text-label text-ink-muted">
                  {t('admin.th.commission')} {r.commission}%
                </p>
              </td>
              <td className="px-5 py-3">
                <StatusPill tone={TONE[r.status]}>{t(`admin.ps.${r.status}`)}</StatusPill>
              </td>
              <td className="whitespace-nowrap px-5 py-3 text-end">
                {r.status === 'active' ? (
                  <Button size="sm" variant="ghost" className="text-danger-600" icon={<Ban className="size-4" />} onClick={() => setAction({ r, kind: 'suspend' })}>
                    {t('admin.suspend')}
                  </Button>
                ) : (
                  <Button size="sm" variant="secondary" icon={<PlayCircle className="size-4" />} onClick={() => setRestaurantStatus(r.id, 'active', '')}>
                    {r.status === 'pending' ? t('admin.approve') : t('admin.reinstate')}
                  </Button>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-5 py-12 text-center text-ink-muted">
                {t('admin.noMatches')}
              </td>
            </tr>
          )}
        </Table>
      </Panel>

      <Modal
        open={!!action}
        onClose={() => setAction(null)}
        size="sm"
        title={action?.kind === 'reject' ? t('admin.rejectTitle', { name: action.r.name }) : t('admin.suspendTitle', { name: action?.r.name ?? '' })}
        footer={
          <>
            <Button variant="ghost" onClick={() => setAction(null)}>
              {t('common.cancel')}
            </Button>
            <Button variant="danger" onClick={confirm}>
              {action?.kind === 'reject' ? t('admin.reject') : t('admin.suspend')}
            </Button>
          </>
        }
      >
        <div className="space-y-3 p-5">
          <p className="text-body-sm text-ink-muted">{action?.kind === 'reject' ? t('admin.rejectLead') : t('admin.suspendLead')}</p>
          <Textarea label={t('admin.reason')} value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder={t('admin.reasonPh')} />
        </div>
      </Modal>
    </>
  )
}

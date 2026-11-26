import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { BadgeCheck, Banknote, Bike, IdCard, Phone, ShieldCheck, Star } from 'lucide-react'
import { PageHeader, Panel, SearchField, Segmented, StatCard, StatusPill, Table, type PillTone } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/primitives'
import { formatDate, formatPKR } from '@/lib/format'
import { collectCash, ridersStore, verifyRider, type RiderStatus } from '@/mocks/admin'

const TONE: Record<RiderStatus, PillTone> = { online: 'success', on_delivery: 'brand', offline: 'neutral' }
type Filter = 'all' | RiderStatus

export default function AdminRidersPage() {
  const { t, i18n } = useTranslation()
  const riders = ridersStore.useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')

  const unverified = riders.filter((r) => !r.verified)
  const fleet = riders.filter((r) => r.verified)
  const needle = q.trim().toLowerCase()
  const rows = fleet.filter((r) => (filter === 'all' || r.status === filter) && (!needle || [r.name, r.phone, r.plate, r.area].some((s) => s.toLowerCase().includes(needle))))
  const cash = fleet.reduce((s, r) => s + r.cash_in_hand, 0)
  const avgRating = fleet.reduce((s, r) => s + r.rating, 0) / Math.max(1, fleet.length)

  return (
    <>
      <PageHeader title={t('admin.ridersTitle')} lead={t('admin.ridersLead')} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Bike />} label={t('admin.fleetSize')} value={fleet.length} />
        <StatCard icon={<ShieldCheck />} label={t('admin.onShift')} value={fleet.filter((r) => r.status !== 'offline').length} tone="success" />
        <StatCard icon={<Banknote />} label={t('admin.cashWithRiders')} value={formatPKR(cash)} tone="saffron" />
        <StatCard icon={<Star />} label={t('admin.avgRating')} value={avgRating.toFixed(2)} tone="navy" />
      </div>

      {unverified.length > 0 && (
        <Panel className="mt-6" title={t('admin.riderApps')} lead={t('admin.riderAppsLead')} bodyClassName="p-0">
          <ul className="divide-y divide-border">
            {unverified.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <Avatar name={r.name} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-body-sm text-ink-muted">
                    <span className="tabular">{r.phone}</span> · {r.area} · {t('admin.appliedOn', { date: formatDate(r.joined_at, i18n.language) })}
                  </p>
                </div>
                <ul className="flex flex-wrap gap-2 text-label font-semibold">
                  <li className="inline-flex items-center gap-1 rounded-md bg-success-50 px-2.5 py-1.5 text-success-600">
                    <IdCard className="size-3.5" aria-hidden />
                    {t('admin.doc.cnic')}
                  </li>
                  <li className="inline-flex items-center gap-1 rounded-md bg-success-50 px-2.5 py-1.5 text-success-600">
                    <Bike className="size-3.5" aria-hidden />
                    {r.plate}
                  </li>
                </ul>
                <Button size="sm" icon={<BadgeCheck className="size-4" />} onClick={() => verifyRider(r.id)}>
                  {t('admin.verify')}
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <div className="mb-4 mt-8 flex flex-wrap items-center gap-3">
        <Segmented
          label={t('admin.ridersTitle')}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t('admin.f.all'), count: fleet.length },
            { value: 'on_delivery', label: t('admin.rs.on_delivery'), count: fleet.filter((r) => r.status === 'on_delivery').length },
            { value: 'online', label: t('admin.rs.online'), count: fleet.filter((r) => r.status === 'online').length },
            { value: 'offline', label: t('admin.rs.offline') },
          ]}
        />
        <SearchField value={q} onChange={setQ} placeholder={t('admin.searchRiders')} className="ms-auto w-full sm:w-72" />
      </div>

      <Panel bodyClassName="p-0">
        <Table
          minWidth={900}
          head={[
            { label: t('admin.rider') },
            { label: t('admin.th.vehicle') },
            { label: t('admin.th.rating') },
            { label: t('admin.th.deliveries30'), end: true },
            { label: t('admin.th.earnings30'), end: true },
            { label: t('admin.th.cashInHand'), end: true },
            { label: t('partner.th.status') },
          ]}
        >
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-surface-50">
              <td className="px-5 py-3">
                <div className="flex items-center gap-3">
                  <Avatar name={r.name} size={36} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{r.name}</p>
                    <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 text-label text-ink-muted hover:text-brand-600">
                      <Phone className="size-3" aria-hidden />
                      <span className="tabular">{r.phone}</span>
                    </a>
                  </div>
                </div>
              </td>
              <td className="px-5 py-3">
                <p>{t(`admin.vehicle.${r.vehicle}`)}</p>
                <p className="text-label text-ink-muted tabular">{r.plate || '–'}</p>
              </td>
              <td className="px-5 py-3">
                <span className="inline-flex items-center gap-1 font-semibold tabular">
                  <Star className="size-3.5 fill-saffron-500 text-saffron-500" aria-hidden />
                  {r.rating.toFixed(1)}
                </span>
              </td>
              <td className="px-5 py-3 text-end tabular">{r.deliveries_30d}</td>
              <td className="px-5 py-3 text-end tabular">{formatPKR(r.earnings_30d)}</td>
              <td className="px-5 py-3 text-end">
                <div className="flex items-center justify-end gap-2">
                  <span className={clsx('font-semibold tabular', r.cash_in_hand >= 5000 && 'text-danger-600')}>{formatPKR(r.cash_in_hand)}</span>
                  {r.cash_in_hand > 0 && (
                    <Button size="sm" variant="secondary" onClick={() => collectCash(r.id)}>
                      {t('admin.collect')}
                    </Button>
                  )}
                </div>
              </td>
              <td className="px-5 py-3">
                <StatusPill tone={TONE[r.status]}>{t(`admin.rs.${r.status}`)}</StatusPill>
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
    </>
  )
}

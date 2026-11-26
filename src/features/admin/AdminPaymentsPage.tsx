import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Banknote, Bike, Check, Clock, PauseCircle, Percent, RotateCcw, Store, X } from 'lucide-react'
import { PageHeader, Panel, Segmented, StatCard, StatusPill, Table, type PillTone } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { formatDateTime, formatPKR } from '@/lib/format'
import { REVENUE_30D, refundsStore, setRefund, setSettlement, settlementsStore, type Refund, type Settlement } from '@/mocks/admin'

const S_TONE: Record<Settlement['status'], PillTone> = { pending: 'warning', paid: 'success', on_hold: 'danger' }
const R_TONE: Record<Refund['status'], PillTone> = { requested: 'warning', approved: 'success', declined: 'neutral' }

export default function AdminPaymentsPage() {
  const { t, i18n } = useTranslation()
  const settlements = settlementsStore.useStore()
  const refunds = refundsStore.useStore()
  const [tab, setTab] = useState<'pending' | 'history'>('pending')

  const due = settlements.filter((s) => s.status !== 'paid')
  const rows = tab === 'pending' ? due : settlements.filter((s) => s.status === 'paid')
  const gmv30 = REVENUE_30D.reduce((s, d) => s + d.gmv, 0)

  return (
    <>
      <PageHeader title={t('admin.paymentsTitle')} lead={t('admin.paymentsLead')} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Banknote />} label={t('admin.gmv30')} value={formatPKR(gmv30)} />
        <StatCard icon={<Percent />} label={t('admin.commission30')} value={formatPKR(Math.round(gmv30 * 0.88 * 0.15))} tone="success" />
        <StatCard icon={<Clock />} label={t('admin.payoutsDue')} value={formatPKR(due.reduce((s, x) => s + x.amount, 0))} tone="saffron" />
        <StatCard icon={<RotateCcw />} label={t('admin.refundsOpen')} value={refunds.filter((r) => r.status === 'requested').length} tone="navy" />
      </div>

      <div className="mt-6 space-y-6">
        <Panel
          title={t('admin.settlements')}
          lead={t('admin.settlementsLead')}
          bodyClassName="p-0"
          action={
            <Segmented
              label={t('admin.settlements')}
              value={tab}
              onChange={setTab}
              options={[
                { value: 'pending', label: t('admin.due'), count: due.length },
                { value: 'history', label: t('admin.paid') },
              ]}
            />
          }
        >
          <Table
            minWidth={820}
            head={[{ label: t('admin.th.payee') }, { label: t('admin.th.period') }, { label: t('admin.th.account') }, { label: t('admin.th.amount'), end: true }, { label: t('partner.th.status'), end: true }]}
          >
            {rows.map((s) => (
              <tr key={s.id} className="hover:bg-surface-50">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-md bg-surface-100 text-ink-muted">{s.party === 'rider' ? <Bike className="size-4" aria-hidden /> : <Store className="size-4" aria-hidden />}</span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{s.name}</p>
                      <p className="text-label text-ink-muted">
                        {t(`admin.party.${s.party}`)} · {t('admin.nOrders', { count: s.orders })}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-3">{s.period}</td>
                <td className="px-5 py-3">
                  <p className="whitespace-nowrap">{s.bank}</p>
                  <p className="text-label text-ink-muted tabular">•••• {s.iban_last4}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-end font-semibold tabular">{formatPKR(s.amount)}</td>
                <td className="px-5 py-3 text-end">
                  {s.status === 'paid' ? (
                    <StatusPill tone="success">{t('admin.ss.paid')}</StatusPill>
                  ) : (
                    <div className="flex items-center justify-end gap-2">
                      <StatusPill tone={S_TONE[s.status]}>{t(`admin.ss.${s.status}`)}</StatusPill>
                      <div className="flex gap-1.5">
                        {s.status === 'pending' && (
                          <Button size="sm" variant="ghost" icon={<PauseCircle className="size-4" />} onClick={() => setSettlement(s.id, 'on_hold')}>
                            {t('admin.hold')}
                          </Button>
                        )}
                        <Button size="sm" icon={<Check className="size-4" />} onClick={() => setSettlement(s.id, 'paid')}>
                          {t('admin.markPaid')}
                        </Button>
                      </div>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-ink-muted">
                  {t('admin.allSettled')}
                </td>
              </tr>
            )}
          </Table>
        </Panel>

        <Panel title={t('admin.refunds')} lead={t('admin.refundsLead')} bodyClassName="p-0">
          <ul className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
            {refunds.map((r) => (
              <li key={r.id} className="flex flex-col rounded-md border border-border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{r.customer}</p>
                    <p className="text-label text-ink-muted">
                      <span className="tabular">{r.order_number}</span> · {formatDateTime(r.created_at, i18n.language)}
                    </p>
                  </div>
                  <span className="shrink-0 font-display text-h3 font-bold tabular">{formatPKR(r.amount)}</span>
                </div>
                <p className="mt-2 rounded-md bg-surface-50 px-3 py-2 text-body-sm">“{r.reason}”</p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                  <StatusPill tone={R_TONE[r.status]}>{t(`admin.rfs.${r.status}`)}</StatusPill>
                  {r.status === 'requested' && (
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="ghost" icon={<X className="size-4" />} onClick={() => setRefund(r.id, 'declined')}>
                        {t('admin.decline')}
                      </Button>
                      <Button size="sm" icon={<Check className="size-4" />} onClick={() => setRefund(r.id, 'approved')}>
                        {t('admin.approve')}
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  )
}

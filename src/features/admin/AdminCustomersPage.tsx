import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, Ban, Crown, Mail, Phone, Undo2, UserPlus, Users, Wallet } from 'lucide-react'
import { PageHeader, Panel, SearchField, Segmented, StatCard, StatusPill, Table } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/primitives'
import { formatDate, formatPKR } from '@/lib/format'
import { TODAY, customersStore, setCustomerStatus } from '@/mocks/admin'

type Filter = 'all' | 'vip' | 'risk' | 'blocked'
const isVip = (spent: number) => spent >= 40000

export default function AdminCustomersPage() {
  const { t, i18n } = useTranslation()
  const customers = customersStore.useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')

  const needle = q.trim().toLowerCase()
  const rows = customers
    .filter((c) => (filter === 'vip' ? isVip(c.spent) : filter === 'risk' ? c.cancellations >= 1 : filter === 'blocked' ? c.status === 'blocked' : true))
    .filter((c) => !needle || [c.name, c.email, c.phone, c.area].some((s) => s.toLowerCase().includes(needle)))
    .sort((a, b) => b.spent - a.spent)
  const total = customers.reduce((s, c) => s + c.spent, 0)
  const orders = customers.reduce((s, c) => s + c.orders, 0)

  return (
    <>
      <PageHeader title={t('admin.customersTitle')} lead={t('admin.customersLead')} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Users />} label={t('admin.totalCustomers')} value={TODAY.total_customers.toLocaleString()} />
        <StatCard icon={<UserPlus />} label={t('admin.newCustomers')} value={TODAY.new_customers} delta={TODAY.new_customers_delta} deltaLabel={t('partner.vsLastWeek')} tone="success" />
        <StatCard icon={<Wallet />} label={t('admin.avgOrderValue')} value={formatPKR(Math.round(total / Math.max(1, orders)))} tone="saffron" />
        <StatCard icon={<Crown />} label={t('admin.vipCustomers')} value={customers.filter((c) => isVip(c.spent)).length} tone="navy" />
      </div>

      <div className="mb-4 mt-8 flex flex-wrap items-center gap-3">
        <Segmented
          label={t('admin.customersTitle')}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t('admin.f.all'), count: customers.length },
            { value: 'vip', label: t('admin.vip') },
            { value: 'risk', label: t('admin.atRisk') },
            { value: 'blocked', label: t('admin.blocked'), count: customers.filter((c) => c.status === 'blocked').length },
          ]}
        />
        <SearchField value={q} onChange={setQ} placeholder={t('admin.searchCustomers')} className="ms-auto w-full sm:w-72" />
      </div>

      <Panel bodyClassName="p-0">
        <Table
          minWidth={900}
          head={[
            { label: t('partner.th.customer') },
            { label: t('admin.area') },
            { label: t('admin.th.orders'), end: true },
            { label: t('admin.th.spent'), end: true },
            { label: t('admin.th.lastOrder') },
            { label: t('partner.th.status') },
            { label: <span className="sr-only">{t('admin.actions')}</span>, end: true },
          ]}
        >
          {rows.map((c) => (
            <tr key={c.id} className="hover:bg-surface-50">
              <td className="px-5 py-3">
                <div className="flex items-center gap-3">
                  <Avatar name={c.name} size={36} />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate font-semibold">
                      {c.name}
                      {isVip(c.spent) && <Crown className="size-3.5 text-saffron-500" aria-label={t('admin.vip')} />}
                    </p>
                    <p className="flex items-center gap-2 text-label text-ink-muted">
                      <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1 hover:text-brand-600">
                        <Phone className="size-3" aria-hidden />
                        <span className="tabular">{c.phone}</span>
                      </a>
                      <a href={`mailto:${c.email}`} className="hover:text-brand-600" aria-label={c.email}>
                        <Mail className="size-3" />
                      </a>
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-3">{c.area}</td>
              <td className="px-5 py-3 text-end tabular">
                {c.orders}
                {c.cancellations > 0 && (
                  <span className="ms-2 inline-flex items-center gap-0.5 text-label font-semibold text-danger-600">
                    <AlertTriangle className="size-3" aria-hidden />
                    {t('admin.nCancelled', { count: c.cancellations })}
                  </span>
                )}
              </td>
              <td className="px-5 py-3 text-end font-semibold tabular">{formatPKR(c.spent)}</td>
              <td className="px-5 py-3 text-ink-muted">{c.last_order_at ? formatDate(c.last_order_at, i18n.language) : t('admin.never')}</td>
              <td className="px-5 py-3">
                <StatusPill tone={c.status === 'active' ? 'success' : 'danger'}>{t(`admin.cs.${c.status}`)}</StatusPill>
              </td>
              <td className="px-5 py-3 text-end">
                {c.status === 'active' ? (
                  <Button size="sm" variant="ghost" className="text-danger-600" icon={<Ban className="size-4" />} onClick={() => window.confirm(t('admin.confirmBlock', { name: c.name })) && setCustomerStatus(c.id, 'blocked')}>
                    {t('admin.block')}
                  </Button>
                ) : (
                  <Button size="sm" variant="secondary" icon={<Undo2 className="size-4" />} onClick={() => setCustomerStatus(c.id, 'active')}>
                    {t('admin.unblock')}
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
    </>
  )
}

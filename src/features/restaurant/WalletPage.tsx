import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { ArrowDownLeft, ArrowUpRight, Banknote, Building2, Download, Landmark, Percent, RefreshCcw } from 'lucide-react'
import { PageHeader, Panel, Segmented, StatCard } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Alert, Input } from '@/components/ui/primitives'
import { formatDateTime, formatPKR } from '@/lib/format'
import { COMMISSION_RATE, profileStore, requestPayout, walletBalance, walletStore, type TxType } from '@/mocks/partner'

const TX_ICON: Record<TxType, { icon: typeof Banknote; cls: string }> = {
  earning: { icon: ArrowDownLeft, cls: 'bg-success-50 text-success-600' },
  commission: { icon: Percent, cls: 'bg-surface-100 text-ink-muted' },
  payout: { icon: Landmark, cls: 'bg-brand-50 text-brand-600' },
  adjustment: { icon: RefreshCcw, cls: 'bg-saffron-50 text-saffron-700' },
}

type Filter = 'all' | TxType

export default function WalletPage() {
  const { t, i18n } = useTranslation()
  const txs = walletStore.useStore()
  const profile = profileStore.useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [open, setOpen] = useState(false)

  const balance = walletBalance(txs)
  const processing = txs.filter((x) => x.status === 'processing').reduce((s, x) => s - x.amount, 0)
  const available = balance - processing
  const earned = txs.filter((x) => x.type === 'earning').reduce((s, x) => s + x.amount, 0)
  const commission = -txs.filter((x) => x.type === 'commission').reduce((s, x) => s + x.amount, 0)
  const paidOut = -txs.filter((x) => x.type === 'payout' && x.status === 'completed').reduce((s, x) => s + x.amount, 0)
  const list = filter === 'all' ? txs : txs.filter((x) => x.type === filter)

  return (
    <>
      <PageHeader
        title={t('partner.walletTitle')}
        lead={t('partner.walletLead', { rate: COMMISSION_RATE * 100 })}
        actions={
          <Button variant="secondary" icon={<Download className="size-4" />}>
            {t('partner.statement')}
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative flex flex-col overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-raised sm:p-8">
          <div className="absolute -end-20 -top-24 size-72 rounded-full bg-brand-600/50 blur-3xl" aria-hidden />
          <div className="absolute -bottom-28 start-10 size-64 rounded-full bg-saffron-500/25 blur-3xl" aria-hidden />
          <div className="relative flex flex-1 flex-col">
            <p className="text-body-sm font-semibold text-white/70">{t('partner.available')}</p>
            <p className="mt-1 font-display text-[44px] leading-[52px] font-extrabold tabular">{formatPKR(available)}</p>
            {processing > 0 && <p className="mt-1 text-body-sm text-saffron-500">{t('partner.processing', { amount: formatPKR(processing) })}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button variant="accent" size="lg" onClick={() => setOpen(true)} disabled={available < 1000} icon={<ArrowUpRight className="size-5" />}>
                {t('partner.requestPayout')}
              </Button>
              <span className="text-body-sm text-white/70">{t('partner.nextSettlement')}</span>
            </div>
            <div className="mt-8 flex items-center gap-3 rounded-md bg-white/10 p-3 backdrop-blur lg:mt-auto">
              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-white/10">
                <Building2 className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-body-sm font-semibold">{profile.bank_name}</span>
                <span className="block truncate text-label text-white/70 tabular">
                  {profile.account_title} · ****{profile.iban.slice(-4)}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          <StatCard icon={<Banknote />} label={t('partner.earned')} value={formatPKR(earned)} tone="success" />
          <StatCard icon={<Percent />} label={t('partner.commissionPaid')} value={formatPKR(commission)} tone="saffron" />
          <StatCard icon={<Landmark />} label={t('partner.paidOut')} value={formatPKR(paidOut)} tone="brand" />
        </div>
      </div>

      <Panel
        className="mt-6"
        title={t('partner.transactions')}
        action={
          <Segmented
            label={t('partner.transactions')}
            value={filter}
            onChange={setFilter}
            options={(['all', 'earning', 'commission', 'payout'] as Filter[]).map((f) => ({ value: f, label: t(`partner.tx.${f}`) }))}
          />
        }
        bodyClassName="p-0"
      >
        <ul className="divide-y divide-border">
          {list.map((x) => {
            const I = TX_ICON[x.type]
            return (
              <li key={x.id} className="flex items-center gap-4 px-5 py-3.5">
                <span className={clsx('grid size-10 shrink-0 place-items-center rounded-full', I.cls)}>
                  <I.icon className="size-[18px]" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{t(`partner.tx.${x.type}`)}</p>
                  <p className="truncate text-body-sm text-ink-muted">
                    {x.ref} · {formatDateTime(x.created_at, i18n.language)}
                  </p>
                </div>
                <div className="shrink-0 text-end">
                  <p className={clsx('font-bold tabular', x.amount > 0 ? 'text-success-600' : 'text-ink')}>
                    {x.amount > 0 ? '+' : '−'}
                    {formatPKR(Math.abs(x.amount))}
                  </p>
                  {x.status === 'processing' && <p className="text-label font-semibold text-saffron-700">{t('partner.inProcess')}</p>}
                </div>
              </li>
            )
          })}
        </ul>
      </Panel>

      <PayoutModal open={open} onClose={() => setOpen(false)} max={available} />
    </>
  )
}

function PayoutModal({ open, onClose, max }: { open: boolean; onClose: () => void; max: number }) {
  const { t } = useTranslation()
  const profile = profileStore.useStore()
  const [amount, setAmount] = useState(0)
  const [done, setDone] = useState(false)
  const close = () => {
    setDone(false)
    setAmount(0)
    onClose()
  }
  const invalid = amount < 1000 || amount > max
  return (
    <Modal
      open={open}
      onClose={close}
      title={t('partner.requestPayout')}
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
              requestPayout(amount)
              setDone(true)
            }}
          >
            {t('partner.confirmPayout', { amount: formatPKR(amount || 0) })}
          </Button>
        )
      }
    >
      <div className="space-y-4 p-5">
        {done ? (
          <Alert tone="success">{t('partner.payoutSent', { amount: formatPKR(amount) })}</Alert>
        ) : (
          <>
            <Input
              label={t('partner.amount')}
              type="number"
              inputMode="numeric"
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value))}
              hint={t('partner.payoutHint', { max: formatPKR(max) })}
              error={amount > max ? t('partner.overBalance') : undefined}
            />
            <div className="flex flex-wrap gap-2">
              {[0.25, 0.5, 1].map((f) => (
                <button key={f} type="button" onClick={() => setAmount(Math.floor((max * f) / 100) * 100)} className="h-8 rounded-pill border border-border px-3 text-body-sm font-semibold hover:bg-surface-100">
                  {f === 1 ? t('partner.all') : `${f * 100}%`}
                </button>
              ))}
            </div>
            <div className="rounded-md bg-surface-50 p-3 text-body-sm">
              <p className="font-semibold">{profile.bank_name}</p>
              <p className="text-ink-muted tabular">{profile.iban.replace(/(.{4})/g, '$1 ').trim()}</p>
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}

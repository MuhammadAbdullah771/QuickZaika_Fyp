import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Bike, Check, MapPinned, Percent, Plus, ShieldAlert, Truck, UserCog } from 'lucide-react'
import { PageHeader, Panel, StatusPill } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Avatar, Input, Toggle } from '@/components/ui/primitives'
import { formatPKR } from '@/lib/format'
import { minutesAgo, useNow } from '@/features/restaurant/orderUtils'
import { STAFF, platformStore, type PlatformSettings } from '@/mocks/admin'
import { useSession } from '@/features/auth/session'

export default function AdminSettingsPage() {
  const { t } = useTranslation()
  const now = useNow()
  // The super admin account is only listed to the super admin.
  const viewer = useSession()
  const saved = platformStore.useStore()
  const [s, setS] = useState<PlatformSettings>(saved)
  const [done, setDone] = useState(false)
  const dirty = JSON.stringify(s) !== JSON.stringify(saved)
  const set = <K extends keyof PlatformSettings>(k: K, v: PlatformSettings[K]) => {
    setS((x) => ({ ...x, [k]: v }))
    setDone(false)
  }
  const num = (k: keyof PlatformSettings) => ({
    type: 'number' as const,
    inputMode: 'numeric' as const,
    value: s[k] as number,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, Math.max(0, Number(e.target.value) || 0) as never),
  })
  const save = () => {
    platformStore.set(s)
    setDone(true)
  }
  const sample = (km: number) => Math.min(s.max_fee, Math.max(s.min_fee, s.base_fee + Math.round(km * s.per_km)))

  return (
    <>
      <PageHeader
        title={t('admin.settingsTitle')}
        lead={t('admin.settingsLead')}
        actions={
          <>
            {done && !dirty && (
              <span className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-success-600" role="status">
                <Check className="size-4" aria-hidden />
                {t('admin.saved')}
              </span>
            )}
            <Button variant="ghost" disabled={!dirty} onClick={() => setS(saved)}>
              {t('admin.discard')}
            </Button>
            <Button disabled={!dirty} onClick={save}>
              {t('admin.saveChanges')}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        <Section icon={<Percent />} title={t('admin.commissionTitle')} lead={t('admin.commissionLead')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={t('admin.restaurantCommission')} {...num('commission')} trailing="%" />
            <Input label={t('admin.homeChefCommission')} {...num('home_chef_commission')} trailing="%" />
          </div>
          <p className="mt-3 rounded-md bg-surface-50 px-3 py-2 text-body-sm text-ink-muted">{t('admin.commissionExample', { amount: formatPKR(Math.round(2000 * (s.commission / 100))) })}</p>
        </Section>

        <Section icon={<Truck />} title={t('admin.feeTitle')} lead={t('admin.feeLead')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={t('admin.baseFee')} {...num('base_fee')} trailing="Rs" />
            <Input label={t('admin.perKm')} {...num('per_km')} trailing="Rs/km" />
            <Input label={t('admin.minFee')} {...num('min_fee')} trailing="Rs" />
            <Input label={t('admin.maxFee')} {...num('max_fee')} trailing="Rs" />
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
            {[1, 3, 5, 8].map((km) => (
              <div key={km} className="rounded-md border border-border px-2 py-2.5">
                <p className="text-label text-ink-muted tabular">{km} km</p>
                <p className="font-semibold tabular">{formatPKR(sample(km))}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section icon={<Bike />} title={t('admin.riderPayTitle')} lead={t('admin.riderPayLead')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={t('admin.riderBase')} {...num('rider_base')} trailing="Rs" />
            <Input label={t('admin.riderPerKm')} {...num('rider_per_km')} trailing="Rs/km" />
            <Input label={t('admin.codLimit')} {...num('cod_limit')} trailing="Rs" hint={t('admin.codLimitHint')} />
            <Input label={t('admin.autoCancel')} {...num('auto_cancel_minutes')} trailing="min" hint={t('admin.autoCancelHint')} />
          </div>
        </Section>

        <Section icon={<MapPinned />} title={t('admin.areasTitle')} lead={t('admin.areasLead')}>
          <Input label={t('admin.maxRadius')} {...num('max_radius_km')} trailing="km" className="sm:max-w-[50%]" />
          <ul className="mt-4 flex flex-wrap gap-2">
            {Object.entries(s.areas).map(([a, on]) => (
              <li key={a}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => set('areas', { ...s.areas, [a]: !on })}
                  className={clsx(
                    'inline-flex h-9 items-center gap-1.5 rounded-pill border px-3.5 text-body-sm font-semibold transition-colors',
                    on ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-border-strong bg-surface-0 text-ink-muted hover:border-ink-muted',
                  )}
                >
                  {on ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
                  {a}
                </button>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={<ShieldAlert />} title={t('admin.platformTitle')} lead={t('admin.platformLead')}>
          <div className="space-y-4">
            <Toggle checked={s.new_signups} onChange={(v) => set('new_signups', v)} label={t('admin.newSignups')} description={t('admin.newSignupsHint')} />
            <Toggle checked={s.maintenance} onChange={(v) => set('maintenance', v)} label={t('admin.maintenance')} description={t('admin.maintenanceHint')} />
            {s.maintenance && <p className="rounded-md bg-danger-50 px-3 py-2 text-body-sm font-semibold text-danger-600">{t('admin.maintenanceWarn')}</p>}
            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <Input label={t('admin.supportPhone')} value={s.support_phone} onChange={(e) => set('support_phone', e.target.value)} />
              <Input label={t('admin.supportEmail')} type="email" value={s.support_email} onChange={(e) => set('support_email', e.target.value)} />
            </div>
          </div>
        </Section>

        <Section
          icon={<UserCog />}
          title={t('admin.staffTitle')}
          lead={t('admin.staffLead')}
          action={
            <Button size="sm" variant="secondary" icon={<Plus className="size-4" />}>
              {t('admin.invite')}
            </Button>
          }
          flush
        >
          <ul className="divide-y divide-border">
            {STAFF.filter((m) => m.role !== 'super_admin' || viewer?.role === 'super_admin').map((m) => {
              const mins = minutesAgo(m.last_active, now)
              return (
                <li key={m.id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={m.name} size={38} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{m.name}</span>
                    <span className="block truncate text-label text-ink-muted">{m.email}</span>
                  </span>
                  <span className="hidden text-label text-ink-muted sm:block">{mins < 2 ? t('admin.activeNow') : mins < 60 ? t('partner.minAgo', { count: mins }) : t('admin.hAgo', { count: Math.floor(mins / 60) })}</span>
                  <StatusPill tone={m.role === 'super_admin' ? 'brand' : m.role === 'admin' ? 'neutral' : 'success'}>{t(`admin.staffRole.${m.role}`)}</StatusPill>
                </li>
              )
            })}
          </ul>
        </Section>
      </div>
    </>
  )
}

function Section({ icon, title, lead, action, children, flush }: { icon: ReactNode; title: string; lead: string; action?: ReactNode; children: ReactNode; flush?: boolean }) {
  return (
    <Panel
      title={
        <span className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-600 [&>svg]:size-[18px]" aria-hidden>
            {icon}
          </span>
          {title}
        </span>
      }
      lead={lead}
      action={action}
      bodyClassName={flush ? 'p-0' : undefined}
    >
      {children}
    </Panel>
  )
}

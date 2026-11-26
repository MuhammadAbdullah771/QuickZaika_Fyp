import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Bell, Camera, Check, Landmark, Store, Truck } from 'lucide-react'
import { PageHeader } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Toggle } from '@/components/ui/primitives'
import { isPkMobile } from '@/lib/validation'
import { MY_RESTAURANT, profileStore, type PartnerProfile } from '@/mocks/partner'

function Section({ icon, title, lead, children }: { icon: ReactNode; title: string; lead: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 border-b border-border py-8 first:pt-0 last:border-0 lg:grid-cols-[280px_1fr] lg:gap-10">
      <div className="flex gap-3 lg:block">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-600 lg:mb-3 [&>svg]:size-5" aria-hidden>
          {icon}
        </span>
        <div>
          <h2 className="text-h3 font-bold">{title}</h2>
          <p className="text-body-sm text-ink-muted">{lead}</p>
        </div>
      </div>
      <div className="rounded-lg border border-border bg-surface-0 p-5 shadow-card sm:p-6">{children}</div>
    </section>
  )
}

export default function SettingsPage() {
  const { t } = useTranslation()
  const saved = profileStore.useStore()
  const [v, setV] = useState<PartnerProfile>(saved)
  const [flash, setFlash] = useState(false)
  const set = (p: Partial<PartnerProfile>) => setV((x) => ({ ...x, ...p }))
  const dirty = JSON.stringify(v) !== JSON.stringify(saved)
  const phoneErr = v.phone && !isPkMobile(v.phone) ? t('validation.phone') : undefined
  const ibanErr = v.iban && !/^PK\d{2}[A-Z]{4}\d{16}$/.test(v.iban.replace(/\s/g, '')) ? t('partner.ibanInvalid') : undefined

  const save = () => {
    if (phoneErr || ibanErr) return
    profileStore.set({ ...v, iban: v.iban.replace(/\s/g, '') })
    setFlash(true)
    setTimeout(() => setFlash(false), 1800)
  }

  return (
    <>
      <PageHeader title={t('partner.settingsTitle')} lead={t('partner.settingsLead')} />

      <Section icon={<Store />} title={t('partner.profile')} lead={t('partner.profileLead')}>
        <div className="relative mb-12 h-36 overflow-hidden rounded-md sm:h-44">
          <img src={MY_RESTAURANT.cover_url ?? ''} alt="" className="size-full object-cover" />
          <button type="button" className="absolute end-3 top-3 inline-flex items-center gap-1.5 rounded-pill bg-navy-900/75 px-3 py-1.5 text-label font-semibold text-white backdrop-blur hover:bg-navy-900">
            <Camera className="size-3.5" aria-hidden />
            {t('partner.changeCover')}
          </button>
        </div>
        <div className="-mt-[5.5rem] mb-6 ms-4 flex items-end gap-3">
          <span className="relative grid size-20 place-items-center rounded-lg border-4 border-surface-0 bg-navy-900 font-display text-h2 font-extrabold text-saffron-500 shadow-raised">
            LN
            <span className="absolute -bottom-1 -end-1 grid size-7 place-items-center rounded-full bg-brand-600 text-white ring-2 ring-surface-0">
              <Camera className="size-3.5" aria-hidden />
            </span>
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('partner.restaurantName')} value={v.name} onChange={(e) => set({ name: e.target.value })} />
          <Input label={t('partner.restaurantNameUrdu')} value={v.name_urdu} onChange={(e) => set({ name_urdu: e.target.value })} dir="rtl" />
          <Textarea label={t('partner.description')} value={v.description} onChange={(e) => set({ description: e.target.value })} className="sm:col-span-2" />
          <Input label={t('auth.phone')} value={v.phone} onChange={(e) => set({ phone: e.target.value })} error={phoneErr} inputMode="tel" />
          <Input label={t('partner.area')} value={v.area} onChange={(e) => set({ area: e.target.value })} />
          <Input label={t('partner.address')} value={v.address} onChange={(e) => set({ address: e.target.value })} className="sm:col-span-2" />
        </div>
      </Section>

      <Section icon={<Truck />} title={t('partner.deliverySettings')} lead={t('partner.deliveryLead')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('partner.minOrder')} type="number" inputMode="numeric" value={v.min_order_amount} onChange={(e) => set({ min_order_amount: Number(e.target.value) })} trailing={<span className="pe-2 text-body-sm text-ink-muted">PKR</span>} />
          <Input label={t('partner.deliveryTime')} type="number" inputMode="numeric" value={v.delivery_time_minutes} onChange={(e) => set({ delivery_time_minutes: Number(e.target.value) })} trailing={<span className="pe-3 text-body-sm text-ink-muted">min</span>} />
          <div className="sm:col-span-2">
            <Toggle checked={v.accepts_pickup} onChange={(x) => set({ accepts_pickup: x })} label={t('partner.acceptsPickup')} description={t('partner.acceptsPickupHint')} />
          </div>
          <p className="rounded-md bg-surface-50 p-3 text-body-sm text-ink-muted sm:col-span-2">{t('partner.feeNote')}</p>
        </div>
      </Section>

      <Section icon={<Landmark />} title={t('partner.bank')} lead={t('partner.bankLead')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('partner.bankName')} value={v.bank_name} onChange={(e) => set({ bank_name: e.target.value })} />
          <Input label={t('partner.accountTitle')} value={v.account_title} onChange={(e) => set({ account_title: e.target.value })} />
          <Input label="IBAN" value={v.iban} onChange={(e) => set({ iban: e.target.value.toUpperCase() })} error={ibanErr} className="sm:col-span-2" hint="PK36 MEZN 0001 2345 6789 4521" />
        </div>
      </Section>

      <Section icon={<Bell />} title={t('partner.notifications')} lead={t('partner.notificationsLead')}>
        <div className="space-y-5">
          <Toggle checked={v.notify_sound} onChange={(x) => set({ notify_sound: x })} label={t('partner.nSound')} description={t('partner.nSoundHint')} />
          <Toggle checked={v.notify_sms} onChange={(x) => set({ notify_sms: x })} label={t('partner.nSms')} description={t('partner.nSmsHint')} />
          <Toggle checked={v.notify_email} onChange={(x) => set({ notify_email: x })} label={t('partner.nEmail')} description={t('partner.nEmailHint')} />
        </div>
      </Section>

      {(dirty || flash) && (
        <div className="sticky bottom-4 z-30 mt-4 flex items-center justify-between gap-3 rounded-lg bg-navy-900 p-3 ps-5 text-white shadow-raised">
          <p className="text-body-sm font-semibold">{flash ? t('partner.saved') : t('partner.unsaved')}</p>
          <div className="flex gap-2">
            {!flash && (
              <Button variant="ghost" className="text-white hover:bg-white/10" onClick={() => setV(saved)}>
                {t('partner.discard')}
              </Button>
            )}
            <Button variant="accent" onClick={save} disabled={flash} icon={flash ? <Check className="size-4" /> : undefined}>
              {t('partner.saveChanges')}
            </Button>
          </div>
        </div>
      )}
    </>
  )
}

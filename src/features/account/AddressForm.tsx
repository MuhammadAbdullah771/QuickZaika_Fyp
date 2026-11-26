import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Address } from '@/types/domain'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Chip, Input, Select, Toggle } from '@/components/ui/primitives'
import { saveAddress } from '@/mocks/api'
import { isPkMobile } from '@/lib/validation'

const AREAS = ['Gulberg', 'Gulberg III', 'DHA Phase 5', 'Johar Town', 'Model Town', 'Bahria Town', 'Wapda Town', 'Faisal Town', 'Township', 'Cantt']

export function AddressModal({ open, onClose, initial, defaults }: { open: boolean; onClose: () => void; initial?: Address | null; defaults?: { name: string; phone: string } }) {
  if (!open) return null
  return <AddressModalInner onClose={onClose} initial={initial} defaults={defaults} />
}

function AddressModalInner({ onClose, initial, defaults }: { onClose: () => void; initial?: Address | null; defaults?: { name: string; phone: string } }) {
  const { t } = useTranslation()
  const [v, setV] = useState({
    label: initial?.label ?? 'Home',
    recipient_name: initial?.recipient_name ?? defaults?.name ?? '',
    phone: initial?.phone ?? defaults?.phone ?? '',
    address_line: initial?.address_line ?? '',
    area: initial?.area ?? AREAS[0]!,
    city: initial?.city ?? 'Lahore',
    landmark: initial?.landmark ?? '',
    is_default: initial?.is_default ?? false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = <K extends keyof typeof v>(k: K, val: (typeof v)[K]) => setV((p) => ({ ...p, [k]: val }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!v.recipient_name.trim()) errs.recipient_name = t('validation.required')
    if (!isPkMobile(v.phone)) errs.phone = t('validation.phone')
    if (v.address_line.trim().length < 6) errs.address_line = t('validation.address')
    setErrors(errs)
    if (Object.keys(errs).length) return
    saveAddress({ ...v, id: initial?.id, landmark: v.landmark || null })
    onClose()
  }

  return (
    <Modal open onClose={onClose} title={initial ? t('address.edit') : t('address.add')}>
      <form onSubmit={submit} className="space-y-4 p-5" noValidate>
        <div>
          <p className="mb-1.5 text-body-sm font-semibold">{t('address.label')}</p>
          <div className="flex flex-wrap gap-2">
            {['Home', 'Work', 'Other'].map((l) => (
              <Chip key={l} active={v.label === l} onClick={() => set('label', l)}>
                {t(`address.labels.${l}`)}
              </Chip>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('address.recipient')} value={v.recipient_name} onChange={(e) => set('recipient_name', e.target.value)} error={errors.recipient_name} autoComplete="name" />
          <Input label={t('auth.phone')} value={v.phone} onChange={(e) => set('phone', e.target.value)} error={errors.phone} inputMode="tel" placeholder="03XX XXXXXXX" autoComplete="tel" />
        </div>
        <Input label={t('address.line')} value={v.address_line} onChange={(e) => set('address_line', e.target.value)} error={errors.address_line} placeholder={t('address.linePlaceholder')} autoComplete="street-address" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label={t('address.area')} value={v.area} onChange={(e) => set('area', e.target.value)}>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </Select>
          <Select label={t('address.city')} value={v.city} onChange={(e) => set('city', e.target.value)}>
            <option>Lahore</option>
          </Select>
        </div>
        <Input label={t('address.landmark')} value={v.landmark ?? ''} onChange={(e) => set('landmark', e.target.value)} placeholder={t('address.landmarkPlaceholder')} />
        <Toggle checked={v.is_default} onChange={(x) => set('is_default', x)} label={t('address.makeDefault')} />
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" block onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" block>
            {t('common.save')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

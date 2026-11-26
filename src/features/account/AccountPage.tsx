import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { Heart, LogOut, MapPin, Pencil, Plus, Trash2, User } from 'lucide-react'
import type { Address } from '@/types/domain'
import { Button } from '@/components/ui/Button'
import { Alert, Avatar, Card, EmptyState, Input, Tag } from '@/components/ui/primitives'
import { isEmail, isPkMobile } from '@/lib/validation'
import { addressesStore, deleteAddress, favoritesStore, fetchRestaurants } from '@/mocks/api'
import { logout, updateProfile, useSession } from '@/features/auth/session'
import { RestaurantCard } from '@/features/storefront/RestaurantCard'
import { AddressModal } from './AddressForm'

type Tab = 'profile' | 'addresses' | 'favorites'

export default function AccountPage() {
  const { t } = useTranslation()
  const user = useSession()!
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'profile'

  const tabs: { id: Tab; icon: typeof User; label: string }[] = [
    { id: 'profile', icon: User, label: t('account.profile') },
    { id: 'addresses', icon: MapPin, label: t('account.addresses') },
    { id: 'favorites', icon: Heart, label: t('account.favorites') },
  ]

  return (
    <div className="container-page py-6 md:py-10">
      <div className="flex items-center gap-4">
        <Avatar src={user.avatar_url} name={user.name} size={64} />
        <div className="min-w-0">
          <h1 className="truncate text-h1 font-extrabold">{user.name}</h1>
          <p className="truncate text-body-sm text-ink-muted">{user.email}</p>
        </div>
      </div>

      <div className="mt-8 grid items-start gap-6 md:grid-cols-[220px_1fr]">
        <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-col md:px-0" aria-label={t('account.title')}>
          {tabs.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => setParams({ tab: id }, { replace: true })}
              className={clsx(
                'inline-flex h-11 shrink-0 items-center gap-3 rounded-md px-4 text-body-sm font-semibold',
                tab === id ? 'bg-brand-50 text-brand-600' : 'text-ink-muted hover:bg-surface-100 hover:text-ink',
              )}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/')
            }}
            className="inline-flex h-11 shrink-0 items-center gap-3 rounded-md px-4 text-body-sm font-semibold text-danger-600 hover:bg-danger-50"
          >
            <LogOut className="size-4" aria-hidden />
            {t('auth.logout')}
          </button>
        </nav>

        <div className="min-w-0">
          {tab === 'profile' && <ProfileTab />}
          {tab === 'addresses' && <AddressesTab />}
          {tab === 'favorites' && <FavoritesTab />}
        </div>
      </div>
    </div>
  )
}

function ProfileTab() {
  const { t } = useTranslation()
  const user = useSession()!
  const [v, setV] = useState({ name: user.name, email: user.email, phone: user.phone })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (v.name.trim().length < 2) errs.name = t('validation.required')
    if (!isEmail(v.email)) errs.email = t('validation.email')
    if (!isPkMobile(v.phone)) errs.phone = t('validation.phone')
    setErrors(errs)
    if (Object.keys(errs).length) return
    updateProfile({ name: v.name.trim(), email: v.email.trim(), phone: v.phone })
    setSaved(true)
  }

  return (
    <Card as="section" className="p-5 md:p-6">
      <h2 className="text-h3 font-bold">{t('account.profile')}</h2>
      <form onSubmit={submit} className="mt-5 grid max-w-xl gap-4" noValidate onChange={() => setSaved(false)}>
        <Input label={t('auth.name')} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} error={errors.name} autoComplete="name" />
        <Input label={t('auth.email')} type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} error={errors.email} autoComplete="email" />
        <Input label={t('auth.phone')} value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} error={errors.phone} inputMode="tel" autoComplete="tel" />
        {saved && <Alert tone="success">{t('account.saved')}</Alert>}
        <div>
          <Button type="submit">{t('common.save')}</Button>
        </div>
      </form>
    </Card>
  )
}

function AddressesTab() {
  const { t } = useTranslation()
  const user = useSession()!
  const list = addressesStore.useStore()
  const [editing, setEditing] = useState<Address | null | 'new'>(null)

  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-h3 font-bold">{t('account.addresses')}</h2>
        <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>
          {t('address.add')}
        </Button>
      </div>
      {list.length === 0 ? (
        <EmptyState icon={<MapPin />} title={t('account.noAddresses')} />
      ) : (
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          {list.map((a) => (
            <li key={a.id}>
              <Card className="h-full p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="flex items-center gap-2 font-semibold">
                    <MapPin className="size-4 text-brand-600" aria-hidden />
                    {t(`address.labels.${a.label}`, { defaultValue: a.label })}
                    {a.is_default && <Tag tone="brand">{t('address.default')}</Tag>}
                  </p>
                  <div className="flex">
                    <button type="button" onClick={() => setEditing(a)} aria-label={t('address.edit')} className="grid size-8 place-items-center rounded-full text-ink-muted hover:bg-surface-100">
                      <Pencil className="size-4" />
                    </button>
                    <button type="button" onClick={() => deleteAddress(a.id)} aria-label={t('address.delete')} className="grid size-8 place-items-center rounded-full text-danger-600 hover:bg-danger-50">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-body-sm">{a.recipient_name} · {a.phone}</p>
                <p className="text-body-sm">{a.address_line}</p>
                <p className="text-body-sm text-ink-muted">
                  {a.area}, {a.city}
                  {a.landmark ? ` · ${a.landmark}` : ''}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <AddressModal open={editing !== null} onClose={() => setEditing(null)} initial={editing === 'new' ? null : editing} defaults={{ name: user.name, phone: user.phone }} />
    </section>
  )
}

function FavoritesTab() {
  const { t } = useTranslation()
  const favs = favoritesStore.useStore()
  const { data } = useQuery({ queryKey: ['restaurants', {}], queryFn: () => fetchRestaurants() })
  const list = data?.filter((r) => favs.includes(r.id)) ?? []
  return (
    <section>
      <h2 className="text-h3 font-bold">{t('account.favorites')}</h2>
      {data && list.length === 0 ? (
        <EmptyState icon={<Heart />} title={t('account.noFavorites')} lead={t('account.noFavoritesLead')} />
      ) : (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((r) => (
            <RestaurantCard key={r.id} r={r} />
          ))}
        </div>
      )}
    </section>
  )
}

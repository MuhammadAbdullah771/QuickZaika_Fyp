import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { FolderPlus, ImagePlus, Pencil, Plus, Search, Trash2, UtensilsCrossed } from 'lucide-react'
import { PageHeader } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { FoodImage } from '@/components/ui/FoodImage'
import { Chip, EmptyState, Input, Select, Tag, Textarea, Toggle } from '@/components/ui/primitives'
import { formatPKR, useLocalName } from '@/lib/format'
import type { MenuItem } from '@/types/domain'
import { MY_RESTAURANT, addCategory, deleteItem, menuStore, saveItem, toggleAvailability, type ItemDraft } from '@/mocks/partner'

export default function MenuPage() {
  const { t } = useTranslation()
  const name = useLocalName()
  const cats = menuStore.useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<number | 'all'>('all')
  const [editing, setEditing] = useState<ItemDraft | null>(null)
  const [newCat, setNewCat] = useState(false)

  const all = cats.flatMap((c) => c.items)
  const soldOut = all.filter((i) => !i.is_available).length
  const needle = q.trim().toLowerCase()
  const shown = cats
    .filter((c) => cat === 'all' || c.id === cat)
    .map((c) => ({ ...c, items: c.items.filter((i) => !needle || `${i.name} ${i.name_urdu ?? ''}`.toLowerCase().includes(needle)) }))
    .filter((c) => c.items.length || (!needle && cat !== 'all'))

  const blank = (): ItemDraft => ({ name: '', name_urdu: '', description: '', price: 0, discount_percent: 0, is_available: true, is_daily_deal: false, category_id: cat === 'all' ? cats[0]!.id : cat })

  return (
    <>
      <PageHeader
        title={t('partner.menuTitle')}
        lead={t('partner.menuLead', { items: all.length, cats: cats.length, soldOut })}
        actions={
          <>
            <Button variant="secondary" icon={<FolderPlus className="size-4" />} onClick={() => setNewCat(true)}>
              {t('partner.addCategory')}
            </Button>
            <Button icon={<Plus className="size-4" />} onClick={() => setEditing(blank())}>
              {t('partner.addItem')}
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative block lg:w-80">
          <span className="sr-only">{t('partner.searchMenu')}</span>
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('partner.searchMenu')}
            className="h-11 w-full rounded-pill border border-border bg-surface-0 ps-10 pe-4 text-body outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
          />
        </label>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0 lg:pb-0">
          <Chip active={cat === 'all'} onClick={() => setCat('all')}>
            {t('partner.allCategories')}
          </Chip>
          {cats.map((c) => (
            <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>
              {name(c)} <span className="tabular opacity-70">{c.items.length}</span>
            </Chip>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface-0">
          <EmptyState icon={<UtensilsCrossed />} title={t('partner.noItems')} lead={t('partner.noItemsLead')} />
        </div>
      ) : (
        <div className="space-y-6">
          {shown.map((c) => (
            <section key={c.id} className="overflow-hidden rounded-lg border border-border bg-surface-0 shadow-card">
              <header className="flex items-center justify-between gap-3 border-b border-border bg-surface-50 px-5 py-3">
                <h2 className="text-h3 font-bold">
                  {name(c)} <span className="ms-1 text-body-sm font-normal text-ink-muted tabular">({c.items.length})</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setEditing({ ...blank(), category_id: c.id })}
                  className="inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-body-sm font-semibold text-brand-600 hover:bg-brand-50"
                >
                  <Plus className="size-4" aria-hidden />
                  {t('partner.addHere')}
                </button>
              </header>
              {c.items.length === 0 ? (
                <p className="px-5 py-8 text-center text-body-sm text-ink-muted">{t('partner.emptyCategory')}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {c.items.map((i) => (
                    <ItemRow key={i.id} item={i} onEdit={() => setEditing({ ...i })} />
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      <ItemEditor draft={editing} onClose={() => setEditing(null)} />
      <CategoryModal open={newCat} onClose={() => setNewCat(false)} />
    </>
  )
}

function ItemRow({ item: i, onEdit }: { item: MenuItem; onEdit: () => void }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const final = Math.round(i.price * (1 - i.discount_percent / 100))
  return (
    <li className={clsx('flex items-center gap-4 px-5 py-4', !i.is_available && 'bg-surface-50/70')}>
      <div className={clsx('size-16 shrink-0 overflow-hidden rounded-md sm:size-20', !i.is_available && 'opacity-50 grayscale')}>
        <FoodImage src={i.image_url} alt="" seed={i.name} kind={MY_RESTAURANT.cuisines[0]?.slug} className="size-full" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold">{name(i)}</span>
          {i.is_popular && <Tag tone="brand">{t('partner.popular')}</Tag>}
          {i.is_daily_deal && <Tag tone="saffron">{t('partner.deal')}</Tag>}
          {!i.is_available && <Tag tone="danger">{t('partner.soldOut')}</Tag>}
        </p>
        <p className="mt-0.5 line-clamp-1 text-body-sm text-ink-muted">{i.description}</p>
        <p className="mt-1 text-body-sm font-bold tabular">
          {formatPKR(final)}
          {i.discount_percent > 0 && (
            <>
              <s className="ms-2 font-normal text-ink-muted">{formatPKR(i.price)}</s>
              <span className="ms-2 text-success-600">−{i.discount_percent}%</span>
            </>
          )}
          {i.option_groups.length > 0 && <span className="ms-2 font-normal text-ink-muted">· {t('partner.optionGroups', { count: i.option_groups.length })}</span>}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-4">
        <label className="flex items-center gap-2 text-body-sm font-semibold">
          <span className="hidden text-ink-muted md:inline">{i.is_available ? t('partner.inStock') : t('partner.soldOut')}</span>
          <button
            type="button"
            role="switch"
            aria-checked={i.is_available}
            aria-label={t('partner.availability', { name: i.name })}
            onClick={() => toggleAvailability(i.id)}
            className={clsx('relative h-7 w-12 shrink-0 rounded-pill transition-colors', i.is_available ? 'bg-success-600' : 'bg-border-strong')}
          >
            <span className={clsx('absolute top-0.5 size-6 rounded-full bg-white shadow-card transition-all', i.is_available ? 'start-[22px]' : 'start-0.5')} />
          </button>
        </label>
        <button type="button" onClick={onEdit} className="grid size-9 place-items-center rounded-md border border-border hover:bg-surface-100" aria-label={t('partner.editItem', { name: i.name })}>
          <Pencil className="size-4" />
        </button>
      </div>
    </li>
  )
}

function ItemEditor({ draft, onClose }: { draft: ItemDraft | null; onClose: () => void }) {
  return draft ? <ItemEditorForm key={draft.id ?? 'new'} draft={draft} onClose={onClose} /> : null
}

function ItemEditorForm({ draft, onClose }: { draft: ItemDraft; onClose: () => void }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const cats = menuStore.useStore()
  const [v, setV] = useState(draft)
  const [err, setErr] = useState<Record<string, string>>({})
  const set = (p: Partial<ItemDraft>) => setV((x) => ({ ...x, ...p }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (v.name.trim().length < 2) errs.name = t('validation.required')
    if (!(v.price > 0)) errs.price = t('partner.pricePositive')
    setErr(errs)
    if (Object.keys(errs).length) return
    saveItem({ ...v, name: v.name.trim(), name_urdu: v.name_urdu?.trim() || null })
    onClose()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={draft.id ? t('partner.editTitle') : t('partner.addItem')}
      size="lg"
      footer={
        <div className="flex items-center gap-2">
          {draft.id && (
            <Button
              variant="ghost"
              className="me-auto text-danger-600"
              icon={<Trash2 className="size-4" />}
              onClick={() => {
                if (window.confirm(t('partner.confirmDelete', { name: draft.name }))) {
                  deleteItem(draft.id!)
                  onClose()
                }
              }}
            >
              {t('partner.delete')}
            </Button>
          )}
          <Button variant="secondary" onClick={onClose} className={draft.id ? '' : 'ms-auto'}>
            {t('partner.cancel')}
          </Button>
          <Button type="submit" form="item-form">
            {t('partner.save')}
          </Button>
        </div>
      }
    >
      <form id="item-form" onSubmit={submit} className="grid gap-5 p-5 md:grid-cols-[180px_1fr]" noValidate>
        <div>
          <div className="relative aspect-square overflow-hidden rounded-lg border border-border">
            <FoodImage src={null} alt="" seed={v.name || 'new item'} kind={MY_RESTAURANT.cuisines[0]?.slug} className="size-full" />
            <span className="absolute inset-x-2 bottom-2 inline-flex items-center justify-center gap-1.5 rounded-sm bg-navy-900/80 py-1.5 text-label font-semibold text-white backdrop-blur">
              <ImagePlus className="size-3.5" aria-hidden />
              {t('partner.uploadPhoto')}
            </span>
          </div>
          <p className="mt-2 text-label text-ink-muted">{t('partner.photoHint')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('partner.itemName')} value={v.name} onChange={(e) => set({ name: e.target.value })} error={err.name} className="sm:col-span-1" />
          <Input label={t('partner.itemNameUrdu')} value={v.name_urdu ?? ''} onChange={(e) => set({ name_urdu: e.target.value })} dir="rtl" />
          <Textarea label={t('partner.description')} value={v.description} onChange={(e) => set({ description: e.target.value })} className="sm:col-span-2" />
          <Select label={t('partner.category')} value={v.category_id} onChange={(e) => set({ category_id: Number(e.target.value) })}>
            {cats.map((c) => (
              <option key={c.id} value={c.id}>
                {name(c)}
              </option>
            ))}
          </Select>
          <Input label={t('partner.price')} type="number" inputMode="numeric" min={0} value={v.price || ''} onChange={(e) => set({ price: Number(e.target.value) })} error={err.price} trailing={<span className="pe-2 text-body-sm text-ink-muted">PKR</span>} />
          <Input label={t('partner.discount')} type="number" inputMode="numeric" min={0} max={90} value={v.discount_percent || ''} onChange={(e) => set({ discount_percent: Math.min(90, Number(e.target.value)) })} trailing={<span className="pe-3 text-body-sm text-ink-muted">%</span>} />
          <div className="flex items-end pb-3 text-body-sm text-ink-muted">
            {v.price > 0 && v.discount_percent > 0 && t('partner.customerPays', { price: formatPKR(Math.round(v.price * (1 - v.discount_percent / 100))) })}
          </div>
          <div className="space-y-4 rounded-md border border-border p-4 sm:col-span-2">
            <Toggle checked={v.is_available} onChange={(x) => set({ is_available: x })} label={t('partner.inStock')} description={t('partner.inStockHint')} />
            <Toggle checked={v.is_daily_deal} onChange={(x) => set({ is_daily_deal: x })} label={t('partner.deal')} description={t('partner.dealHint')} />
          </div>
        </div>
      </form>
    </Modal>
  )
}

function CategoryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const [n, setN] = useState('')
  const [u, setU] = useState('')
  const close = () => {
    setN('')
    setU('')
    onClose()
  }
  return (
    <Modal
      open={open}
      onClose={close}
      title={t('partner.addCategory')}
      size="sm"
      footer={
        <Button
          block
          disabled={n.trim().length < 2}
          onClick={() => {
            addCategory(n.trim(), u.trim() || null)
            close()
          }}
        >
          {t('partner.save')}
        </Button>
      }
    >
      <div className="space-y-4 p-5">
        <Input label={t('partner.categoryName')} value={n} onChange={(e) => setN(e.target.value)} placeholder="e.g. Drinks" />
        <Input label={t('partner.categoryNameUrdu')} value={u} onChange={(e) => setU(e.target.value)} dir="rtl" />
      </div>
    </Modal>
  )
}

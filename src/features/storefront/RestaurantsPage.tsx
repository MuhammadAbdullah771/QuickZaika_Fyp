import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { BadgePercent, Bike, ChefHat, Check, Clock, SearchX, Search, ShoppingBag, SlidersHorizontal, Star, X } from 'lucide-react'
import type { Cuisine } from '@/types/domain'
import { Chip, EmptyState } from '@/components/ui/primitives'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useLocalName } from '@/lib/format'
import { fetchCuisines, fetchRestaurants, type SortKey } from '@/mocks/api'
import { RestaurantCard, RestaurantCardSkeleton } from './RestaurantCard'
import { cuisineIcon } from './cuisineIcons'

const SORTS: SortKey[] = ['recommended', 'fastest', 'distance', 'rating', 'min_order']

/** Boolean quick filters: URL key → i18n key + icon. */
const QUICK = [
  { key: 'open', label: 'list.openNow', icon: Clock },
  { key: 'top', label: 'list.topRated', icon: Star },
  { key: 'free', label: 'list.freeDelivery', icon: Bike },
  { key: 'deals', label: 'list.deals', icon: BadgePercent },
  { key: 'pickup', label: 'list.pickup', icon: ShoppingBag },
  { key: 'chef', label: 'list.homeChefs', icon: ChefHat },
] as const

type QuickKey = (typeof QUICK)[number]['key']

export default function RestaurantsPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const cuisines = (params.get('cuisine') ?? '').split(',').filter(Boolean)
  const sort = (params.get('sort') as SortKey) || 'recommended'
  const price = params.get('price') ?? ''
  const on = (k: QuickKey) => params.get(k) === '1'
  const [draft, setDraft] = useState(q)
  const [sheet, setSheet] = useState(false)

  useEffect(() => setDraft(q), [q])

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true })
  }
  const clearAll = () => setParams(q ? { q } : {}, { replace: true })

  // Debounced search into the URL.
  useEffect(() => {
    if (draft === q) return
    const id = setTimeout(() => update({ q: draft.trim() || null }), 300)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft])

  const cuisineList = useQuery({ queryKey: ['cuisines'], queryFn: fetchCuisines })
  const filters = {
    q,
    cuisines,
    sort,
    price: price || undefined,
    open_now: on('open'),
    top_rated: on('top'),
    free_delivery: on('free'),
    deals: on('deals'),
    pickup: on('pickup'),
    home_chef: on('chef'),
  }
  const list = useQuery({
    queryKey: ['restaurants', filters],
    queryFn: () => fetchRestaurants(filters),
    placeholderData: keepPreviousData,
  })

  const activeCount = cuisines.length + (price ? 1 : 0) + QUICK.filter((f) => on(f.key)).length + (sort !== 'recommended' ? 1 : 0)

  const toggleCuisine = (slug: string) => {
    const next = cuisines.includes(slug) ? cuisines.filter((c) => c !== slug) : [...cuisines, slug]
    update({ cuisine: next.join(',') || null })
  }

  const panel = (
    <FilterPanel
      sort={sort}
      onSort={(s) => update({ sort: s === 'recommended' ? null : s })}
      isOn={on}
      onToggle={(k) => update({ [k]: on(k) ? null : '1' })}
      cuisines={cuisineList.data ?? []}
      selected={cuisines}
      onCuisine={toggleCuisine}
      price={price}
      onPrice={(p) => update({ price: price === p ? null : p })}
    />
  )

  return (
    <div className="container-page py-6 md:py-8">
      <div className="lg:grid lg:grid-cols-[264px_1fr] lg:gap-8">
        {/* Desktop filters */}
        <aside className="hidden lg:block" aria-label={t('list.filters')}>
          <div className="sticky top-[138px] max-h-[calc(100dvh-154px)] overflow-y-auto rounded-lg border border-border bg-surface-0 p-5 [scrollbar-width:thin]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-h3 font-bold">{t('list.filters')}</h2>
              {activeCount > 0 && (
                <button type="button" onClick={clearAll} className="text-body-sm font-semibold text-brand-600 hover:underline">
                  {t('list.clearAll')}
                </button>
              )}
            </div>
            {panel}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-h1 font-extrabold">{t('list.title')}</h1>
              <p className="mt-1 text-body-sm text-ink-muted" role="status">
                {list.data ? t('list.count', { count: list.data.length }) : t('system.loading')}
              </p>
            </div>
            <div className="flex gap-2 md:w-96">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-ink-muted" aria-hidden />
                <label htmlFor="list-q" className="sr-only">
                  {t('home.searchPlaceholder')}
                </label>
                <input
                  id="list-q"
                  type="search"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={t('home.searchPlaceholder')}
                  className="h-12 w-full rounded-pill border border-border-strong bg-surface-0 ps-12 pe-4 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
                />
              </div>
              <button
                type="button"
                onClick={() => setSheet(true)}
                className="relative inline-flex h-12 shrink-0 items-center gap-2 rounded-pill border border-border-strong bg-surface-0 px-4 font-semibold lg:hidden"
              >
                <SlidersHorizontal className="size-5" aria-hidden />
                <span className="sr-only sm:not-sr-only">{t('list.filters')}</span>
                {activeCount > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-label font-bold text-white tabular">{activeCount}</span>
                )}
              </button>
            </div>
          </div>

          {/* Quick chips: one tap, always visible (desktop sidebar has the full set). */}
          <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
            {QUICK.map(({ key, label, icon: I }) => (
              <Chip key={key} active={on(key)} onClick={() => update({ [key]: on(key) ? null : '1' })} icon={<I className="size-4" aria-hidden />}>
                {t(label)}
              </Chip>
            ))}
          </div>

          {/* Applied filters */}
          {activeCount > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {cuisines.map((slug) => {
                const c = cuisineList.data?.find((x) => x.slug === slug)
                return c ? <Applied key={slug} label={c.name} onRemove={() => toggleCuisine(slug)} /> : null
              })}
              {price && <Applied label={price} onRemove={() => update({ price: null })} />}
              {sort !== 'recommended' && <Applied label={t(`list.sort.${sort}`)} onRemove={() => update({ sort: null })} />}
              <button type="button" onClick={clearAll} className="inline-flex items-center gap-1 px-1 text-body-sm font-semibold text-brand-600 hover:underline">
                <X className="size-4" aria-hidden />
                {t('list.clear')}
              </button>
            </div>
          )}

          <div className="mt-6 grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3" aria-busy={list.isFetching}>
            {list.isLoading && Array.from({ length: 6 }, (_, i) => <RestaurantCardSkeleton key={i} />)}
            {list.data?.map((r) => <RestaurantCard key={r.id} r={r} />)}
          </div>

          {list.data?.length === 0 && (
            <EmptyState
              icon={<SearchX />}
              title={t('list.emptyTitle')}
              lead={t('list.emptyLead')}
              action={
                <Button variant="secondary" onClick={() => setParams({}, { replace: true })}>
                  {t('list.clear')}
                </Button>
              }
            />
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      <Modal
        open={sheet}
        onClose={() => setSheet(false)}
        title={t('list.filters')}
        side
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={clearAll} disabled={activeCount === 0}>
              {t('list.clearAll')}
            </Button>
            <Button className="flex-1" onClick={() => setSheet(false)}>
              {list.data ? t('list.show', { count: list.data.length }) : t('system.loading')}
            </Button>
          </div>
        }
      >
        <div className="p-5">{panel}</div>
      </Modal>
    </div>
  )
}

function Applied({ label, onRemove }: { label: string; onRemove: () => void }) {
  const { t } = useTranslation()
  return (
    <span className="inline-flex h-8 items-center gap-1 rounded-pill bg-brand-50 ps-3 pe-1 text-body-sm font-semibold text-brand-700 dark:text-brand-100">
      {label}
      <button type="button" onClick={onRemove} aria-label={t('list.remove', { label })} className="grid size-6 place-items-center rounded-full hover:bg-brand-100 dark:hover:bg-brand-600/30">
        <X className="size-3.5" aria-hidden />
      </button>
    </span>
  )
}

function FilterPanel(p: {
  sort: SortKey
  onSort: (s: SortKey) => void
  isOn: (k: QuickKey) => boolean
  onToggle: (k: QuickKey) => void
  cuisines: Cuisine[]
  selected: string[]
  onCuisine: (slug: string) => void
  price: string
  onPrice: (p: string) => void
}) {
  const { t } = useTranslation()
  const name = useLocalName()
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-body-sm font-bold">{t('list.sortBy')}</legend>
        <div className="space-y-0.5">
          {SORTS.map((s) => (
            <label key={s} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-surface-100">
              <input type="radio" name="sort" checked={p.sort === s} onChange={() => p.onSort(s)} className="size-[18px] accent-brand-600" />
              <span className={clsx('text-body-sm', p.sort === s && 'font-semibold')}>{t(`list.sort.${s}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-body-sm font-bold">{t('list.quick')}</legend>
        <div className="space-y-0.5">
          {QUICK.map(({ key, label, icon: I }) => (
            <CheckRow key={key} checked={p.isOn(key)} onChange={() => p.onToggle(key)}>
              <I className="size-4 text-ink-muted" aria-hidden />
              {t(label)}
            </CheckRow>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-body-sm font-bold">{t('list.cuisines')}</legend>
        <div className="space-y-0.5">
          {p.cuisines.map((c) => {
            const Icon = cuisineIcon(c.slug)
            return (
              <CheckRow key={c.id} checked={p.selected.includes(c.slug)} onChange={() => p.onCuisine(c.slug)}>
                <Icon className="size-4 text-ink-muted" aria-hidden />
                {name(c)}
              </CheckRow>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-body-sm font-bold">{t('list.priceTitle')}</legend>
        <div className="flex gap-2">
          {(['$', '$$', '$$$'] as const).map((lvl) => (
            <Chip key={lvl} active={p.price === lvl} onClick={() => p.onPrice(lvl)} aria-label={t('list.price', { level: lvl })} className="flex-1 justify-center">
              {lvl}
            </Chip>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

function CheckRow({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-surface-100">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={clsx(
          'grid size-[18px] shrink-0 place-items-center rounded-[5px] border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600/40',
          checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-border-strong',
        )}
        aria-hidden
      >
        {checked && <Check className="size-3" strokeWidth={3.5} />}
      </span>
      <span className={clsx('inline-flex items-center gap-2 text-body-sm', checked && 'font-semibold')}>{children}</span>
    </label>
  )
}

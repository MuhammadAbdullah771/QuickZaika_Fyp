import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Bike, Check, Eye, Inbox, MessageSquareHeart, Store, User, X } from 'lucide-react'
import { PageHeader, Segmented, StatusPill, type PillTone } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { EmptyState, Rating } from '@/components/ui/primitives'
import { formatDateTime } from '@/lib/format'
import { CATEGORY_ICON, feedbackStore, setFeedbackStatus, type FeedbackEntry, type FeedbackRole, type FeedbackStatus } from '@/features/feedback/feedback'

const ROLE_ICON: Record<FeedbackRole, typeof User> = { customer: User, restaurant: Store, rider: Bike }
const ROLE_TONE: Record<FeedbackRole, string> = {
  customer: 'bg-brand-50 text-brand-600',
  restaurant: 'bg-saffron-50 text-saffron-700',
  rider: 'bg-success-50 text-success-600',
}
const STATUS_TONE: Record<FeedbackStatus, PillTone> = { new: 'warning', seen: 'brand', resolved: 'success' }

/** Admin inbox for feedback sent by customers, restaurant owners and riders. */
export default function AdminFeedbackPage() {
  const { t, i18n } = useTranslation()
  const all = feedbackStore.useStore()
  const [role, setRole] = useState<'all' | FeedbackRole>('all')
  const [status, setStatus] = useState<'all' | FeedbackStatus>('all')

  const list = all.filter((f) => (role === 'all' || f.role === role) && (status === 'all' || f.status === status))
  const count = (r: 'all' | FeedbackRole) => all.filter((f) => r === 'all' || f.role === r).length
  const avg = all.length ? (all.reduce((s, f) => s + f.rating, 0) / all.length).toFixed(1) : '–'

  return (
    <div>
      <PageHeader
        title={t('feedback.admin.title')}
        lead={t('feedback.admin.lead', { count: all.filter((f) => f.status === 'new').length, avg })}
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label={t('feedback.admin.byRole')}
          value={role}
          onChange={setRole}
          options={(['all', 'customer', 'restaurant', 'rider'] as const).map((r) => ({ value: r, label: t(`feedback.role.${r}`), count: count(r) }))}
        />
        <Segmented
          label={t('feedback.admin.byStatus')}
          value={status}
          onChange={setStatus}
          options={(['all', 'new', 'seen', 'resolved'] as const).map((s) => ({ value: s, label: t(`feedback.status.${s}`) }))}
        />
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<Inbox className="size-7" />} title={t('feedback.admin.empty')} />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {list.map((f) => (
            <FeedbackCard key={f.id} f={f} date={formatDateTime(f.created_at, i18n.language)} />
          ))}
        </ul>
      )}
    </div>
  )
}

function FeedbackCard({ f, date }: { f: FeedbackEntry; date: string }) {
  const { t } = useTranslation()
  const RoleIcon = ROLE_ICON[f.role]
  const CatIcon = CATEGORY_ICON[f.category]
  return (
    <li className="flex flex-col rounded-lg border border-border bg-surface-0 p-5 shadow-card">
      <div className="flex items-start gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-md ${ROLE_TONE[f.role]}`}>
          <RoleIcon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{f.author}</p>
          <p className="truncate text-label text-ink-muted">
            {t(`feedback.role.${f.role}`)} · {date}
          </p>
        </div>
        <StatusPill tone={STATUS_TONE[f.status]}>{t(`feedback.status.${f.status}`)}</StatusPill>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Rating value={f.rating} />
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-100 px-2.5 py-1 text-label font-semibold text-ink-muted">
          <CatIcon className="size-3.5" aria-hidden />
          {t(`feedback.cat.${f.category}`)}
        </span>
      </div>

      <p className="mt-3 flex-1 text-body-sm whitespace-pre-line">{f.message}</p>
      <p className="mt-2 truncate text-label text-ink-muted">
        {t('feedback.admin.from')}: {f.source}
        {f.email && ` · ${f.email}`}
      </p>

      <div className="mt-4 flex justify-end gap-2 border-t border-border pt-3">
        {f.status === 'new' && (
          <Button variant="ghost" size="sm" icon={<Eye className="size-4" aria-hidden />} onClick={() => setFeedbackStatus(f.id, 'seen')}>
            {t('feedback.admin.markSeen')}
          </Button>
        )}
        {f.status !== 'resolved' ? (
          <Button variant="secondary" size="sm" icon={<Check className="size-4" aria-hidden />} onClick={() => setFeedbackStatus(f.id, 'resolved')}>
            {t('feedback.admin.resolve')}
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setFeedbackStatus(f.id, 'seen')}>
            {t('feedback.admin.reopen')}
          </Button>
        )}
      </div>
    </li>
  )
}

const NOTIFIED_KEY = 'qz.feedbackNotified' // sessionStorage: ids already announced to this admin

/**
 * Popup in the admin panel when feedback arrives. With the mock store it fires for entries
 * sent from another tab of the same browser (storage event); with the backend it will poll.
 */
export function FeedbackAlert() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const onInbox = useLocation().pathname === '/admin/feedback'
  // Select the whole list (stable reference) and filter after; a filtering selector returns a new array every render.
  const all = feedbackStore.useStore()
  const fresh = useMemo(() => all.filter((f) => f.status === 'new'), [all])
  const [shown, setShown] = useState<FeedbackEntry[] | null>(null)
  const notified = useRef<Set<string>>(new Set())

  useEffect(() => {
    try {
      notified.current = new Set(JSON.parse(sessionStorage.getItem(NOTIFIED_KEY) ?? '[]') as string[])
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    const unseen = fresh.filter((f) => !notified.current.has(f.id))
    if (!unseen.length) return
    const timer = window.setTimeout(() => setShown(unseen), 1200)
    return () => window.clearTimeout(timer)
  }, [fresh])

  const dismiss = () => {
    shown?.forEach((f) => notified.current.add(f.id))
    try {
      sessionStorage.setItem(NOTIFIED_KEY, JSON.stringify([...notified.current]))
    } catch {
      /* ignore */
    }
    setShown(null)
  }

  if (!shown?.length || onInbox) return null
  const first = shown[0]!
  const RoleIcon = ROLE_ICON[first.role]

  return (
    <div role="status" aria-live="polite" className="fixed end-4 bottom-4 z-50 w-[min(360px,calc(100vw-2rem))] animate-sheet">
      <div className="relative overflow-hidden rounded-lg border border-border bg-surface-0 p-4 shadow-raised">
        <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-600 to-saffron-500 rtl:bg-gradient-to-l" aria-hidden />
        <button type="button" onClick={dismiss} aria-label={t('feedback.close')} className="absolute end-2 top-3 grid size-8 place-items-center rounded-full text-ink-muted hover:bg-surface-100">
          <X className="size-4" aria-hidden />
        </button>
        <div className="flex gap-3 pe-6">
          <span className={`grid size-10 shrink-0 place-items-center rounded-md ${ROLE_TONE[first.role]}`}>
            <RoleIcon className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-body-sm font-bold">
              <MessageSquareHeart className="size-4 text-brand-600" aria-hidden />
              {shown.length > 1 ? t('feedback.alert.many', { count: shown.length }) : t('feedback.alert.one')}
            </p>
            <p className="mt-0.5 text-label text-ink-muted">
              <span className="font-semibold text-ink">{first.author}</span> ({t(`feedback.role.${first.role}`)})
            </p>
            <p className="mt-1 line-clamp-2 text-label text-ink-muted">“{first.message}”</p>
          </div>
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={dismiss}>
            {t('feedback.alert.later')}
          </Button>
          <Button
            size="sm"
            onClick={() => {
              dismiss()
              navigate('/admin/feedback')
            }}
          >
            {t('feedback.alert.view')}
          </Button>
        </div>
      </div>
    </div>
  )
}

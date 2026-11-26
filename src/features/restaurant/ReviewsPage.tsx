import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { CornerDownRight, MessageSquareReply, Star } from 'lucide-react'
import { PageHeader, Panel, Segmented } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/primitives'
import { formatDate } from '@/lib/format'
import { MY_RESTAURANT, replyToReview, reviewsStore, type PartnerReview } from '@/mocks/partner'

type Filter = 'all' | 'unanswered' | 'positive' | 'critical'

const QUICK = ['quick1', 'quick2', 'quick3'] as const

export default function ReviewsPage() {
  const { t } = useTranslation()
  const reviews = reviewsStore.useStore()
  const [filter, setFilter] = useState<Filter>('all')

  // Distribution scaled to the restaurant's lifetime count, anchored on the sample shown.
  const dist = [0.71, 0.18, 0.06, 0.03, 0.02].map((f) => Math.round(f * MY_RESTAURANT.rating_count))
  const unanswered = reviews.filter((r) => !r.reply).length
  const replied = Math.round(((reviews.length - unanswered) / reviews.length) * 100)
  const list = reviews.filter((r) => (filter === 'unanswered' ? !r.reply : filter === 'positive' ? r.rating >= 4 : filter === 'critical' ? r.rating <= 3 : true))

  return (
    <>
      <PageHeader title={t('partner.reviewsTitle')} lead={t('partner.reviewsLead')} />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Panel>
            <div className="text-center">
              <p className="font-display text-[56px] leading-none font-extrabold tabular">{MY_RESTAURANT.rating.toFixed(1)}</p>
              <div className="mt-2 flex justify-center gap-0.5" aria-hidden>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className={clsx('size-5', n <= Math.round(MY_RESTAURANT.rating) ? 'fill-saffron-500 text-saffron-500' : 'text-border-strong')} />
                ))}
              </div>
              <p className="mt-1 text-body-sm text-ink-muted">{t('partner.reviewsCount', { count: MY_RESTAURANT.rating_count })}</p>
            </div>
            <ul className="mt-5 space-y-2">
              {dist.map((c, i) => (
                <li key={i} className="grid grid-cols-[2rem_1fr_3rem] items-center gap-2 text-body-sm">
                  <span className="flex items-center gap-0.5 font-semibold tabular">
                    {5 - i}
                    <Star className="size-3.5 fill-saffron-500 text-saffron-500" aria-hidden />
                  </span>
                  <span className="h-2 overflow-hidden rounded-pill bg-surface-100" aria-hidden>
                    <span className="block h-full rounded-pill bg-saffron-500" style={{ width: `${(c / dist[0]!) * 100}%` }} />
                  </span>
                  <span className="text-end text-ink-muted tabular">{c}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="font-display text-h1 font-bold tabular">{replied}%</p>
                <p className="text-label text-ink-muted">{t('partner.responseRate')}</p>
              </div>
              <div>
                <p className="font-display text-h1 font-bold tabular">{unanswered}</p>
                <p className="text-label text-ink-muted">{t('partner.needReply')}</p>
              </div>
            </div>
            <p className="mt-4 rounded-md bg-brand-50 p-3 text-body-sm text-brand-600">{t('partner.replyTip')}</p>
          </Panel>
        </div>

        <div className="min-w-0">
          <div className="mb-4">
            <Segmented
              label={t('partner.reviewsTitle')}
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: t('partner.rf.all'), count: reviews.length },
                { value: 'unanswered', label: t('partner.rf.unanswered'), count: unanswered },
                { value: 'positive', label: t('partner.rf.positive') },
                { value: 'critical', label: t('partner.rf.critical') },
              ]}
            />
          </div>
          <ul className="space-y-4">
            {list.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
            {list.length === 0 && <li className="rounded-lg border border-dashed border-border p-10 text-center text-body-sm text-ink-muted">{t('partner.noReviews')}</li>}
          </ul>
        </div>
      </div>
    </>
  )
}

function ReviewCard({ review: r }: { review: PartnerReview }) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')

  return (
    <li className={clsx('rounded-lg border bg-surface-0 p-5 shadow-card', !r.reply && r.rating <= 3 ? 'border-danger-600/30' : 'border-border')}>
      <div className="flex items-start gap-3">
        <Avatar name={r.customer_name} size={40} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="font-semibold">{r.customer_name}</p>
            <span className="flex items-center gap-0.5" aria-label={`${r.rating} / 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className={clsx('size-4', n <= r.rating ? 'fill-saffron-500 text-saffron-500' : 'text-border-strong')} aria-hidden />
              ))}
            </span>
          </div>
          <p className="text-label text-ink-muted">
            {formatDate(r.created_at, i18n.language)} · <span className="tabular">{r.order_number}</span> · {r.items}
          </p>
          <p className="mt-2 text-body">{r.comment}</p>

          {r.reply ? (
            <div className="mt-4 flex gap-2 rounded-md bg-surface-50 p-3">
              <CornerDownRight className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
              <div>
                <p className="text-label font-semibold text-brand-600">{t('partner.yourReply')}</p>
                <p className="text-body-sm">{r.reply}</p>
              </div>
            </div>
          ) : open ? (
            <form
              className="mt-4"
              onSubmit={(e) => {
                e.preventDefault()
                if (text.trim().length < 2) return
                replyToReview(r.id, text.trim())
              }}
            >
              <div className="mb-2 flex flex-wrap gap-1.5">
                {QUICK.map((q) => (
                  <button key={q} type="button" onClick={() => setText(t(`partner.${q}`, { name: r.customer_name.split(' ')[0] }))} className="rounded-pill border border-border px-3 py-1 text-label font-semibold hover:bg-surface-100">
                    {t(`partner.${q}Label`)}
                  </button>
                ))}
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-label={t('partner.writeReply')}
                placeholder={t('partner.writeReply')}
                autoFocus
                className="min-h-24 w-full rounded-md border border-border-strong bg-surface-0 px-3.5 py-3 text-body outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              />
              <div className="mt-2 flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                  {t('partner.cancel')}
                </Button>
                <Button type="submit" size="sm" disabled={text.trim().length < 2}>
                  {t('partner.postReply')}
                </Button>
              </div>
            </form>
          ) : (
            <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-body-sm font-semibold text-brand-600 hover:bg-brand-50 -ms-3">
              <MessageSquareReply className="size-4" aria-hidden />
              {t('partner.reply')}
            </button>
          )}
        </div>
      </div>
    </li>
  )
}

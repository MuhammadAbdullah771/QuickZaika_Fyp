import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { CheckCircle2, MessageSquareHeart, Send } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Alert, Input, StarInput, Textarea } from '@/components/ui/primitives'
import { useSession } from '@/features/auth/session'
import { CATEGORY_ICON, submitFeedback, type FeedbackCategory, type FeedbackRole } from './feedback'

/** Popup form for sending feedback to the Quick Zaika team; the role decides the wording. */
export function FeedbackDialog({ open, onClose, role }: { open: boolean; onClose: () => void; role: FeedbackRole }) {
  const { t } = useTranslation()
  return (
    <Modal open={open} onClose={onClose} title={t('feedback.title')}>
      {open && <FeedbackForm role={role} onDone={onClose} />}
    </Modal>
  )
}

function FeedbackForm({ role, onDone }: { role: FeedbackRole; onDone: () => void }) {
  const { t } = useTranslation()
  const user = useSession()
  const [name, setName] = useState(user?.name ?? '')
  const [rating, setRating] = useState(0)
  const [category, setCategory] = useState<FeedbackCategory>('problem')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError(t('feedback.errName'))
    if (!rating) return setError(t('feedback.errRating'))
    if (message.trim().length < 5) return setError(t('feedback.errMessage'))
    submitFeedback({ role, author: name.trim(), email: user?.email, rating, category, message: message.trim(), source: window.location.pathname })
    setSent(true)
  }

  if (sent)
    return (
      <div className="p-5 py-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-50 text-success-600">
          <CheckCircle2 className="size-7" aria-hidden />
        </span>
        <p className="mt-3 text-h3 font-bold">{t('feedback.thanks')}</p>
        <p className="mt-1 text-body-sm text-ink-muted">{t('feedback.thanksLead')}</p>
        <Button className="mt-5" onClick={onDone}>
          {t('feedback.close')}
        </Button>
      </div>
    )

  return (
    <form onSubmit={submit} className="space-y-5 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]" noValidate>
      <p className="text-body-sm text-ink-muted">{t(`feedback.lead.${role}`)}</p>

      {!user && <Input label={t('feedback.name')} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}

      <div>
        <p className="mb-1.5 text-body-sm font-semibold">{t('feedback.rating')}</p>
        <StarInput value={rating} onChange={setRating} label={t('feedback.rating')} />
      </div>

      <div>
        <p className="mb-1.5 text-body-sm font-semibold">{t('feedback.category')}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={t('feedback.category')}>
          {(Object.keys(CATEGORY_ICON) as FeedbackCategory[]).map((id) => {
            const Icon = CATEGORY_ICON[id]
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={category === id}
                onClick={() => setCategory(id)}
                className={clsx(
                  'flex h-11 items-center justify-center gap-2 rounded-md border text-body-sm font-semibold transition-colors',
                  category === id ? 'border-brand-600 bg-brand-50 text-brand-600' : 'border-border text-ink-muted hover:border-border-strong hover:text-ink',
                )}
              >
                <Icon className="size-4" aria-hidden />
                {t(`feedback.cat.${id}`)}
              </button>
            )
          })}
        </div>
      </div>

      <Textarea label={t('feedback.message')} placeholder={t(`feedback.placeholder.${role}`)} value={message} onChange={(e) => setMessage(e.target.value)} rows={4} />

      {error && <Alert>{error}</Alert>}

      <div className="flex justify-end">
        <Button type="submit" icon={<Send className="size-4" aria-hidden />}>
          {t('feedback.send')}
        </Button>
      </div>
    </form>
  )
}

/** Small "Feedback" button for panel top bars (restaurant owner). */
export function FeedbackButton({ role, className }: { role: FeedbackRole; className?: string }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={clsx('inline-flex h-10 items-center gap-2 rounded-pill border border-border bg-surface-0 px-3.5 text-body-sm font-semibold text-ink transition-colors hover:border-brand-600 hover:text-brand-600', className)}
      >
        <MessageSquareHeart className="size-4 text-brand-600" aria-hidden />
        <span className="hidden sm:inline">{t('feedback.button')}</span>
        <span className="sr-only sm:hidden">{t('feedback.button')}</span>
      </button>
      <FeedbackDialog open={open} onClose={() => setOpen(false)} role={role} />
    </>
  )
}

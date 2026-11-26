import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { ArrowLeft, Bike, CheckCircle2, Inbox, Send, Store, User } from 'lucide-react'
import { PageHeader, Segmented, StatusPill, type PillTone } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/primitives'
import { formatDateTime } from '@/lib/format'
import { minutesAgo, useNow } from '@/features/restaurant/orderUtils'
import { replyTicket, setTicketStatus, ticketsStore, type TicketPriority, type TicketStatus } from '@/mocks/admin'

const P_TONE: Record<TicketPriority, PillTone> = { urgent: 'danger', high: 'warning', normal: 'brand', low: 'neutral' }
const S_TONE: Record<TicketStatus, PillTone> = { open: 'warning', pending: 'brand', resolved: 'success' }
const ROLE_ICON = { customer: User, restaurant: Store, rider: Bike }
const QUICK = ['quick1', 'quick2', 'quick3'] as const

export default function AdminSupportPage() {
  const { t, i18n } = useTranslation()
  const now = useNow()
  const tickets = ticketsStore.useStore()
  const [filter, setFilter] = useState<'open' | 'pending' | 'resolved'>('open')
  const list = tickets.filter((x) => x.status === filter)
  const [selId, setSelId] = useState<number | null>(tickets.find((x) => x.status === 'open')?.id ?? null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [text, setText] = useState('')
  const sel = tickets.find((x) => x.id === selId) ?? null

  const ago = (iso: string) => {
    const m = minutesAgo(iso, now)
    return m < 60 ? t('partner.minAgo', { count: m }) : m < 1440 ? t('admin.hAgo', { count: Math.floor(m / 60) }) : formatDateTime(iso, i18n.language)
  }

  const send = (e: FormEvent, status: TicketStatus) => {
    e.preventDefault()
    if (!sel || !text.trim()) return
    replyTicket(sel.id, text.trim(), status)
    setText('')
  }

  return (
    <>
      <PageHeader title={t('admin.supportTitle')} lead={t('admin.supportLead')} />

      <div className="grid overflow-hidden rounded-lg border border-border bg-surface-0 shadow-card lg:h-[calc(100dvh-15rem)] lg:min-h-[560px] lg:grid-cols-[360px_1fr]">
        {/* Inbox */}
        <aside className={clsx('flex min-h-0 flex-col border-border lg:border-e', mobileOpen && 'hidden lg:flex')}>
          <div className="border-b border-border p-3">
            <Segmented
              label={t('admin.supportTitle')}
              value={filter}
              onChange={setFilter}
              options={(['open', 'pending', 'resolved'] as const).map((s) => ({ value: s, label: t(`admin.ts.${s}`), count: tickets.filter((x) => x.status === s).length }))}
            />
          </div>
          <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
            {list.map((x) => {
              const Icon = ROLE_ICON[x.role]
              const last = x.messages[x.messages.length - 1]
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelId(x.id)
                      setMobileOpen(true)
                    }}
                    aria-current={sel?.id === x.id}
                    className={clsx('relative block w-full px-4 py-3.5 text-start transition-colors hover:bg-surface-50', sel?.id === x.id && 'bg-brand-50 hover:bg-brand-50')}
                  >
                    {sel?.id === x.id && <span className="absolute inset-y-0 start-0 w-1 bg-brand-600" aria-hidden />}
                    <span className="flex items-center gap-2">
                      <Icon className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
                      <span className="truncate text-body-sm font-semibold">{x.requester}</span>
                      <span className="ms-auto shrink-0 text-label text-ink-muted">{ago(x.created_at)}</span>
                    </span>
                    <span className="mt-1 block truncate font-semibold">{x.subject}</span>
                    <span className="mt-0.5 block truncate text-body-sm text-ink-muted">{last?.text}</span>
                    <span className="mt-2 flex items-center gap-2">
                      <StatusPill tone={P_TONE[x.priority]}>{t(`admin.pr.${x.priority}`)}</StatusPill>
                      <span className="text-label text-ink-muted tabular">#{x.id}</span>
                    </span>
                  </button>
                </li>
              )
            })}
            {list.length === 0 && (
              <li className="grid place-items-center gap-2 px-6 py-16 text-center text-ink-muted">
                <Inbox className="size-8" aria-hidden />
                {t('admin.inboxEmpty')}
              </li>
            )}
          </ul>
        </aside>

        {/* Conversation */}
        <section className={clsx('min-h-0 flex-col', mobileOpen ? 'flex' : 'hidden lg:flex')} aria-live="polite">
          {sel ? (
            <>
              <header className="flex flex-wrap items-start gap-3 border-b border-border px-5 py-4">
                <button type="button" onClick={() => setMobileOpen(false)} className="grid size-9 place-items-center rounded-full border border-border lg:hidden" aria-label={t('admin.backToInbox')}>
                  <ArrowLeft className="size-4 rtl:rotate-180" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-h3 font-bold">{sel.subject}</p>
                  <p className="text-body-sm text-ink-muted">
                    {sel.requester} · {t(`admin.role.${sel.role}`)}
                    {sel.order_number && (
                      <>
                        {' '}
                        · <span className="tabular">{sel.order_number}</span>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill tone={P_TONE[sel.priority]}>{t(`admin.pr.${sel.priority}`)}</StatusPill>
                  <StatusPill tone={S_TONE[sel.status]}>{t(`admin.ts.${sel.status}`)}</StatusPill>
                </div>
              </header>

              <ol className="min-h-[280px] flex-1 space-y-4 overflow-y-auto bg-surface-50 px-5 py-5">
                {sel.messages.map((m, i) => (
                  <li key={i} className={clsx('flex items-end gap-2.5', m.from === 'agent' && 'flex-row-reverse')}>
                    <Avatar name={m.name} size={32} />
                    <div className={clsx('max-w-[78%] rounded-lg px-4 py-2.5 shadow-card', m.from === 'agent' ? 'rounded-ee-sm bg-brand-600 text-white' : 'rounded-es-sm bg-surface-0')}>
                      <p className={clsx('text-label font-semibold', m.from === 'agent' ? 'text-white/75' : 'text-ink-muted')}>{m.name}</p>
                      <p className="text-body-sm">{m.text}</p>
                      <p className={clsx('mt-1 text-[11px]', m.from === 'agent' ? 'text-white/60' : 'text-ink-muted')}>{ago(m.at)}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {sel.status === 'resolved' ? (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4">
                  <p className="flex items-center gap-2 text-body-sm font-semibold text-success-600">
                    <CheckCircle2 className="size-4" aria-hidden />
                    {t('admin.ticketResolved')}
                  </p>
                  <Button size="sm" variant="secondary" onClick={() => setTicketStatus(sel.id, 'open')}>
                    {t('admin.reopen')}
                  </Button>
                </div>
              ) : (
                <form onSubmit={(e) => send(e, 'pending')} className="border-t border-border p-4">
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {QUICK.map((k) => (
                      <button key={k} type="button" onClick={() => setText(t(`admin.${k}`))} className="rounded-pill border border-border px-3 py-1 text-label font-semibold text-ink-muted hover:border-brand-600 hover:text-brand-600">
                        {t(`admin.${k}Label`)}
                      </button>
                    ))}
                  </div>
                  <label htmlFor="reply" className="sr-only">
                    {t('admin.reply')}
                  </label>
                  <textarea
                    id="reply"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={3}
                    placeholder={t('admin.replyPh', { name: sel.requester })}
                    className="w-full resize-none rounded-md border border-border-strong bg-surface-0 px-3 py-2.5 text-body-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
                  />
                  <div className="mt-2 flex flex-wrap justify-end gap-2">
                    <Button type="button" variant="secondary" disabled={!text.trim()} onClick={(e) => send(e, 'resolved')}>
                      {t('admin.sendResolve')}
                    </Button>
                    <Button type="submit" disabled={!text.trim()} icon={<Send className="size-4 rtl:-scale-x-100" />}>
                      {t('admin.send')}
                    </Button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <div className="grid flex-1 place-items-center p-10 text-center text-ink-muted">
              <div>
                <Inbox className="mx-auto size-10" aria-hidden />
                <p className="mt-2">{t('admin.pickTicket')}</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  )
}

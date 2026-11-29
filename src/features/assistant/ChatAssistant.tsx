import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { ArrowRight, Clock, MessageCircleMore, SendHorizonal, Sparkles, Star, X } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { useLocalName } from '@/lib/format'
import { reply, type BotReply } from './assistant'

interface Msg extends Partial<BotReply> {
  id: number
  from: 'bot' | 'me'
  text: string
}

const NUDGE_KEY = 'qz.bot.nudged'
let seq = 0

/** Floating "Zaika Assistant" chat. `mobileBottom` (px) keeps it above phone bottom bars. */
export function ChatAssistant({ mobileBottom = 16 }: { mobileBottom?: number }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const [nudge, setNudge] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: ++seq, from: 'bot', text: t('bot.welcome') }])
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // A one-time speech bubble that introduces the assistant.
  useEffect(() => {
    let seen = false
    try {
      seen = !!sessionStorage.getItem(NUDGE_KEY)
    } catch {
      /* storage blocked */
    }
    if (seen) return
    const show = setTimeout(() => setNudge(true), 2500)
    const hide = setTimeout(() => setNudge(false), 11000)
    return () => {
      clearTimeout(show)
      clearTimeout(hide)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    setNudge(false)
    try {
      sessionStorage.setItem(NUDGE_KEY, '1')
    } catch {
      /* storage blocked */
    }
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing])

  async function send(raw: string) {
    const q = raw.trim()
    if (!q || typing) return
    setText('')
    setMsgs((m) => [...m, { id: ++seq, from: 'me', text: q }])
    setTyping(true)
    const [answer] = await Promise.all([reply(q, t), new Promise((r) => setTimeout(r, 700 + Math.random() * 500))])
    setTyping(false)
    setMsgs((m) => [...m, { id: ++seq, from: 'bot', ...answer }])
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send(text)
  }

  const quick = ['track', 'deals', 'biryani', 'pay', 'grocery', 'help'] as const

  return (
    <div
      className="fixed end-4 bottom-[var(--qz-chat-b)] z-50 flex flex-col items-end gap-3 transition-[bottom] duration-300 md:end-6 md:bottom-6"
      style={{ '--qz-chat-b': `${mobileBottom}px` } as React.CSSProperties}
    >
      {open && (
        <section
          role="dialog"
          aria-label={t('bot.title')}
          className="animate-chat flex h-[min(580px,calc(100dvh-var(--qz-chat-b)-140px))] md:h-[min(580px,calc(100dvh-140px))] w-[min(390px,calc(100vw-32px))] origin-bottom-right flex-col overflow-hidden rounded-lg border border-border bg-surface-0 shadow-raised rtl:origin-bottom-left"
        >
          <header className="relative flex items-center gap-3 overflow-hidden bg-brand-fill px-4 py-3 text-white">
            <span aria-hidden className="animate-drift pointer-events-none absolute -end-10 -top-12 size-36 rounded-full bg-white/10" />
            <span className="relative grid size-11 place-items-center rounded-full bg-white">
              <Logo size={34} showWordmark={false} />
              <span className="absolute -end-0.5 -bottom-0.5 size-3 rounded-full border-2 border-brand-fill bg-[#22C55E]" />
            </span>
            <span className="relative min-w-0 flex-1">
              <span className="block font-display font-bold leading-tight">{t('bot.title')}</span>
              <span className="block text-label text-white/80">{t('bot.online')}</span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label={t('common.close')} className="relative grid size-9 place-items-center rounded-full transition hover:bg-white/15 active:scale-90">
              <X className="size-5" />
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-surface-50 px-3 py-4" aria-live="polite">
            {msgs.map((m) => (
              <Bubble key={m.id} m={m} onLink={() => setOpen(false)} />
            ))}
            {typing && (
              <div className="animate-msg flex w-fit items-center gap-1 rounded-lg rounded-es-sm bg-surface-0 px-4 py-3 shadow-card" aria-label={t('bot.typing')}>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="animate-typing size-2 rounded-full bg-brand-600" style={{ '--d': `${i * 150}ms` } as React.CSSProperties} />
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto border-t border-border bg-surface-0 px-3 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {quick.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => void send(t(`bot.q.${k}`))}
                disabled={typing}
                className="shrink-0 rounded-pill border border-brand-100 bg-brand-50 px-3 py-1.5 text-label font-semibold whitespace-nowrap text-brand-600 transition hover:-translate-y-0.5 hover:border-brand-600 active:scale-95 disabled:opacity-50"
              >
                {t(`bot.q.${k}`)}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex items-center gap-2 bg-surface-0 p-3">
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('bot.placeholder')}
              aria-label={t('bot.placeholder')}
              maxLength={200}
              className="h-11 min-w-0 flex-1 rounded-pill border border-border bg-surface-50 px-4 text-body-sm text-ink outline-none transition focus:border-brand-600 focus:bg-surface-0"
            />
            <button
              type="submit"
              disabled={!text.trim() || typing}
              aria-label={t('bot.send')}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-600 text-ink-inverse transition hover:bg-brand-700 active:scale-90 disabled:opacity-40"
            >
              <SendHorizonal className="size-5 rtl:-scale-x-100" />
            </button>
          </form>
        </section>
      )}

      {nudge && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="animate-msg relative max-w-60 rounded-lg rounded-ee-sm bg-surface-0 px-4 py-3 text-start text-body-sm shadow-raised"
        >
          <span className="flex items-center gap-1.5 font-semibold text-ink">
            <Sparkles className="size-4 text-saffron-500" aria-hidden />
            {t('bot.nudgeTitle')}
          </span>
          <span className="mt-0.5 block text-ink-muted">{t('bot.nudge')}</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? t('common.close') : t('bot.open')}
        className="group relative grid size-14 place-items-center rounded-full bg-brand-fill text-white shadow-raised transition hover:scale-105 active:scale-95"
      >
        {!open && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-brand-600/40 [animation-iteration-count:3]" />}
        <span key={String(open)} className="animate-pop grid place-items-center">
          {open ? <X className="size-6" /> : <MessageCircleMore className="size-7 transition group-hover:rotate-[-8deg]" />}
        </span>
        {!open && <span className="absolute -end-0.5 -top-0.5 size-3.5 rounded-full border-2 border-surface-0 bg-saffron-500" aria-hidden />}
      </button>
    </div>
  )
}

function Bubble({ m, onLink }: { m: Msg; onLink: () => void }) {
  const { t } = useTranslation()
  const name = useLocalName()
  const me = m.from === 'me'
  return (
    <div className={clsx('animate-msg flex flex-col gap-2', me ? 'items-end' : 'items-start')}>
      <p
        className={clsx(
          'max-w-[85%] rounded-lg px-4 py-2.5 text-body-sm whitespace-pre-line',
          me ? 'rounded-ee-sm bg-brand-fill text-white' : 'rounded-es-sm bg-surface-0 text-ink shadow-card',
        )}
      >
        {m.text}
      </p>
      {m.places && (
        <div className="flex w-full flex-col gap-2">
          {m.places.map((r, i) => (
            <Link
              key={r.id}
              to={`/r/${r.slug}`}
              onClick={onLink}
              style={{ '--d': `${120 + i * 90}ms` } as React.CSSProperties}
              className="animate-rise group flex items-center gap-3 rounded-md border border-border bg-surface-0 p-2 transition hover:-translate-y-0.5 hover:border-brand-600 hover:shadow-card"
            >
              <span className="size-14 shrink-0 overflow-hidden rounded-sm bg-surface-100">
                {r.cover_url && <img src={r.cover_url} alt="" loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-110" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-sm font-semibold text-ink">{name(r)}</span>
                <span className="mt-0.5 flex items-center gap-2 text-label text-ink-muted">
                  <span className="inline-flex items-center gap-0.5">
                    <Star className="size-3.5 fill-saffron-500 text-saffron-500" aria-hidden />
                    {r.rating}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <Clock className="size-3.5" aria-hidden />
                    {t('bot.min', { n: r.delivery_time_minutes })}
                  </span>
                  {r.deal_percent > 0 && <span className="rounded-pill bg-saffron-50 px-1.5 font-bold text-saffron-700">-{r.deal_percent}%</span>}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-brand-600 rtl:-scale-x-100" aria-hidden />
            </Link>
          ))}
        </div>
      )}
      {m.links && (
        <div className="flex flex-wrap gap-2">
          {m.links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={onLink}
              className="inline-flex items-center gap-1 rounded-pill bg-saffron-500 px-3 py-1.5 text-label font-bold text-navy-900 transition hover:brightness-95 active:scale-95"
            >
              {l.label}
              <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

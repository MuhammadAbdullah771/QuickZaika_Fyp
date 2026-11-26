import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { CalendarOff, Check, Copy, Flame, Plus, Trash2 } from 'lucide-react'
import { PageHeader, Panel } from '@/components/panel/PanelUI'
import { Button } from '@/components/ui/Button'
import { Input, Toggle } from '@/components/ui/primitives'
import { formatClock, formatDate } from '@/lib/format'
import { closuresStore, hoursStore, shopStore, type DayHours } from '@/mocks/partner'

const timeInput =
  'h-10 w-full rounded-md border border-border-strong bg-surface-0 px-2.5 text-body-sm tabular outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 disabled:opacity-40'

export default function HoursPage() {
  const { t, i18n } = useTranslation()
  const saved = hoursStore.useStore()
  const [rows, setRows] = useState<DayHours[]>(saved)
  const [flash, setFlash] = useState(false)
  const shop = shopStore.useStore()
  const closures = closuresStore.useStore()
  const [cDate, setCDate] = useState('')
  const [cReason, setCReason] = useState('')

  const today = (new Date().getDay() + 6) % 7
  const dirty = JSON.stringify(rows) !== JSON.stringify(saved)
  const loc = i18n.language === 'ur' ? 'ur-PK' : 'en-PK'
  const dayName = (d: number) => new Date(2026, 10, 23 + d).toLocaleDateString(loc, { weekday: 'long' })
  const setRow = (day: number, p: Partial<DayHours>) => setRows((r) => r.map((x) => (x.day === day ? { ...x, ...p } : x)))
  const weeklyHours = rows.filter((r) => r.open).reduce((s, r) => {
    const [a, b] = [r.opens, r.closes].map((x) => Number(x.slice(0, 2)) + Number(x.slice(3)) / 60)
    return s + (b! <= a! ? b! + 24 - a! : b! - a!)
  }, 0)

  return (
    <>
      <PageHeader
        title={t('partner.hoursTitle')}
        lead={t('partner.hoursLead', { hours: Math.round(weeklyHours) })}
        actions={
          <Button
            disabled={!dirty}
            icon={flash ? <Check className="size-4" /> : undefined}
            onClick={() => {
              hoursStore.set(rows)
              setFlash(true)
              setTimeout(() => setFlash(false), 1800)
            }}
          >
            {flash ? t('partner.saved') : t('partner.saveChanges')}
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title={t('partner.weekly')}
          className="xl:self-start"
          action={
            <button
              type="button"
              onClick={() => setRows((r) => r.map((x) => ({ ...x, open: r[0]!.open, opens: r[0]!.opens, closes: r[0]!.closes })))}
              className="inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-body-sm font-semibold text-brand-600 hover:bg-brand-50"
            >
              <Copy className="size-4" aria-hidden />
              {t('partner.copyMonday')}
            </button>
          }
          bodyClassName="p-0"
        >
          <ul className="divide-y divide-border">
            {rows.map((r) => (
              <li key={r.day} className={clsx('grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-5 py-4 sm:grid-cols-[150px_auto_1fr]', r.day === today && 'bg-brand-50/50')}>
                <div>
                  <p className="font-semibold">{dayName(r.day)}</p>
                  {r.day === today && <p className="text-label font-semibold text-brand-600">{t('partner.today')}</p>}
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={r.open}
                  aria-label={dayName(r.day)}
                  onClick={() => setRow(r.day, { open: !r.open })}
                  className="inline-flex items-center gap-2 justify-self-end text-body-sm font-semibold sm:justify-self-start"
                >
                  <span className={clsx('relative h-7 w-12 rounded-pill transition-colors', r.open ? 'bg-success-600' : 'bg-border-strong')}>
                    <span className={clsx('absolute top-0.5 size-6 rounded-full bg-white shadow-card transition-all', r.open ? 'start-[22px]' : 'start-0.5')} />
                  </span>
                  <span className={clsx('w-14 text-start', r.open ? 'text-success-600' : 'text-ink-muted')}>{r.open ? t('partner.open') : t('partner.closed')}</span>
                </button>
                <div className={clsx('col-span-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:col-span-1', !r.open && 'opacity-50')}>
                  <input type="time" aria-label={t('partner.opensAt')} value={r.opens} disabled={!r.open} onChange={(e) => setRow(r.day, { opens: e.target.value })} className={timeInput} />
                  <span className="text-ink-muted" aria-hidden>
                    –
                  </span>
                  <input type="time" aria-label={t('partner.closesAt')} value={r.closes} disabled={!r.open} onChange={(e) => setRow(r.day, { closes: e.target.value })} className={timeInput} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-6">
          <Panel title={t('partner.liveControls')}>
            <div className="space-y-5">
              <Toggle checked={shop.is_open} onChange={(v) => shopStore.set((s) => ({ ...s, is_open: v }))} label={t('partner.acceptingOrders')} description={t('partner.acceptingHint')} />
              <div className={clsx('rounded-md p-4 transition-colors', shop.busy ? 'bg-saffron-50' : 'bg-surface-50')}>
                <Toggle checked={shop.busy} onChange={(v) => shopStore.set((s) => ({ ...s, busy: v }))} label={t('partner.busyMode')} description={t('partner.busyHint')} />
                {shop.busy && (
                  <p className="mt-3 flex items-center gap-2 text-body-sm font-semibold text-saffron-700">
                    <Flame className="size-4" aria-hidden />
                    {t('partner.busyOn')}
                  </p>
                )}
              </div>
              <div>
                <p className="mb-2 text-body-sm font-semibold">{t('partner.defaultPrep')}</p>
                <div className="flex flex-wrap gap-1.5">
                  {[10, 15, 20, 25, 30, 45].map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={shop.prep_minutes === m}
                      onClick={() => shopStore.set((s) => ({ ...s, prep_minutes: m }))}
                      className={clsx(
                        'h-9 rounded-pill border px-3.5 text-body-sm font-semibold tabular',
                        shop.prep_minutes === m ? 'border-brand-600 bg-brand-600 text-ink-inverse' : 'border-border bg-surface-0 hover:border-border-strong',
                      )}
                    >
                      {m} min
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>

          <Panel title={t('partner.closures')} lead={t('partner.closuresLead')}>
            <ul className="space-y-2">
              {closures.map((c) => (
                <li key={c.id} className="flex items-center gap-3 rounded-md border border-border p-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-md bg-danger-50 text-danger-600">
                    <CalendarOff className="size-5" aria-hidden />
                  </span>
                  <span className="me-auto min-w-0">
                    <span className="block font-semibold">{formatDate(c.date, i18n.language)}</span>
                    <span className="block truncate text-body-sm text-ink-muted">{c.reason}</span>
                  </span>
                  <button type="button" onClick={() => closuresStore.set((l) => l.filter((x) => x.id !== c.id))} className="grid size-9 place-items-center rounded-md text-ink-muted hover:bg-surface-100 hover:text-danger-600" aria-label={t('partner.delete')}>
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
              {closures.length === 0 && <li className="text-body-sm text-ink-muted">{t('partner.noClosures')}</li>}
            </ul>
            <form
              className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (!cDate) return
                closuresStore.set((l) => [...l, { id: Date.now(), date: cDate, reason: cReason.trim() || t('partner.holiday') }].sort((a, b) => a.date.localeCompare(b.date)))
                setCDate('')
                setCReason('')
              }}
            >
              <Input label={t('partner.date')} type="date" value={cDate} onChange={(e) => setCDate(e.target.value)} />
              <Input label={t('partner.reason')} value={cReason} onChange={(e) => setCReason(e.target.value)} placeholder={t('partner.holiday')} />
              <Button type="submit" variant="secondary" disabled={!cDate} icon={<Plus className="size-4" />} className="sm:col-span-2">
                {t('partner.addClosure')}
              </Button>
            </form>
          </Panel>

          <p className="px-1 text-label text-ink-muted">{t('partner.hoursNote', { opens: formatClock(rows[today]!.opens), closes: formatClock(rows[today]!.closes) })}</p>
        </div>
      </div>
    </>
  )
}

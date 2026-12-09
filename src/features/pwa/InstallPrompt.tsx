import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Download, Share, SquarePlus, X } from 'lucide-react'

/** Chrome/Edge/Samsung Internet fire this when the site meets the install criteria. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'qz.installDismissedAt'
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000 // ask again after a week
const SHOW_DELAY_MS = 4000

const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

// iPhone/iPad Safari has no install event: users add the app by hand from the Share menu.
const isIosSafari = () => {
  const ua = navigator.userAgent
  const ios = /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)
  return ios && /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua)
}

const snoozed = () => {
  try {
    return Date.now() - Number(localStorage.getItem(DISMISS_KEY) ?? 0) < SNOOZE_MS
  } catch {
    return false
  }
}

/** "Add Quick Zaika to your home screen" banner for phones. */
export function InstallPrompt() {
  const { t } = useTranslation()
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [mode, setMode] = useState<'android' | 'ios' | null>(null)

  useEffect(() => {
    if (isStandalone() || snoozed()) return
    let timer: number | undefined

    const onPrompt = (e: Event) => {
      e.preventDefault() // keep the browser's own mini-infobar from showing; we show ours
      setDeferred(e as BeforeInstallPromptEvent)
      timer = window.setTimeout(() => setMode('android'), SHOW_DELAY_MS)
    }
    const onInstalled = () => {
      setMode(null)
      setDeferred(null)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    if (isIosSafari()) timer = window.setTimeout(() => setMode('ios'), SHOW_DELAY_MS)

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      window.clearTimeout(timer)
    }
  }, [])

  const dismiss = () => {
    setMode(null)
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {
      /* private mode */
    }
  }

  const install = async () => {
    if (!deferred) return
    await deferred.prompt()
    const { outcome } = await deferred.userChoice
    setDeferred(null)
    if (outcome === 'accepted') setMode(null)
    else dismiss()
  }

  if (!mode) return null

  return (
    <div
      role="dialog"
      aria-labelledby="qz-install-title"
      className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[60] mx-auto max-w-md animate-sheet md:hidden"
    >
      <div className="flex items-start gap-3 rounded-lg border border-border bg-surface-0 p-3 shadow-raised">
        <img src="/pwa/icon-192.png" alt="" className="size-12 shrink-0 rounded-md border border-border" />
        <div className="min-w-0 flex-1">
          <p id="qz-install-title" className="text-body-sm font-bold">
            {t('install.title')}
          </p>
          {mode === 'android' ? (
            <>
              <p className="mt-0.5 text-label text-ink-muted">{t('install.lead')}</p>
              <button
                type="button"
                onClick={install}
                className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-pill bg-brand-600 px-4 text-body-sm font-semibold text-white active:scale-[0.98]"
              >
                <Download className="size-4" aria-hidden />
                {t('install.button')}
              </button>
            </>
          ) : (
            <p className="mt-0.5 text-label text-ink-muted">
              {t('install.iosStep1')} <Share className="inline size-4 align-text-bottom text-brand-600" aria-label="Share" />{' '}
              {t('install.iosStep2')} <SquarePlus className="inline size-4 align-text-bottom text-brand-600" aria-hidden />{' '}
              <span className="font-semibold text-ink">{t('install.iosAction')}</span>
            </p>
          )}
        </div>
        <button type="button" onClick={dismiss} aria-label={t('install.later')} className="grid size-8 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-surface-100">
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}

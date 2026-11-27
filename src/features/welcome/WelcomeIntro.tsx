import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { clsx } from 'clsx'
import { ArrowRight, Banknote, Bike, Timer, X } from 'lucide-react'
import { useSession } from '@/features/auth/session'

const KEY = 'qz.welcomed'
const BRAND = 'Quick Zaika'
const ORBIT = ['/images/food/chicken-biryani.webp', '/images/food/chicken-tikka.webp', '/images/food/burger-deal.webp', '/images/food/chai-cup.webp', '/images/food/chapli-kabab.webp', '/images/food/cake.webp']
const CONFETTI_COLORS = ['#FF9F1C', '#FFC24D', '#FFFFFF', '#7FA6FF', '#4ADE80']

type Stage = 'intro' | 'card' | 'leaving' | 'off'

/** `?welcome=1` replays the intro (handy for demos); otherwise it shows once per browser to signed-out visitors. */
function shouldShow(signedIn: boolean) {
  try {
    if (new URLSearchParams(window.location.search).has('welcome')) return true
    return !signedIn && !localStorage.getItem(KEY)
  } catch {
    return false
  }
}

const prefersReducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const css = (vars: Record<string, string | number>) => vars as React.CSSProperties

/**
 * First-visit welcome: the panda mascot pops in with ripples and orbiting dishes, the wordmark
 * types itself in, then a welcome card rises with the key perks. Closing wipes the overlay away.
 */
export function WelcomeIntro() {
  const { t } = useTranslation()
  const user = useSession()
  const [stage, setStage] = useState<Stage>(() => (shouldShow(!!user) ? 'intro' : 'off'))
  const cta = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => {
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      /* private mode: it simply shows again next visit */
    }
    setStage((s) => (s === 'off' || s === 'leaving' ? s : 'leaving'))
  }, [])

  // Intro → card, then card focus; leaving → unmount after the wipe.
  useEffect(() => {
    if (stage === 'intro') {
      const id = setTimeout(() => setStage('card'), prefersReducedMotion() ? 0 : 2100)
      return () => clearTimeout(id)
    }
    if (stage === 'card') {
      const id = setTimeout(() => cta.current?.focus({ preventScroll: true }), 450)
      return () => clearTimeout(id)
    }
    if (stage === 'leaving') {
      const id = setTimeout(() => setStage('off'), prefersReducedMotion() ? 200 : 760)
      return () => clearTimeout(id)
    }
  }, [stage])

  useEffect(() => {
    if (stage === 'off') return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [stage === 'off', close]) // eslint-disable-line react-hooks/exhaustive-deps

  if (stage === 'off') return null
  const showCard = stage !== 'intro'

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('welcome.label')}
      data-leaving={stage === 'leaving' || undefined}
      className="qz-curtain qz-hero-mesh fixed inset-0 z-[100] overflow-y-auto overscroll-contain text-white"
    >
      <div className="qz-dots pointer-events-none fixed inset-0" aria-hidden />
      <div className="pointer-events-none fixed -end-40 -top-40 size-[560px] animate-blob bg-white/[0.07]" aria-hidden />
      <div className="pointer-events-none fixed -bottom-52 -start-40 size-[520px] animate-blob rounded-full bg-navy-900/30 [animation-delay:-8s]" aria-hidden />
      <div className="pointer-events-none fixed start-1/2 top-1/3 size-[420px] -translate-x-1/2 rounded-full bg-saffron-500/20 blur-3xl" aria-hidden />

      <button
        type="button"
        onClick={close}
        className="fixed end-4 top-4 z-10 inline-flex h-10 animate-[qz-fade_0.4s_ease-out_0.6s_both] items-center gap-1.5 rounded-pill border border-white/25 bg-white/10 px-4 text-body-sm font-semibold backdrop-blur-md transition-colors hover:bg-white/20"
      >
        {t('welcome.skip')}
        <X className="size-4" aria-hidden />
      </button>

      <div className="relative flex min-h-full flex-col items-center justify-center px-4 py-16">
        {/* Mascot stage: shrinks and lifts once the card arrives. */}
        <div
          className={clsx(
            'relative grid size-[230px] place-items-center transition-transform duration-700 ease-out-soft sm:size-[280px]',
            showCard && '-translate-y-6 scale-[0.62] sm:-translate-y-4 sm:scale-75',
          )}
          aria-hidden
        >
          {[0, 800, 1600].map((d) => (
            <span key={d} className="absolute inset-[18%] animate-ripple rounded-full border-2 border-white/40" style={css({ '--d': `${d}ms` })} />
          ))}
          <span className="absolute inset-[22%] rounded-full bg-white/15 shadow-[0_0_80px_rgb(255_255_255/0.25)] backdrop-blur-sm" />

          <div className="absolute inset-0 animate-orbit">
            {ORBIT.map((src, i) => {
              const angle = (i / ORBIT.length) * Math.PI * 2
              return (
                <span
                  key={src}
                  className="absolute size-[22%]"
                  style={{ left: `${50 + Math.cos(angle) * 44 - 11}%`, top: `${50 + Math.sin(angle) * 44 - 11}%` }}
                >
                  <span className="block size-full animate-orbit-in" style={css({ '--d': `${500 + i * 110}ms` })}>
                    <img src={src} alt="" className="size-full animate-orbit-counter rounded-full object-cover shadow-raised ring-[3px] ring-white" />
                  </span>
                </span>
              )
            })}
          </div>

          <img
            src="/brand/qz-mascot@2x.png"
            alt=""
            className="relative w-[46%] animate-mascot-in drop-shadow-[0_18px_24px_rgb(11_27_77/0.4)]"
            style={css({ '--d': '150ms' })}
          />
        </div>

        <p className="mt-4 font-display text-[40px] leading-none font-extrabold tracking-[-0.02em] drop-shadow-[0_4px_18px_rgb(11_27_77/0.35)] sm:text-[56px]" dir="ltr" aria-hidden>
          {BRAND.split('').map((ch, i) => (
            <span key={i} className={clsx('animate-letter', i >= 6 && 'text-saffron-500')} style={css({ '--d': `${700 + i * 55}ms` })}>
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
        </p>
        <p className="mt-3 animate-rise text-body-lg font-semibold text-white/85" style={css({ '--d': '1350ms' })}>
          {t('welcome.tagline')}
        </p>

        {showCard && <WelcomeCard ctaRef={cta} onClose={close} />}
      </div>
    </div>,
    document.body,
  )
}

function WelcomeCard({ ctaRef, onClose }: { ctaRef: React.RefObject<HTMLButtonElement | null>; onClose: () => void }) {
  const { t } = useTranslation()
  const perks = [
    { icon: Banknote, label: t('home.perkCod'), tone: 'bg-success-50 text-success-600' },
    { icon: Timer, label: t('home.perkFast'), tone: 'bg-saffron-50 text-saffron-700' },
    { icon: Bike, label: t('welcome.perkTrack'), tone: 'bg-brand-50 text-brand-600' },
  ]

  return (
    <div className="relative mt-8 w-full max-w-md">
      <Confetti />
      <div className="animate-sheet rounded-xl border border-white/60 bg-surface-0 p-6 text-ink shadow-[0_40px_80px_-24px_rgb(11_27_77/0.6)] sm:p-7 dark:border-white/10">
        <h2 className="text-h2 font-extrabold">{t('welcome.title')}</h2>
        <p className="mt-1.5 text-body text-ink-muted">{t('welcome.lead')}</p>

        <ul className="mt-5 space-y-2.5">
          {perks.map(({ icon: I, label, tone }, i) => (
            <li
              key={label}
              className="flex animate-rise items-center gap-3 rounded-md border border-border bg-surface-50 px-3 py-2.5 text-body-sm font-semibold"
              style={css({ '--d': `${200 + i * 110}ms` })}
            >
              <span className={clsx('grid size-9 shrink-0 place-items-center rounded-full', tone)}>
                <I className="size-[18px]" aria-hidden />
              </span>
              {label}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex animate-rise flex-col gap-2.5" style={css({ '--d': '560ms' })}>
          <button
            ref={ctaRef}
            type="button"
            onClick={onClose}
            className="qz-shine group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-md bg-brand-600 bg-gradient-brand px-6 text-body font-bold text-white shadow-glow transition-[transform,filter] duration-200 hover:-translate-y-px hover:brightness-110 active:scale-[0.98]"
          >
            {t('welcome.start')}
            <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
          </button>
          <Link
            to="/register"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-md text-body-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50"
          >
            {t('welcome.signup')}
          </Link>
        </div>
      </div>
    </div>
  )
}

/** One-shot burst of brand-coloured pieces from the top of the card. Positions are fixed per index. */
function Confetti() {
  const pieces = Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.2
    const dist = 140 + ((i * 37) % 110)
    return {
      x: `${Math.round(Math.cos(angle) * dist)}px`,
      y: `${Math.round(Math.sin(angle) * dist * 0.75 + 60)}px`,
      r: `${(i * 67) % 540 - 270}deg`,
      d: `${(i % 6) * 25}ms`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
      round: i % 3 === 0,
    }
  })
  return (
    <div className="pointer-events-none absolute start-1/2 top-6 z-10" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          className={clsx('absolute block animate-confetti', p.round ? 'size-2 rounded-full' : 'h-3 w-1.5 rounded-[2px]')}
          style={css({ '--x': p.x, '--y': p.y, '--r': p.r, '--d': p.d, background: p.color })}
        />
      ))}
    </div>
  )
}

import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { clsx } from 'clsx'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

/**
 * Dialog that is a centred modal on md+ and a bottom sheet on phones.
 * Escape and backdrop click close it; focus moves into it and returns on close.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  side,
  hideTitle,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  /** Render as a side drawer (end side) instead of a centred modal. */
  side?: boolean
  hideTitle?: boolean
}) {
  const { t } = useTranslation()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    panel.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus?.()
    }
  }, [open, onClose])

  // Phones: drag the sheet's handle down to dismiss it.
  const drag = useRef<{ y: number; dy: number } | null>(null)
  const onDown = (e: React.PointerEvent) => {
    if (side || window.matchMedia('(min-width: 768px)').matches) return
    drag.current = { y: e.clientY, dy: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (panel.current) {
      // The entrance animation's fill would override the inline transform.
      panel.current.style.animation = 'none'
      panel.current.style.transition = 'none'
    }
  }
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !panel.current) return
    drag.current.dy = Math.max(0, e.clientY - drag.current.y)
    panel.current.style.transform = `translateY(${drag.current.dy}px)`
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d || !panel.current) return
    panel.current.style.transition = 'transform 0.3s var(--qz-ease-out)'
    if (d.dy > 110) {
      panel.current.style.transform = 'translateY(100%)'
      window.setTimeout(onClose, 220)
    } else panel.current.style.transform = ''
  }

  if (!open) return null

  const widths = { sm: 'md:max-w-md', md: 'md:max-w-lg', lg: 'md:max-w-2xl' }

  return createPortal(
    <div className={clsx('fixed inset-0 z-50 flex', side ? 'justify-end' : 'items-end md:items-center md:justify-center md:p-6')}>
      <div className="absolute inset-0 animate-[qz-fade_0.25s_ease-out_both] bg-navy-900/55 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={clsx(
          'relative flex w-full flex-col bg-surface-0 shadow-sheet outline-none',
          side
            ? 'h-full max-w-md animate-drawer-end'
            : clsx('max-h-[92dvh] animate-sheet rounded-t-xl md:max-h-[88dvh] md:rounded-xl', widths[size]),
        )}
      >
        {!side && (
          <div
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className={clsx('flex touch-none justify-center pt-2.5 pb-1 md:hidden', hideTitle && 'absolute inset-x-0 top-0 z-20 h-8')}
            aria-hidden
          >
            <span className={clsx('h-1.5 w-11 rounded-pill', hideTitle ? 'bg-white/80 shadow-card' : 'bg-border-strong')} />
          </div>
        )}
        <div className={clsx('flex items-center gap-3 px-5 pt-4', hideTitle ? 'absolute end-0 top-0 z-10' : 'border-b border-border pb-3', !side && !hideTitle && 'max-md:pt-1')}>
          {!hideTitle && <h2 className="me-auto text-h3 font-bold">{title}</h2>}
          <button
            type="button"
            onClick={onClose}
            aria-label={t('nav.close')}
            className={clsx(
              'grid size-10 place-items-center rounded-full transition-[background-color,transform] duration-300 ease-out-soft hover:rotate-90 active:scale-90',
              hideTitle ? 'bg-surface-0/90 shadow-card backdrop-blur' : 'hover:bg-surface-100',
            )}
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

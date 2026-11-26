import { useEffect, useRef, type ReactNode } from 'react'
import { clsx } from 'clsx'

/** Fades a block up the first time it scrolls into view. Content is never hidden without JS support. */
export function Reveal({ children, className, as: Tag = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'section' } & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      el.setAttribute('data-shown', '')
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.setAttribute('data-shown', '')
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px 40px 0px', threshold: 0 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref as React.RefObject<HTMLDivElement>} className={clsx('qz-reveal', className)} {...rest}>
      {children}
    </Tag>
  )
}

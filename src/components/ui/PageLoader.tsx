/** Route-chunk fallback: a slim progress sweep plus the bobbing mascot. Fades in late so fast loads never flash it. */
export function PageLoader() {
  return (
    <div className="animate-[qz-fade_0.3s_ease-out_0.15s_both]" role="status" aria-label="Loading">
      <div className="fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden bg-brand-600/15">
        <div className="h-full w-full animate-loader-bar bg-gradient-to-r from-brand-600 to-saffron-500" />
      </div>
      <div className="grid min-h-[50dvh] place-items-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative grid size-24 place-items-center">
            <span className="absolute inset-0 animate-ripple rounded-full border-2 border-brand-600/40" />
            <span className="absolute inset-0 animate-ripple rounded-full border-2 border-brand-600/40" style={{ '--d': '1200ms' } as React.CSSProperties} />
            <img src="/brand/qz-mascot.png" srcSet="/brand/qz-mascot.png 1x, /brand/qz-mascot@2x.png 2x" alt="" className="relative w-16 animate-float-soft" />
          </div>
          <span className="flex gap-1.5" aria-hidden>
            {[0, 150, 300].map((d) => (
              <span key={d} className="size-2 animate-bounce-dot rounded-full bg-brand-600" style={{ '--d': `${d}ms` } as React.CSSProperties} />
            ))}
          </span>
        </div>
      </div>
    </div>
  )
}

import { useTranslation } from 'react-i18next'
import type { Order } from '@/types/domain'

/**
 * Illustrated live route: restaurant → customer, rider moves along it.
 * Stand-in until the rider app streams GPS; the shape (progress 0..1) stays the same.
 */

const P0 = { x: 80, y: 170 }
const P1 = { x: 300, y: -10 }
const P2 = { x: 520, y: 120 }

function at(t: number) {
  const u = 1 - t
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  }
}

/** Fraction of the trip done. Picked-up orders move with time until the ETA. */
export function tripProgress(o: Order): number {
  if (o.status === 'delivered') return 1
  if (o.status !== 'picked_up') return 0
  const start = o.status_times.picked_up ? new Date(o.status_times.picked_up).getTime() : Date.now()
  const eta = new Date(o.placed_at).getTime() + o.estimated_minutes * 60000
  const span = Math.max(60_000, Math.min(eta - start, 90_000))
  return Math.min(0.92, Math.max(0.06, (Date.now() - start) / span))
}

export function RouteMap({ order }: { order: Order }) {
  const { t } = useTranslation()
  const p = tripProgress(order)
  const rider = at(p)
  const moving = order.status === 'picked_up'

  return (
    <div className="relative overflow-hidden rounded-lg border border-border bg-surface-0 shadow-card">
      <svg viewBox="0 0 600 220" className="block h-52 w-full md:h-64" preserveAspectRatio="xMidYMid slice" role="img" aria-label={t('order.mapLabel')}>
        <rect width="600" height="220" fill="var(--qz-surface-100)" />
        {/* city blocks */}
        {Array.from({ length: 8 }, (_, c) =>
          Array.from({ length: 4 }, (_, r) => (
            <rect key={`${c}-${r}`} x={c * 78 + 6} y={r * 58 + 6} width={66} height={46} rx={6} fill="var(--qz-surface-0)" opacity={0.9} />
          )),
        )}
        <rect x={162} y={122} width={144} height={46} rx={8} fill="#B7E4C7" opacity={0.7} />
        <rect x={396} y={6} width={66} height={104} rx={8} fill="#B7E4C7" opacity={0.7} />
        <path d="M0 200 C 150 185, 300 215, 600 190" stroke="#A5D8FF" strokeWidth={14} fill="none" opacity={0.6} />

        {/* route */}
        <path d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`} stroke="var(--qz-border-strong)" strokeWidth={6} strokeDasharray="2 10" strokeLinecap="round" fill="none" />
        <path
          d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          stroke="var(--qz-brand-600)"
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
          pathLength={1}
          strokeDasharray={`${p} 1`}
          style={{ transition: 'stroke-dasharray 3s linear' }}
        />

        {/* restaurant */}
        <g transform={`translate(${P0.x} ${P0.y})`}>
          <circle r={20} fill="var(--qz-saffron-500)" />
          <path d="M-8 -3 h16 v10 h-16 z M-10 -3 l3 -7 h14 l3 7" fill="none" stroke="#0B1B4D" strokeWidth={2} strokeLinejoin="round" />
        </g>
        {/* home */}
        <g transform={`translate(${P2.x} ${P2.y})`}>
          <circle r={26} fill="var(--qz-brand-600)" opacity={0.15} className="motion-safe:animate-ping" style={{ transformOrigin: 'center', transformBox: 'fill-box' }} />
          <circle r={20} fill="var(--qz-brand-600)" />
          <path d="M-8 2 l8 -8 l8 8 v8 h-16 z" fill="none" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
        </g>
        {/* rider */}
        {(moving || p > 0) && p < 1 && (
          <g style={{ transform: `translate(${rider.x}px, ${rider.y}px)`, transition: 'transform 3s linear' }}>
            <circle r={18} fill="#fff" stroke="var(--qz-brand-600)" strokeWidth={3} />
            <g transform="translate(-9 -9) scale(0.75)" fill="none" stroke="#0B1B4D" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="5.5" cy="17.5" r="3.5" />
              <circle cx="18.5" cy="17.5" r="3.5" />
              <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
            </g>
          </g>
        )}
      </svg>
      <div className="absolute start-3 top-3 rounded-pill bg-surface-0/95 px-3 py-1 text-label font-semibold shadow-card">
        {moving ? t('order.mapMoving') : order.status === 'delivered' ? t('order.mapArrived') : t('order.mapKitchen')}
      </div>
    </div>
  )
}

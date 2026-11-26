import { clsx } from 'clsx'
import { useTranslation } from 'react-i18next'

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'delivered'
  | 'rejected'
  | 'cancelled'
  | 'delivery_failed'

const TONE: Record<OrderStatus, 'warning' | 'brand' | 'success' | 'danger'> = {
  pending: 'warning',
  accepted: 'brand',
  preparing: 'brand',
  ready_for_pickup: 'brand',
  picked_up: 'brand',
  delivered: 'success',
  rejected: 'danger',
  cancelled: 'danger',
  delivery_failed: 'danger',
}

const TONE_CLASS = {
  warning: 'bg-warning-50 text-warning-600',
  brand: 'bg-brand-50 text-brand-600',
  success: 'bg-success-50 text-success-600',
  danger: 'bg-danger-50 text-danger-600',
}

/** Order status chip. Colour plus a dot plus the word, so it never relies on colour alone. */
export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const { t } = useTranslation()

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-label font-semibold uppercase tracking-[0.06em]',
        TONE_CLASS[TONE[status]],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {t(`status.${status}`)}
    </span>
  )
}

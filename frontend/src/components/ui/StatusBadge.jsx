import { BOOKING_STATUS_LABEL, BOOKING_STATUS_TONE } from '../../constants/bookingStatus'

const TONE_CLASSES = {
  pending: 'bg-status-pending/10 text-status-pending',
  active: 'bg-status-active/10 text-status-active',
  done: 'bg-status-done/10 text-status-done',
  cancelled: 'bg-status-cancelled/10 text-status-cancelled',
}

/** Renders a booking status as a colored pill using the shared status→tone mapping. */
export default function StatusBadge({ status, className = '' }) {
  const tone = BOOKING_STATUS_TONE[status] ?? 'pending'
  const label = BOOKING_STATUS_LABEL[status] ?? status
  return (
    <span
      className={`rounded-pill inline-flex items-center px-3 py-1 text-xs font-bold tracking-[0.02em] uppercase ${TONE_CLASSES[tone]} ${className}`}
    >
      {label}
    </span>
  )
}

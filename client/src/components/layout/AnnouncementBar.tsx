import { computeFreeDeliveryShortfallPaise } from '../../services/pricingService.ts'
import { formatInrFromPaise } from '../../utils/currency.ts'

interface AnnouncementBarProps {
  bagSubtotalPaise: number
}

export function AnnouncementBar({ bagSubtotalPaise }: AnnouncementBarProps) {
  let message =
    'Complimentary delivery on orders above ₹999 · ₹49 flat delivery below ₹999'

  if (bagSubtotalPaise > 0) {
    const shortfallPaise = computeFreeDeliveryShortfallPaise(bagSubtotalPaise)
    message =
      shortfallPaise === 0
        ? 'Complimentary delivery unlocked on your bag'
        : `Add ${formatInrFromPaise(shortfallPaise)} more for free delivery`
  }

  return (
    <div className="bg-[var(--color-ink)] text-[var(--color-canvas)] px-4 py-2 text-center text-xs tracking-normal">
      <p className="mx-auto max-w-[1440px] truncate">{message}</p>
    </div>
  )
}

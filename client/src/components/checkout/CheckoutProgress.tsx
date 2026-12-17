import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from '../../app/routes.ts'

export function CheckoutProgress() {
  return (
    <nav aria-label="Checkout progress" className="text-xs sm:text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-[var(--color-muted)]">
        <li>
          <Link
            to={APP_ROUTES.BAG}
            className="inline-flex min-h-11 items-center hover:text-[var(--color-ink)] hover:underline underline-offset-4"
          >
            Bag
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-3.5 w-3.5" />
        </li>
        <li>
          <span
            aria-current="step"
            className="inline-flex min-h-11 items-center font-semibold text-[var(--color-ink)] underline decoration-[var(--color-accent)] decoration-2 underline-offset-4"
          >
            Checkout
          </span>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="h-3.5 w-3.5" />
        </li>
        <li>
          <span className="inline-flex min-h-11 items-center">
            Confirmation
          </span>
        </li>
      </ol>
    </nav>
  )
}

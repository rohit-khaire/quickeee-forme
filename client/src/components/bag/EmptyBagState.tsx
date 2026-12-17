import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from '../../app/routes.ts'

export function EmptyBagState() {
  return (
    <div className="border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center sm:px-10 sm:py-20">
      <div className="mx-auto max-w-md space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)]">
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 className="font-editorial text-2xl font-normal text-[var(--color-ink)] sm:text-3xl">
            Your bag is empty
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-muted)]">
            No items have been added yet. Explore desk essentials, stationery,
            workspace organization, and everyday carry to begin your order.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          <Link
            to={APP_ROUTES.LISTING}
            className="inline-flex min-h-11 w-full items-center justify-center bg-[var(--color-ink)] px-6 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)] sm:w-auto"
          >
            Explore collection
          </Link>
          <button
            type="button"
            disabled
            className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center border border-[var(--color-border)] bg-[var(--color-canvas)] px-6 text-sm font-medium text-[var(--color-muted)] sm:w-auto"
          >
            Proceed to checkout
          </button>
        </div>
      </div>
    </div>
  )
}

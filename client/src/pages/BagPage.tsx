import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from '../app/routes.ts'
import { BagItemCard } from '../components/bag/BagItemCard.tsx'
import { EmptyBagState } from '../components/bag/EmptyBagState.tsx'
import { OrderSummaryCard } from '../components/bag/OrderSummaryCard.tsx'
import { StoreLayout } from '../components/layout/StoreLayout.tsx'
import { PRODUCTS } from '../data/products.ts'
import {
  calculateOrderSummary,
  resolveBagLines,
} from '../services/pricingService.ts'
import { useBagStore } from '../store/useBagStore.ts'

export function BagPage() {
  const bagItems = useBagStore((state) => state.items)
  const updateQuantity = useBagStore((state) => state.updateQuantity)
  const changeVariant = useBagStore((state) => state.changeVariant)
  const removeItem = useBagStore((state) => state.removeItem)

  const lines = resolveBagLines(bagItems, PRODUCTS)
  const summary = calculateOrderSummary(bagItems, PRODUCTS)

  return (
    <StoreLayout
      bagSubtotalPaise={summary.sellingSubtotalPaise}
      totalBagQuantity={summary.totalQuantity}
      showListingControls={false}
    >
      <section
        aria-label="Shopping bag"
        className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-10"
      >
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="font-editorial text-3xl font-normal tracking-tight text-[var(--color-ink)] sm:text-4xl">
              Your bag
            </h1>
            <p className="tabular-nums text-sm text-[var(--color-muted)]">
              {summary.totalQuantity}{' '}
              {summary.totalQuantity === 1 ? 'item' : 'items'}
            </p>
          </div>

          <Link
            to={APP_ROUTES.LISTING}
            className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-medium text-[var(--color-ink)] transition-colors hover:text-[var(--color-accent)] sm:self-auto"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Continue shopping</span>
          </Link>
        </div>

        {lines.length === 0 ? (
          <EmptyBagState />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ul className="space-y-4">
                {lines.map((line) => (
                  <li key={`${line.product.id}::${line.variant.id}`}>
                    <BagItemCard
                      line={line}
                      onUpdateQuantity={updateQuantity}
                      onChangeVariant={changeVariant}
                      onRemove={removeItem}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <aside
              aria-label="Order summary"
              className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start"
            >
              <OrderSummaryCard summary={summary} />
            </aside>
          </div>
        )}
      </section>
    </StoreLayout>
  )
}

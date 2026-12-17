import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { StoreLayout } from '../components/layout/StoreLayout.tsx'
import { PRODUCTS } from '../data/products.ts'
import { BagPage } from '../pages/BagPage.tsx'
import { CouponsPage } from '../pages/CouponsPage.tsx'
import { ProductListingPage } from '../pages/ProductListingPage.tsx'
import { calculateOrderSummary } from '../services/pricingService.ts'
import { useBagStore } from '../store/useBagStore.ts'
import { APP_ROUTES } from './routes.ts'

function MilestonePendingRoute({ screenTitle }: { screenTitle: string }) {
  const bagItems = useBagStore((state) => state.items)
  const activeCouponCode = useBagStore((state) => state.activeCouponCode)
  const summary = calculateOrderSummary(bagItems, PRODUCTS, {
    activeCouponCode,
  })

  return (
    <StoreLayout
      bagSubtotalPaise={summary.sellingSubtotalPaise}
      totalBagQuantity={summary.totalQuantity}
      showListingControls={false}
    >
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
        <div className="space-y-4 border border-[var(--color-border)] bg-[var(--color-surface)] p-8">
          <h1 className="font-editorial text-2xl font-normal text-[var(--color-ink)]">
            {screenTitle}
          </h1>
          <p className="text-sm text-[var(--color-muted)]">
            Scheduled for the next milestone. Your bag count (
            {summary.totalQuantity}) is preserved.
          </p>
          <div className="pt-2">
            <Link
              to={APP_ROUTES.LISTING}
              className="inline-flex min-h-11 items-center justify-center bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)]"
            >
              Back to collection
            </Link>
          </div>
        </div>
      </div>
    </StoreLayout>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={APP_ROUTES.LISTING} element={<ProductListingPage />} />
        <Route path={APP_ROUTES.BAG} element={<BagPage />} />
        <Route path={APP_ROUTES.COUPONS} element={<CouponsPage />} />
        <Route
          path={APP_ROUTES.CHECKOUT}
          element={<MilestonePendingRoute screenTitle="Checkout & Payment" />}
        />
        <Route
          path={APP_ROUTES.SUCCESS}
          element={<MilestonePendingRoute screenTitle="Order Confirmation" />}
        />
        <Route path="*" element={<ProductListingPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

import {
  Calendar,
  CreditCard,
  ImageOff,
  MapPin,
  PackageCheck,
  ShoppingBag,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { APP_ROUTES } from '../app/routes.ts'
import { StoreLayout } from '../components/layout/StoreLayout.tsx'
import { PRODUCTS } from '../data/products.ts'
import { calculateOrderSummary } from '../services/pricingService.ts'
import { useBagStore } from '../store/useBagStore.ts'
import { OrderSnapshotSchema } from '../types/checkout.ts'
import { formatInrFromPaise } from '../utils/currency.ts'

const orderTimestampFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function formatOrderTimestamp(iso: string): string {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) {
    return iso
  }
  return orderTimestampFormatter.format(parsed)
}

export function SuccessPage() {
  const navigate = useNavigate()
  const bagItems = useBagStore((state) => state.items)
  const activeCouponCode = useBagStore((state) => state.activeCouponCode)
  const rawLastOrder = useBagStore((state) => state.lastOrder)
  const clearBag = useBagStore((state) => state.clearBag)
  const clearLastOrder = useBagStore((state) => state.clearLastOrder)

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})
  const [isContinuing, setIsContinuing] = useState(false)
  const continuingRef = useRef(false)

  const headerSummary = calculateOrderSummary(bagItems, PRODUCTS, {
    activeCouponCode,
  })

  const parsedOrder = OrderSnapshotSchema.safeParse(rawLastOrder)
  const order = parsedOrder.success ? parsedOrder.data : null

  const handleContinueShopping = () => {
    if (continuingRef.current || isContinuing) {
      return
    }
    continuingRef.current = true
    setIsContinuing(true)
    clearBag()
    clearLastOrder()
    navigate(APP_ROUTES.LISTING, { replace: true })
  }

  return (
    <StoreLayout
      bagSubtotalPaise={headerSummary.sellingSubtotalPaise}
      totalBagQuantity={headerSummary.totalQuantity}
      showListingControls={false}
    >
      <section
        aria-label="Order confirmation"
        className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10"
      >
        {order === null ? (
          <div className="mx-auto max-w-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-14 text-center sm:px-10 sm:py-16">
            <div className="mx-auto max-w-md space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <h1 className="font-editorial text-2xl font-normal text-[var(--color-ink)] sm:text-3xl">
                  No recent order found
                </h1>
                <p className="text-sm leading-relaxed text-[var(--color-muted)]">
                  There is no active order confirmation to display. Explore our
                  collection or return to your bag to place a simulated order.
                </p>
              </div>

              <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
                <Link
                  to={APP_ROUTES.LISTING}
                  className="inline-flex min-h-11 items-center justify-center bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)]"
                >
                  Explore collection
                </Link>
                <Link
                  to={APP_ROUTES.BAG}
                  className="inline-flex min-h-11 items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
                >
                  View bag
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl space-y-8">
            <header className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <div
                    aria-hidden="true"
                    className="animate-confirm-circle flex h-12 w-12 shrink-0 items-center justify-center border border-[var(--color-accent)] bg-[var(--color-canvas)] text-[var(--color-accent)]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-6 w-6"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path
                        d="M5 12.5l4.5 4.5L19 7.5"
                        className="animate-draw-check"
                      />
                    </svg>
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-flex items-center border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-muted)]">
                      Simulated order · Demo payment
                    </span>
                    <h1 className="font-editorial text-3xl font-normal tracking-tight text-[var(--color-ink)] sm:text-4xl">
                      Your order is confirmed.
                    </h1>
                    <p className="max-w-xl text-sm leading-relaxed text-[var(--color-muted)]">
                      Thank you for shopping with FORME. Your simulated order has
                      been recorded and prepared for dispatch.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isContinuing}
                  onClick={handleContinueShopping}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)] disabled:cursor-not-allowed disabled:bg-[var(--color-muted)]"
                >
                  Continue shopping
                </button>
              </div>

              <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--color-border)] pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1">
                  <dt className="flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
                    <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Order ID</span>
                  </dt>
                  <dd className="font-mono text-sm font-semibold text-[var(--color-ink)]">
                    {order.orderId}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Placed on</span>
                  </dt>
                  <dd className="tabular-nums text-sm font-medium text-[var(--color-ink)]">
                    {formatOrderTimestamp(order.createdAtIso)}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Payment method</span>
                  </dt>
                  <dd className="text-sm font-medium text-[var(--color-ink)]">
                    {order.payment.displayLabel} (Simulated)
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-xs text-[var(--color-muted)]">
                    Estimated delivery
                  </dt>
                  <dd className="text-sm font-medium text-[var(--color-accent)]">
                    {order.estimatedDeliveryLabel}
                  </dd>
                </div>
              </dl>
            </header>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
                  <div className="mb-4 flex items-center gap-2 border-b border-[var(--color-border)] pb-3">
                    <MapPin
                      className="h-4 w-4 text-[var(--color-accent)]"
                      aria-hidden="true"
                    />
                    <h2 className="font-editorial text-xl font-normal text-[var(--color-ink)]">
                      Delivery address
                    </h2>
                  </div>

                  <address className="not-italic space-y-1 text-sm leading-relaxed text-[var(--color-ink)]">
                    <p className="font-medium">{order.address.fullName}</p>
                    <p className="text-[var(--color-muted)]">
                      {order.address.house}, {order.address.street}
                    </p>
                    {order.address.landmark ? (
                      <p className="text-[var(--color-muted)]">
                        Landmark: {order.address.landmark}
                      </p>
                    ) : null}
                    <p className="tabular-nums text-[var(--color-muted)]">
                      {order.address.city}, {order.address.state} —{' '}
                      {order.address.pinCode}
                    </p>
                    <p className="tabular-nums pt-1 text-xs text-[var(--color-ink)]">
                      Mobile: {order.address.mobile}
                    </p>
                  </address>
                </div>

                <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
                  <h2 className="mb-4 border-b border-[var(--color-border)] pb-3 font-editorial text-xl font-normal text-[var(--color-ink)]">
                    Items ordered ({order.items.reduce((s, i) => s + i.quantity, 0)})
                  </h2>

                  <ul className="divide-y divide-[var(--color-border)]">
                    {order.items.map((item) => {
                      const imgKey = `${item.productId}::${item.variantId}`
                      const hasImgError = failedImages[imgKey] === true
                      return (
                        <li
                          key={imgKey}
                          className="flex gap-3.5 py-4 first:pt-0 last:pb-0 sm:gap-4"
                        >
                          <div className="aspect-[3/4] w-16 shrink-0 overflow-hidden border border-[var(--color-border)] bg-[var(--color-canvas)] sm:w-20">
                            {hasImgError ? (
                              <div
                                role="img"
                                aria-label={item.productName}
                                className="flex h-full w-full items-center justify-center bg-[var(--color-skeleton)] text-[var(--color-muted)]"
                              >
                                <ImageOff
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </div>
                            ) : (
                              <img
                                src={item.imageSrc}
                                alt={item.productName}
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [imgKey]: true,
                                  }))
                                }
                                className="h-full w-full object-cover object-center"
                              />
                            )}
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-start">
                            <div className="min-w-0 space-y-0.5">
                              <p className="text-xs text-[var(--color-muted)]">
                                {item.brand}
                              </p>
                              <h3 className="text-sm font-medium text-[var(--color-ink)]">
                                {item.productName}
                              </h3>
                              <p className="text-xs text-[var(--color-muted)]">
                                Variant: {item.variantLabel}
                              </p>
                              <p className="tabular-nums text-xs text-[var(--color-muted)]">
                                Qty {item.quantity} ·{' '}
                                {formatInrFromPaise(item.unitSellingPricePaise)}{' '}
                                each
                              </p>
                            </div>

                            <div className="tabular-nums shrink-0 sm:text-right">
                              <p className="text-sm font-semibold text-[var(--color-ink)]">
                                {formatInrFromPaise(item.lineSellingPricePaise)}
                              </p>
                              {item.unitMrpPaise > item.unitSellingPricePaise ? (
                                <p className="text-xs text-[var(--color-muted)] line-through">
                                  {formatInrFromPaise(
                                    item.unitMrpPaise * item.quantity,
                                  )}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>

              <aside
                aria-label="Payment summary"
                className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start"
              >
                <div className="space-y-5 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
                  <h2 className="border-b border-[var(--color-border)] pb-3 font-editorial text-xl font-normal text-[var(--color-ink)]">
                    Payment breakdown
                  </h2>

                  <dl className="tabular-nums space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[var(--color-muted)]">Total MRP</dt>
                      <dd className="text-[var(--color-ink)]">
                        {formatInrFromPaise(order.pricing.totalMrpPaise)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[var(--color-muted)]">
                        Product discount
                      </dt>
                      <dd
                        className={
                          order.pricing.productDiscountPaise > 0
                            ? 'font-medium text-[var(--color-accent)]'
                            : 'text-[var(--color-ink)]'
                        }
                      >
                        {order.pricing.productDiscountPaise > 0
                          ? `−${formatInrFromPaise(order.pricing.productDiscountPaise)}`
                          : formatInrFromPaise(0)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[var(--color-muted)]">
                        Coupon discount
                        {order.pricing.appliedCouponCode
                          ? ` (${order.pricing.appliedCouponCode})`
                          : ''}
                      </dt>
                      <dd
                        className={
                          order.pricing.couponDiscountPaise > 0
                            ? 'font-medium text-[var(--color-accent)]'
                            : 'text-[var(--color-ink)]'
                        }
                      >
                        {order.pricing.couponDiscountPaise > 0
                          ? `−${formatInrFromPaise(order.pricing.couponDiscountPaise)}`
                          : formatInrFromPaise(0)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-[var(--color-muted)]">Delivery fee</dt>
                      <dd className="text-[var(--color-ink)]">
                        {order.pricing.deliveryFeePaise === 0
                          ? 'Free'
                          : formatInrFromPaise(order.pricing.deliveryFeePaise)}
                      </dd>
                    </div>

                    <div className="flex items-baseline justify-between gap-4 border-t border-[var(--color-border)] pt-3">
                      <dt className="text-base font-medium text-[var(--color-ink)]">
                        Amount paid
                      </dt>
                      <dd className="text-lg font-semibold text-[var(--color-ink)]">
                        {formatInrFromPaise(order.pricing.finalPayablePaise)}
                      </dd>
                    </div>
                  </dl>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      disabled={isContinuing}
                      onClick={handleContinueShopping}
                      className="inline-flex min-h-11 w-full items-center justify-center bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)] disabled:cursor-not-allowed disabled:bg-[var(--color-muted)]"
                    >
                      Continue shopping
                    </button>
                    <p className="text-center text-[11px] text-[var(--color-muted)]">
                      Continuing clears your bag and starts a fresh session.
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </section>
    </StoreLayout>
  )
}

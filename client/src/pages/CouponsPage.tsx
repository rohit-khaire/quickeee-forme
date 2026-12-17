import { ArrowLeft, Check, Info, ShoppingBag, Tag, X } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from '../app/routes.ts'
import { CouponCard } from '../components/coupons/CouponCard.tsx'
import { StoreLayout } from '../components/layout/StoreLayout.tsx'
import { COUPONS } from '../data/coupons.ts'
import { PRODUCTS } from '../data/products.ts'
import { evaluateCoupon, validateCouponCode } from '../services/couponService.ts'
import { calculateOrderSummary } from '../services/pricingService.ts'
import { useBagStore } from '../store/useBagStore.ts'
import { formatInrFromPaise } from '../utils/currency.ts'

interface CouponsPageProps {
  referenceDate?: Date
}

export function CouponsPage({ referenceDate }: CouponsPageProps) {
  const bagItems = useBagStore((state) => state.items)
  const activeCouponCode = useBagStore((state) => state.activeCouponCode)
  const couponNotice = useBagStore((state) => state.couponNotice)
  const applyCoupon = useBagStore((state) => state.applyCoupon)
  const removeCoupon = useBagStore((state) => state.removeCoupon)
  const clearCouponNotice = useBagStore((state) => state.clearCouponNotice)

  const [manualCode, setManualCode] = useState('')
  const [formFeedback, setFormFeedback] = useState<{
    kind: 'error' | 'success'
    message: string
  } | null>(null)

  const summary = calculateOrderSummary(bagItems, PRODUCTS, {
    activeCouponCode,
    referenceDate,
  })
  const isEmptyBag = summary.totalQuantity <= 0

  const evaluations = COUPONS.map((coupon) =>
    evaluateCoupon(coupon, summary.sellingSubtotalPaise, referenceDate),
  )
  const availableCoupons = evaluations.filter((item) => item.eligible)
  const unavailableCoupons = evaluations.filter((item) => !item.eligible)

  const handleApplyCode = (code: string) => {
    const result = validateCouponCode(
      code,
      COUPONS,
      summary.sellingSubtotalPaise,
      referenceDate,
    )

    if (!result.ok) {
      setFormFeedback({ kind: 'error', message: result.error })
      return
    }

    applyCoupon(result.coupon.code, referenceDate)
    setManualCode('')
    setFormFeedback({
      kind: 'success',
      message: `${result.coupon.code} applied — you save ${formatInrFromPaise(result.discountPaise)}.`,
    })
  }

  const handleManualSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    handleApplyCode(manualCode)
  }

  const handleRemove = () => {
    const prevCode = summary.appliedCoupon?.code
    removeCoupon()
    setFormFeedback(
      prevCode
        ? {
            kind: 'success',
            message: `Coupon ${prevCode} removed. Undiscounted bag total restored.`,
          }
        : null,
    )
  }

  return (
    <StoreLayout
      bagSubtotalPaise={summary.sellingSubtotalPaise}
      totalBagQuantity={summary.totalQuantity}
      showListingControls={false}
    >
      <section
        aria-label="Offers and coupons"
        className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-10"
      >
        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <h1 className="font-editorial text-3xl font-normal tracking-tight text-[var(--color-ink)] sm:text-4xl">
              Offers &amp; coupons
            </h1>
            <p className="max-w-2xl text-sm text-[var(--color-muted)]">
              One coupon may be active per order. Minimum order values apply to
              your merchandise subtotal before coupon discount.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={APP_ROUTES.BAG}
              className="inline-flex min-h-11 items-center gap-2 border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to bag</span>
            </Link>
            <Link
              to={APP_ROUTES.LISTING}
              className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-[var(--color-ink)] underline underline-offset-4 hover:text-[var(--color-accent)]"
            >
              Continue shopping
            </Link>
          </div>
        </div>

        {couponNotice ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start justify-between gap-3 border border-[var(--color-accent)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-ink)]"
          >
            <div className="flex items-start gap-2.5">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]"
                aria-hidden="true"
              />
              <p>{couponNotice}</p>
            </div>
            <button
              type="button"
              aria-label="Dismiss coupon notice"
              onClick={clearCouponNotice}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {isEmptyBag ? (
          <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--color-border)] bg-[var(--color-canvas)]">
                  <ShoppingBag
                    className="h-5 w-5 text-[var(--color-ink)]"
                    aria-hidden="true"
                  />
                </div>
                <div className="space-y-1">
                  <h2 className="font-editorial text-xl font-normal text-[var(--color-ink)]">
                    Coupons require items in your bag
                  </h2>
                  <p className="text-sm text-[var(--color-muted)]">
                    Your bag is currently empty. Add desk essentials or
                    stationery first to unlock and apply an offer.
                  </p>
                </div>
              </div>

              <Link
                to={APP_ROUTES.LISTING}
                className="inline-flex min-h-11 shrink-0 items-center justify-center bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)]"
              >
                Explore collection
              </Link>
            </div>
          </div>
        ) : null}

        {summary.appliedCoupon ? (
          <div className="flex flex-col gap-3 border border-[var(--color-accent)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="space-y-0.5">
              <p className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                <Check
                  className="h-4 w-4 text-[var(--color-accent)]"
                  aria-hidden="true"
                />
                <span>Active coupon: {summary.appliedCoupon.code}</span>
              </p>
              <p className="tabular-nums text-xs text-[var(--color-muted)]">
                Saving {formatInrFromPaise(summary.couponDiscountPaise)} · Final
                payable {formatInrFromPaise(summary.finalPayablePaise)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={APP_ROUTES.BAG}
                className="inline-flex min-h-11 items-center justify-center bg-[var(--color-ink)] px-4 text-xs font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)]"
              >
                Return to bag
              </Link>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex min-h-11 items-center justify-center border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 text-xs font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
              >
                Remove coupon
              </button>
            </div>
          </div>
        ) : null}

        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
          <form onSubmit={handleManualSubmit} className="space-y-3" noValidate>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-1.5">
                <label
                  htmlFor="manual-coupon-code"
                  className="flex items-center gap-2 text-sm font-medium text-[var(--color-ink)]"
                >
                  <Tag
                    className="h-4 w-4 text-[var(--color-accent)]"
                    aria-hidden="true"
                  />
                  <span>Have a coupon code?</span>
                </label>
                <input
                  id="manual-coupon-code"
                  type="text"
                  value={manualCode}
                  disabled={isEmptyBag}
                  onChange={(e) => {
                    setManualCode(e.target.value)
                    if (formFeedback) {
                      setFormFeedback(null)
                    }
                  }}
                  placeholder={
                    isEmptyBag
                      ? 'Add items to your bag to enter a code'
                      : 'Enter code (e.g. DESK200)'
                  }
                  autoComplete="off"
                  className="h-11 w-full border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={isEmptyBag}
                className="inline-flex min-h-11 shrink-0 items-center justify-center bg-[var(--color-ink)] px-6 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)] disabled:cursor-not-allowed disabled:border disabled:border-[var(--color-border)] disabled:bg-[var(--color-canvas)] disabled:text-[var(--color-muted)]"
              >
                Apply
              </button>
            </div>

            {formFeedback ? (
              <p
                role={formFeedback.kind === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                className={`text-xs font-medium ${
                  formFeedback.kind === 'error'
                    ? 'text-[var(--color-accent)]'
                    : 'text-[var(--color-ink)]'
                }`}
              >
                {formFeedback.message}
              </p>
            ) : null}
          </form>
        </div>

        <div className="space-y-8 pt-2">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-editorial text-2xl font-normal text-[var(--color-ink)]">
                Available coupons
              </h2>
              <span className="tabular-nums text-xs text-[var(--color-muted)]">
                {availableCoupons.length}{' '}
                {availableCoupons.length === 1 ? 'offer' : 'offers'}
              </span>
            </div>

            {availableCoupons.length === 0 ? (
              <p className="border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm text-[var(--color-muted)]">
                {isEmptyBag
                  ? 'No coupons are available while your bag is empty.'
                  : 'No coupons match your current merchandise subtotal yet. Check the requirements below to unlock an offer.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {availableCoupons.map((evaluation) => (
                  <CouponCard
                    key={evaluation.coupon.id}
                    evaluation={evaluation}
                    isApplied={
                      summary.appliedCoupon?.code === evaluation.coupon.code
                    }
                    onApply={handleApplyCode}
                    onRemove={handleRemove}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-editorial text-2xl font-normal text-[var(--color-ink)]">
                Unavailable coupons
              </h2>
              <span className="tabular-nums text-xs text-[var(--color-muted)]">
                {unavailableCoupons.length}{' '}
                {unavailableCoupons.length === 1 ? 'offer' : 'offers'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {unavailableCoupons.map((evaluation) => (
                <CouponCard
                  key={evaluation.coupon.id}
                  evaluation={evaluation}
                  isApplied={false}
                  onApply={handleApplyCode}
                  onRemove={handleRemove}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </StoreLayout>
  )
}

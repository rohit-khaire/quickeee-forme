import { Check, ChevronRight, Tag, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from '../../app/routes.ts'
import {
  FREE_DELIVERY_MIN_QUALIFYING_PAISE,
  type OrderSummary,
} from '../../services/pricingService.ts'
import { formatInrFromPaise } from '../../utils/currency.ts'

interface OrderSummaryCardProps {
  summary: OrderSummary
  onRemoveCoupon?: () => void
}

export function OrderSummaryCard({
  summary,
  onRemoveCoupon,
}: OrderSummaryCardProps) {
  const isEmpty = summary.totalQuantity <= 0
  const deliveryProgressPct = isEmpty
    ? 0
    : Math.min(
        100,
        Math.round(
          (summary.sellingSubtotalPaise / FREE_DELIVERY_MIN_QUALIFYING_PAISE) *
            100,
        ),
      )

  return (
    <div className="space-y-5 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
      <h2 className="font-editorial text-xl font-normal tracking-tight text-[var(--color-ink)] sm:text-2xl">
        Order summary
      </h2>

      {!isEmpty ? (
        <div className="space-y-2 border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5">
          {summary.isFreeDeliveryUnlocked ? (
            <p className="flex items-center gap-2 text-xs font-medium text-[var(--color-ink)]">
              <Check
                className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
                aria-hidden="true"
              />
              <span>Complimentary delivery unlocked</span>
            </p>
          ) : (
            <p className="tabular-nums text-xs font-medium text-[var(--color-ink)]">
              Add {formatInrFromPaise(summary.freeDeliveryShortfallPaise)} more
              for free delivery
            </p>
          )}
          <div
            aria-hidden="true"
            className="h-1.5 w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]"
          >
            <div
              className="h-full bg-[var(--color-accent)] transition-all duration-300"
              style={{ width: `${deliveryProgressPct}%` }}
            />
          </div>
        </div>
      ) : null}

      {summary.appliedCoupon ? (
        <div className="flex min-h-11 items-center justify-between gap-2 border border-[var(--color-accent)] bg-[var(--color-canvas)] px-3.5 py-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink)]">
              <Tag
                className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]"
                aria-hidden="true"
              />
              <span className="truncate">{summary.appliedCoupon.code} applied</span>
            </p>
            <p className="tabular-nums text-[11px] text-[var(--color-muted)]">
              Saving {formatInrFromPaise(summary.couponDiscountPaise)} on this order
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Link
              to={APP_ROUTES.COUPONS}
              className="inline-flex min-h-11 items-center px-2.5 text-xs font-medium text-[var(--color-ink)] underline underline-offset-2 hover:text-[var(--color-accent)]"
            >
              Change
            </Link>
            {onRemoveCoupon ? (
              <button
                type="button"
                aria-label={`Remove coupon ${summary.appliedCoupon.code}`}
                onClick={onRemoveCoupon}
                className="inline-flex h-11 w-11 items-center justify-center text-[var(--color-muted)] transition-colors hover:text-[var(--color-accent)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <Link
          to={APP_ROUTES.COUPONS}
          className="flex min-h-11 items-center justify-between border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
        >
          <span className="inline-flex items-center gap-2">
            <Tag className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
            <span>Apply coupon</span>
          </span>
          <ChevronRight
            className="h-4 w-4 text-[var(--color-muted)]"
            aria-hidden="true"
          />
        </Link>
      )}

      <dl className="tabular-nums space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Total MRP</dt>
          <dd className="text-[var(--color-ink)]">
            {formatInrFromPaise(summary.totalMrpPaise)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Product discount</dt>
          <dd
            className={
              summary.productDiscountPaise > 0
                ? 'font-medium text-[var(--color-accent)]'
                : 'text-[var(--color-ink)]'
            }
          >
            {summary.productDiscountPaise > 0
              ? `−${formatInrFromPaise(summary.productDiscountPaise)}`
              : formatInrFromPaise(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Coupon discount</dt>
          <dd
            className={
              summary.couponDiscountPaise > 0
                ? 'font-medium text-[var(--color-accent)]'
                : 'text-[var(--color-ink)]'
            }
          >
            {summary.couponDiscountPaise > 0
              ? `−${formatInrFromPaise(summary.couponDiscountPaise)}`
              : formatInrFromPaise(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-[var(--color-muted)]">Delivery fee</dt>
          <dd className="text-[var(--color-ink)]">
            {summary.deliveryFeePaise === 0
              ? isEmpty
                ? formatInrFromPaise(0)
                : 'Free'
              : formatInrFromPaise(summary.deliveryFeePaise)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4 border-t border-[var(--color-border)] pt-3">
          <dt className="text-base font-medium text-[var(--color-ink)]">
            Final payable
          </dt>
          <dd className="text-lg font-semibold text-[var(--color-ink)]">
            {formatInrFromPaise(summary.finalPayablePaise)}
          </dd>
        </div>
      </dl>

      <div className="space-y-2.5 pt-1">
        {isEmpty ? (
          <button
            type="button"
            disabled
            className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 text-sm font-medium text-[var(--color-muted)]"
          >
            Proceed to checkout
          </button>
        ) : (
          <Link
            to={APP_ROUTES.CHECKOUT}
            className="inline-flex min-h-11 w-full items-center justify-center bg-[var(--color-ink)] px-4 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)]"
          >
            Proceed to checkout
          </Link>
        )}

        <Link
          to={APP_ROUTES.LISTING}
          className="inline-flex min-h-11 w-full items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  )
}

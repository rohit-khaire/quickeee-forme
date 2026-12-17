import { Loader2, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from '../../app/routes.ts'
import type {
  OrderSummary,
  ResolvedBagLine,
} from '../../services/pricingService.ts'
import { formatInrFromPaise } from '../../utils/currency.ts'

interface CheckoutSummaryPanelProps {
  lines: readonly ResolvedBagLine[]
  summary: OrderSummary
  isProcessing: boolean
  payDisabledReason?: string | null
  onSubmitPayment: () => void
}

export function CheckoutSummaryPanel({
  lines,
  summary,
  isProcessing,
  payDisabledReason = null,
  onSubmitPayment,
}: CheckoutSummaryPanelProps) {
  const payableLabel = formatInrFromPaise(summary.finalPayablePaise)
  const isPayDisabled = isProcessing || payDisabledReason !== null

  return (
    <div className="space-y-5 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <h2 className="font-editorial text-xl font-normal text-[var(--color-ink)] sm:text-2xl">
          Order summary
        </h2>
        <Link
          to={APP_ROUTES.BAG}
          className="text-xs font-medium text-[var(--color-ink)] underline underline-offset-4 hover:text-[var(--color-accent)]"
        >
          Edit bag ({summary.totalQuantity})
        </Link>
      </div>

      <ul className="divide-y divide-[var(--color-border)]">
        {lines.map((line) => (
          <li
            key={`${line.product.id}::${line.variant.id}`}
            className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="truncate text-sm font-medium text-[var(--color-ink)]">
                {line.product.name}
              </p>
              <p className="text-xs text-[var(--color-muted)]">
                {line.variant.shortLabel} · Qty {line.quantity}
              </p>
            </div>
            <span className="tabular-nums shrink-0 text-sm font-medium text-[var(--color-ink)]">
              {formatInrFromPaise(line.lineSellingPricePaise)}
            </span>
          </li>
        ))}
      </ul>

      <dl className="tabular-nums space-y-2 border-t border-[var(--color-border)] pt-4 text-sm">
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
          <dt className="text-[var(--color-muted)]">
            Coupon discount
            {summary.appliedCoupon ? ` (${summary.appliedCoupon.code})` : ''}
          </dt>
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
              ? 'Free'
              : formatInrFromPaise(summary.deliveryFeePaise)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4 border-t border-[var(--color-border)] pt-3">
          <dt className="text-base font-medium text-[var(--color-ink)]">
            Final payable
          </dt>
          <dd className="text-lg font-semibold text-[var(--color-ink)]">
            {payableLabel}
          </dd>
        </div>
      </dl>

      <div className="space-y-2 pt-1">
        <button
          type="button"
          disabled={isPayDisabled}
          onClick={onSubmitPayment}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)] disabled:cursor-not-allowed disabled:bg-[var(--color-muted)]"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Processing simulated payment...</span>
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">Pay {payableLabel}</span>
            </>
          )}
        </button>

        {payDisabledReason ? (
          <p className="text-xs text-[var(--color-accent)]">
            {payDisabledReason}
          </p>
        ) : (
          <p className="text-center text-[11px] text-[var(--color-muted)]">
            Simulated payment · No real charge occurs
          </p>
        )}
      </div>
    </div>
  )
}

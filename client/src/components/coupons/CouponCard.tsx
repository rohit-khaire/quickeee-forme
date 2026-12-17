import { Check, Clock, Lock } from 'lucide-react'
import {
  formatCouponBenefit,
  formatCouponExpiry,
} from '../../services/couponService.ts'
import type { CouponEvaluation } from '../../types/coupon.ts'
import { formatInrFromPaise } from '../../utils/currency.ts'

interface CouponCardProps {
  evaluation: CouponEvaluation
  isApplied: boolean
  onApply: (code: string) => void
  onRemove: () => void
}

export function CouponCard({
  evaluation,
  isApplied,
  onApply,
  onRemove,
}: CouponCardProps) {
  const { coupon, eligible, isExpired, potentialDiscountPaise, reason } =
    evaluation

  return (
    <article
      className={`flex flex-col justify-between gap-4 border p-4 sm:p-5 ${
        isApplied
          ? 'border-[var(--color-accent)] bg-[var(--color-surface)]'
          : eligible
            ? 'border-[var(--color-border)] bg-[var(--color-surface)]'
            : 'border-[var(--color-border)] bg-[var(--color-canvas)]'
      }`}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-[var(--color-ink)]">
            {coupon.code}
          </span>

          {isApplied ? (
            <span className="inline-flex items-center gap-1 bg-[var(--color-accent)] px-2.5 py-1 text-xs font-medium text-[var(--color-surface)]">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Applied</span>
            </span>
          ) : eligible ? (
            <span className="inline-flex items-center gap-1 border border-[var(--color-ink)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)]">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Eligible</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-muted)]">
              {isExpired ? (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isExpired ? 'Expired' : 'Unavailable'}</span>
            </span>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-medium text-[var(--color-ink)]">
              {coupon.title}
            </h3>
            <span className="tabular-nums text-xs font-semibold text-[var(--color-accent)]">
              {formatCouponBenefit(coupon)}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[var(--color-muted)]">
            {coupon.description}
          </p>
        </div>

        <dl className="tabular-nums flex flex-wrap gap-x-5 gap-y-1 text-xs text-[var(--color-muted)]">
          <div className="flex items-center gap-1">
            <dt>Min. order:</dt>
            <dd className="font-medium text-[var(--color-ink)]">
              {formatInrFromPaise(coupon.minOrderPaise)}
            </dd>
          </div>
          <div className="flex items-center gap-1">
            <dt>{isExpired ? 'Expired:' : 'Valid until:'}</dt>
            <dd className="font-medium text-[var(--color-ink)]">
              {formatCouponExpiry(coupon.expiresAt)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-3 border-t border-[var(--color-border)] pt-3 sm:flex-row sm:items-center sm:justify-between">
        {eligible ? (
          <p className="tabular-nums text-xs font-medium text-[var(--color-ink)]">
            Save {formatInrFromPaise(potentialDiscountPaise)} on your current bag
          </p>
        ) : (
          <p className="tabular-nums text-xs font-medium text-[var(--color-muted)]">
            {reason}
          </p>
        )}

        {isApplied ? (
          <button
            type="button"
            aria-label={`Remove coupon ${coupon.code}`}
            onClick={onRemove}
            className="inline-flex min-h-11 shrink-0 items-center justify-center border border-[var(--color-ink)] bg-[var(--color-surface)] px-4 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-[var(--color-canvas)]"
          >
            Remove
          </button>
        ) : (
          <button
            type="button"
            disabled={!eligible}
            aria-label={
              eligible
                ? `Apply coupon ${coupon.code}`
                : `Apply coupon ${coupon.code} (unavailable)`
            }
            onClick={() => onApply(coupon.code)}
            className={`inline-flex min-h-11 shrink-0 items-center justify-center px-4 text-xs font-medium transition-colors ${
              eligible
                ? 'bg-[var(--color-ink)] text-[var(--color-canvas)] hover:bg-[var(--color-accent)]'
                : 'cursor-not-allowed border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)]'
            }`}
          >
            Apply
          </button>
        )}
      </div>
    </article>
  )
}

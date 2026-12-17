import type {
  Coupon,
  CouponEvaluation,
  CouponValidationResult,
} from '../types/coupon.ts'
import { formatInrFromPaise } from '../utils/currency.ts'

export const DEFAULT_REFERENCE_DATE = new Date('2026-12-17T00:00:00Z')

const expiryFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatCouponExpiry(expiresAt: string): string {
  const parsed = new Date(`${expiresAt}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) {
    return expiresAt
  }
  return expiryFormatter.format(parsed)
}

export function formatCouponBenefit(coupon: Coupon): string {
  if (coupon.discountType === 'flat') {
    return `${formatInrFromPaise(coupon.discountValue)} off`
  }
  if (coupon.maxDiscountPaise !== undefined) {
    return `${coupon.discountValue}% off, up to ${formatInrFromPaise(coupon.maxDiscountPaise)}`
  }
  return `${coupon.discountValue}% off`
}

function toIsoDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function isCouponExpired(
  coupon: Coupon,
  referenceDate: Date = new Date(),
): boolean {
  return toIsoDateOnly(referenceDate) > coupon.expiresAt
}

/**
 * Computes integer-paise coupon discount against merchandise selling subtotal
 * before coupon discount (ADR-006).
 * - Flat coupons clamp to [0, sellingSubtotalPaise].
 * - Percentage coupons use half-up rounding to nearest integer paise, apply
 *   optional maxDiscountPaise cap, and clamp to [0, sellingSubtotalPaise].
 */
export function calculateCouponDiscountPaise(
  coupon: Coupon,
  sellingSubtotalPaise: number,
): number {
  if (sellingSubtotalPaise <= 0) {
    return 0
  }

  if (coupon.discountType === 'flat') {
    return Math.max(0, Math.min(coupon.discountValue, sellingSubtotalPaise))
  }

  const rawDiscountPaise = Math.round(
    (sellingSubtotalPaise * coupon.discountValue) / 100,
  )
  const cappedDiscountPaise =
    coupon.maxDiscountPaise !== undefined
      ? Math.min(rawDiscountPaise, coupon.maxDiscountPaise)
      : rawDiscountPaise

  return Math.max(0, Math.min(cappedDiscountPaise, sellingSubtotalPaise))
}

export function evaluateCoupon(
  coupon: Coupon,
  sellingSubtotalPaise: number,
  referenceDate: Date = new Date(),
): CouponEvaluation {
  const expired = isCouponExpired(coupon, referenceDate)

  if (expired) {
    return {
      coupon,
      eligible: false,
      isExpired: true,
      shortfallPaise: 0,
      potentialDiscountPaise: 0,
      reason: `Expired on ${formatCouponExpiry(coupon.expiresAt)}`,
    }
  }

  if (sellingSubtotalPaise <= 0) {
    return {
      coupon,
      eligible: false,
      isExpired: false,
      shortfallPaise: coupon.minOrderPaise,
      potentialDiscountPaise: 0,
      reason: 'Add items to your bag to apply this coupon',
    }
  }

  if (sellingSubtotalPaise < coupon.minOrderPaise) {
    const shortfallPaise = coupon.minOrderPaise - sellingSubtotalPaise
    return {
      coupon,
      eligible: false,
      isExpired: false,
      shortfallPaise,
      potentialDiscountPaise: 0,
      reason: `Add ${formatInrFromPaise(shortfallPaise)} more to unlock`,
    }
  }

  return {
    coupon,
    eligible: true,
    isExpired: false,
    shortfallPaise: 0,
    potentialDiscountPaise: calculateCouponDiscountPaise(
      coupon,
      sellingSubtotalPaise,
    ),
    reason: null,
  }
}

export function findCouponByCode(
  rawCode: string,
  coupons: readonly Coupon[],
): Coupon | null {
  const normalized = rawCode.trim().toUpperCase()
  if (normalized.length === 0) {
    return null
  }
  return coupons.find((coupon) => coupon.code === normalized) ?? null
}

export function validateCouponCode(
  rawCode: string,
  coupons: readonly Coupon[],
  sellingSubtotalPaise: number,
  referenceDate: Date = new Date(),
): CouponValidationResult {
  const trimmed = rawCode.trim()
  if (trimmed.length === 0) {
    return { ok: false, error: 'Enter a coupon code to apply.' }
  }

  const coupon = findCouponByCode(trimmed, coupons)
  if (!coupon) {
    return {
      ok: false,
      error: `Coupon code "${trimmed.toUpperCase()}" was not recognized.`,
    }
  }

  const evaluation = evaluateCoupon(coupon, sellingSubtotalPaise, referenceDate)
  if (!evaluation.eligible) {
    return {
      ok: false,
      error: evaluation.reason ?? 'This coupon cannot be applied to your bag.',
    }
  }

  return {
    ok: true,
    coupon,
    discountPaise: evaluation.potentialDiscountPaise,
  }
}

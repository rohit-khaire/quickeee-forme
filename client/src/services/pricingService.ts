import { COUPONS } from '../data/coupons.ts'
import type { BagItem } from '../types/bag.ts'
import type { Product, ProductVariant } from '../types/catalog.ts'
import type { Coupon } from '../types/coupon.ts'
import { evaluateCoupon, findCouponByCode } from './couponService.ts'

export const FREE_DELIVERY_THRESHOLD_PAISE = 99_900
export const FREE_DELIVERY_MIN_QUALIFYING_PAISE = 100_000
export const STANDARD_DELIVERY_FEE_PAISE = 4_900
export const COD_MAX_PAYABLE_EXCLUSIVE_PAISE = 500_000

export interface ResolvedBagLine {
  product: Product
  variant: ProductVariant
  quantity: number
  lineMrpPaise: number
  lineSellingPricePaise: number
  lineProductDiscountPaise: number
}

export interface OrderSummary {
  totalQuantity: number
  totalMrpPaise: number
  sellingSubtotalPaise: number
  productDiscountPaise: number
  appliedCoupon: Coupon | null
  couponDiscountPaise: number
  deliveryFeePaise: number
  freeDeliveryShortfallPaise: number
  isFreeDeliveryUnlocked: boolean
  finalPayablePaise: number
}

export interface CalculateOrderSummaryOptions {
  activeCouponCode?: string | null
  coupons?: readonly Coupon[]
  referenceDate?: Date
}

/**
 * Resolves persisted bag items against the product catalogue, ignoring stale
 * or invalid product/variant references safely.
 */
export function resolveBagLines(
  bagItems: readonly BagItem[],
  products: readonly Product[],
): ResolvedBagLine[] {
  const productMap = new Map(products.map((product) => [product.id, product]))
  const lines: ResolvedBagLine[] = []

  for (const item of bagItems) {
    const product = productMap.get(item.productId)
    if (!product) {
      continue
    }

    const variant = product.variants.find((v) => v.id === item.variantId)
    if (!variant) {
      continue
    }

    const safeQty = Math.max(1, Math.trunc(item.quantity))
    const lineMrpPaise = product.mrpPaise * safeQty
    const lineSellingPricePaise = product.sellingPricePaise * safeQty

    lines.push({
      product,
      variant,
      quantity: safeQty,
      lineMrpPaise,
      lineSellingPricePaise,
      lineProductDiscountPaise: lineMrpPaise - lineSellingPricePaise,
    })
  }

  return lines
}

/**
 * Returns delivery fee in integer paise.
 * Free delivery applies strictly above ₹999 (> 99900 paise); empty bags incur 0.
 */
export function computeDeliveryFeePaise(sellingSubtotalPaise: number): number {
  if (sellingSubtotalPaise <= 0) {
    return 0
  }
  return sellingSubtotalPaise > FREE_DELIVERY_THRESHOLD_PAISE
    ? 0
    : STANDARD_DELIVERY_FEE_PAISE
}

/**
 * Returns remaining integer paise needed to unlock free delivery (strictly > ₹999).
 * For example, at exactly ₹999 (99900 paise), returns 100 paise (₹1) so the UI
 * displays "Add ₹1 more for free delivery".
 */
export function computeFreeDeliveryShortfallPaise(
  sellingSubtotalPaise: number,
): number {
  if (sellingSubtotalPaise <= 0) {
    return FREE_DELIVERY_MIN_QUALIFYING_PAISE
  }
  if (sellingSubtotalPaise > FREE_DELIVERY_THRESHOLD_PAISE) {
    return 0
  }
  return Math.max(100, FREE_DELIVERY_MIN_QUALIFYING_PAISE - sellingSubtotalPaise)
}

/**
 * Centralized order summary calculation using integer paise.
 * Evaluates coupon eligibility and delivery threshold strictly on
 * sellingSubtotalPaise BEFORE coupon discount.
 */
export function calculateOrderSummary(
  bagItems: readonly BagItem[],
  products: readonly Product[],
  options?: CalculateOrderSummaryOptions,
): OrderSummary {
  const lines = resolveBagLines(bagItems, products)

  let totalQuantity = 0
  let totalMrpPaise = 0
  let sellingSubtotalPaise = 0

  for (const line of lines) {
    totalQuantity += line.quantity
    totalMrpPaise += line.lineMrpPaise
    sellingSubtotalPaise += line.lineSellingPricePaise
  }

  const productDiscountPaise = totalMrpPaise - sellingSubtotalPaise

  let appliedCoupon: Coupon | null = null
  let couponDiscountPaise = 0

  if (options?.activeCouponCode) {
    const coupons = options.coupons ?? COUPONS
    const candidate = findCouponByCode(options.activeCouponCode, coupons)
    if (candidate) {
      const evaluation = evaluateCoupon(
        candidate,
        sellingSubtotalPaise,
        options.referenceDate,
      )
      if (evaluation.eligible) {
        appliedCoupon = candidate
        couponDiscountPaise = evaluation.potentialDiscountPaise
      }
    }
  }

  const deliveryFeePaise = computeDeliveryFeePaise(sellingSubtotalPaise)
  const freeDeliveryShortfallPaise =
    computeFreeDeliveryShortfallPaise(sellingSubtotalPaise)
  const isFreeDeliveryUnlocked =
    sellingSubtotalPaise > FREE_DELIVERY_THRESHOLD_PAISE
  const finalPayablePaise =
    sellingSubtotalPaise - couponDiscountPaise + deliveryFeePaise

  return {
    totalQuantity,
    totalMrpPaise,
    sellingSubtotalPaise,
    productDiscountPaise,
    appliedCoupon,
    couponDiscountPaise,
    deliveryFeePaise,
    freeDeliveryShortfallPaise,
    isFreeDeliveryUnlocked,
    finalPayablePaise,
  }
}

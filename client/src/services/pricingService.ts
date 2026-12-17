export const FREE_DELIVERY_THRESHOLD_PAISE = 99_900
export const FREE_DELIVERY_MIN_QUALIFYING_PAISE = 100_000
export const STANDARD_DELIVERY_FEE_PAISE = 4_900
export const COD_MAX_PAYABLE_EXCLUSIVE_PAISE = 500_000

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

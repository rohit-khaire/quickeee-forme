const wholeRupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const paiseRupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formats integer paise into Indian Rupee notation (e.g. ₹1,299 or ₹12,499).
 * Whole rupee amounts omit `.00`; fractional paise display two decimal places.
 */
export function formatInrFromPaise(paise: number): string {
  const safePaise = Math.round(paise)
  const rupees = safePaise / 100
  if (safePaise % 100 === 0) {
    return wholeRupeeFormatter.format(rupees)
  }
  return paiseRupeeFormatter.format(rupees)
}

/**
 * Derives rounded integer discount percentage from integer paise MRP and selling price.
 */
export function computeDiscountPercent(
  mrpPaise: number,
  sellingPricePaise: number,
): number {
  if (mrpPaise <= 0 || sellingPricePaise >= mrpPaise) {
    return 0
  }
  return Math.round(((mrpPaise - sellingPricePaise) * 100) / mrpPaise)
}

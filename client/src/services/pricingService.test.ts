import { beforeEach, describe, expect, it } from 'vitest'
import { PRODUCTS } from '../data/products.ts'
import { useBagStore } from '../store/useBagStore.ts'
import { calculateOrderSummary, resolveBagLines } from './pricingService.ts'

describe('pricingService & bag store invariants', () => {
  beforeEach(() => {
    useBagStore.getState().clearBag()
    window.localStorage.clear()
  })

  it('calculates MRP, selling subtotal, product discount, ₹0 coupon discount, and delivery at ₹999 boundary', () => {
    // frm-edc-03: MRP ₹1,250 (125000), Selling ₹999 (99900) -> product discount ₹251 (25100)
    const summary = calculateOrderSummary(
      [{ productId: 'frm-edc-03', variantId: 'cognac', quantity: 1 }],
      PRODUCTS,
    )

    expect(summary.totalQuantity).toBe(1)
    expect(summary.totalMrpPaise).toBe(125_000)
    expect(summary.sellingSubtotalPaise).toBe(99_900)
    expect(summary.productDiscountPaise).toBe(25_100)
    expect(summary.couponDiscountPaise).toBe(0)
    expect(summary.deliveryFeePaise).toBe(4_900)
    expect(summary.freeDeliveryShortfallPaise).toBe(100)
    expect(summary.isFreeDeliveryUnlocked).toBe(false)
    expect(summary.finalPayablePaise).toBe(104_800)
  })

  it('unlocks free delivery when selling subtotal is strictly above ₹999', () => {
    // frm-dsk-04: MRP ₹1,600 (160000), Selling ₹1,299 (129900)
    const summary = calculateOrderSummary(
      [{ productId: 'frm-dsk-04', variantId: 'warm-ivory', quantity: 1 }],
      PRODUCTS,
    )

    expect(summary.deliveryFeePaise).toBe(0)
    expect(summary.freeDeliveryShortfallPaise).toBe(0)
    expect(summary.isFreeDeliveryUnlocked).toBe(true)
    expect(summary.couponDiscountPaise).toBe(0)
    expect(summary.finalPayablePaise).toBe(129_900)
  })

  it('handles multiple variants of the same product and ignores invalid items safely', () => {
    const lines = resolveBagLines(
      [
        { productId: 'frm-dsk-01', variantId: 'oat-m', quantity: 1 },
        { productId: 'frm-dsk-01', variantId: 'charcoal-l', quantity: 2 },
        { productId: 'nonexistent', variantId: 'none', quantity: 1 },
      ],
      PRODUCTS,
    )

    expect(lines).toHaveLength(2)
    expect(lines[0]?.variant.id).toBe('oat-m')
    expect(lines[1]?.variant.id).toBe('charcoal-l')

    const summary = calculateOrderSummary(
      [
        { productId: 'frm-dsk-01', variantId: 'oat-m', quantity: 1 },
        { productId: 'frm-dsk-01', variantId: 'charcoal-l', quantity: 2 },
      ],
      PRODUCTS,
    )
    expect(summary.totalQuantity).toBe(3)
    expect(summary.totalMrpPaise).toBe(720_000)
    expect(summary.sellingSubtotalPaise).toBe(539_700)
    expect(summary.productDiscountPaise).toBe(180_300)
    expect(summary.deliveryFeePaise).toBe(0)
    expect(summary.finalPayablePaise).toBe(539_700)
  })

  it('enforces quantity >= 1, merges duplicate variant changes, and persists to localStorage', () => {
    const store = useBagStore.getState()
    store.addItem('frm-dsk-01', 'oat-m', 1)
    store.updateQuantity('frm-dsk-01', 'oat-m', 0)
    expect(useBagStore.getState().items[0]?.quantity).toBe(1)

    store.addItem('frm-dsk-01', 'charcoal-l', 2)
    expect(useBagStore.getState().items).toHaveLength(2)

    // Changing oat-m (qty 1) to charcoal-l (qty 2) merges without creating duplicate line
    store.changeVariant('frm-dsk-01', 'oat-m', 'charcoal-l')
    expect(useBagStore.getState().items).toEqual([
      { productId: 'frm-dsk-01', variantId: 'charcoal-l', quantity: 3 },
    ])

    const persistedRaw = window.localStorage.getItem('forme-bag:v1')
    expect(persistedRaw).not.toBeNull()
    expect(persistedRaw).toContain('charcoal-l')
  })
})

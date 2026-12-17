import { beforeEach, describe, expect, it } from 'vitest'
import { COUPONS } from '../data/coupons.ts'
import { PRODUCTS } from '../data/products.ts'
import { useBagStore } from '../store/useBagStore.ts'
import { CouponSchema, type Coupon } from '../types/coupon.ts'
import {
  calculateCouponDiscountPaise,
  DEFAULT_REFERENCE_DATE,
  evaluateCoupon,
  validateCouponCode,
} from './couponService.ts'
import { calculateOrderSummary } from './pricingService.ts'

describe('COUPONS catalogue & couponService', () => {
  beforeEach(() => {
    useBagStore.getState().clearBag()
    window.localStorage.clear()
  })

  it('validates coupon catalogue schema and contains at least 6 coupons', () => {
    expect(COUPONS.length).toBeGreaterThanOrEqual(6)

    const ids = new Set<string>()
    const codes = new Set<string>()
    let flatCount = 0
    let pctCount = 0

    for (const coupon of COUPONS) {
      expect(() => CouponSchema.parse(coupon)).not.toThrow()
      expect(ids.has(coupon.id)).toBe(false)
      expect(codes.has(coupon.code)).toBe(false)
      ids.add(coupon.id)
      codes.add(coupon.code)
      if (coupon.discountType === 'flat') flatCount += 1
      if (coupon.discountType === 'percentage') pctCount += 1
    }

    expect(flatCount).toBeGreaterThanOrEqual(2)
    expect(pctCount).toBeGreaterThanOrEqual(2)
  })

  it('calculates flat, percentage, capped percentage, and clamped discounts in integer paise', () => {
    const flat200 = COUPONS.find((c) => c.code === 'DESK200')!
    const pct15Cap300 = COUPONS.find((c) => c.code === 'CRAFT15')!
    const pct10Uncapped = COUPONS.find((c) => c.code === 'FIRST10')!

    // Flat coupon
    expect(calculateCouponDiscountPaise(flat200, 179_900)).toBe(20_000)

    // Percentage coupon with half-up integer paise rounding: 15% of ₹1,299 (129900) = 19485 paise
    expect(calculateCouponDiscountPaise(pct15Cap300, 129_900)).toBe(19_485)

    // Percentage coupon capped at ₹300 (30000 paise): 15% of ₹2,699 (269900) = 40485 -> capped at 30000
    expect(calculateCouponDiscountPaise(pct15Cap300, 269_900)).toBe(30_000)

    // Uncapped percentage coupon: 10% of ₹999 (99900) = 9990 paise
    expect(calculateCouponDiscountPaise(pct10Uncapped, 99_900)).toBe(9_990)

    // Discount never exceeds selling subtotal
    const largeFlat: Coupon = {
      id: 'test-large',
      code: 'LARGE500',
      title: 'Test large flat',
      description: 'Test',
      discountType: 'flat',
      discountValue: 50_000,
      minOrderPaise: 0,
      expiresAt: '2027-01-01',
    }
    expect(calculateCouponDiscountPaise(largeFlat, 30_000)).toBe(30_000)
  })

  it('evaluates exact minimum order boundary and expired dates deterministically', () => {
    const desk200 = COUPONS.find((c) => c.code === 'DESK200')! // min ₹1,499 (149900)
    const expiredCoupon = COUPONS.find((c) => c.code === 'AUTUMN250')! // expires 2026-10-31

    // 1 rupee short of minimum order
    const justBelow = evaluateCoupon(desk200, 149_800, DEFAULT_REFERENCE_DATE)
    expect(justBelow.eligible).toBe(false)
    expect(justBelow.reason).toBe('Add ₹1 more to unlock')

    // Exact minimum order boundary
    const exactBoundary = evaluateCoupon(desk200, 149_900, DEFAULT_REFERENCE_DATE)
    expect(exactBoundary.eligible).toBe(true)
    expect(exactBoundary.potentialDiscountPaise).toBe(20_000)

    // Expiry boundary: valid on expiry date, expired the day after
    expect(
      evaluateCoupon(
        expiredCoupon,
        200_000,
        new Date('2026-10-31T00:00:00Z'),
      ).eligible,
    ).toBe(true)

    const afterExpiry = evaluateCoupon(
      expiredCoupon,
      200_000,
      new Date('2026-11-01T00:00:00Z'),
    )
    expect(afterExpiry.eligible).toBe(false)
    expect(afterExpiry.isExpired).toBe(true)
    expect(afterExpiry.reason).toContain('Expired')
  })

  it('validates manual coupon codes case-insensitively, trims whitespace, and rejects unknown/expired codes', () => {
    const valid = validateCouponCode(
      '  desk200  ',
      COUPONS,
      179_900,
      DEFAULT_REFERENCE_DATE,
    )
    expect(valid.ok).toBe(true)
    if (valid.ok) {
      expect(valid.coupon.code).toBe('DESK200')
      expect(valid.discountPaise).toBe(20_000)
    }

    const unknown = validateCouponCode(
      'NOTACOUPON',
      COUPONS,
      179_900,
      DEFAULT_REFERENCE_DATE,
    )
    expect(unknown.ok).toBe(false)
    if (!unknown.ok) {
      expect(unknown.error).toContain('NOTACOUPON')
    }

    const expired = validateCouponCode(
      'autumn250',
      COUPONS,
      179_900,
      DEFAULT_REFERENCE_DATE,
    )
    expect(expired.ok).toBe(false)
    if (!expired.ok) {
      expect(expired.error).toContain('Expired')
    }
  })

  it('preserves delivery fee rule (based on subtotal before coupon) and prevents negative payable', () => {
    // At ₹999 (99900 paise) + FORME100 (₹100 off): subtotal is ₹999 <= ₹999 so delivery remains ₹49!
    const summaryAt999 = calculateOrderSummary(
      [{ productId: 'frm-edc-03', variantId: 'cognac', quantity: 1 }],
      PRODUCTS,
      {
        activeCouponCode: 'FORME100',
        referenceDate: DEFAULT_REFERENCE_DATE,
      },
    )
    expect(summaryAt999.sellingSubtotalPaise).toBe(99_900)
    expect(summaryAt999.couponDiscountPaise).toBe(10_000)
    expect(summaryAt999.deliveryFeePaise).toBe(4_900)
    expect(summaryAt999.finalPayablePaise).toBe(94_800)

    // Above ₹999 (₹1,299) + CRAFT15 (₹194.85 off -> ₹1,104.15, or ₹1,499 + DESK200 -> ₹1,299):
    // Even if discounted subtotal drops below ₹999, delivery stays Free because original subtotal > ₹999!
    // e.g. ₹1,098 -> let's test ₹599 + ₹499 = ₹1,098 (> ₹999) with FORME100 (₹100 off -> ₹998)
    const summaryPostCouponDropsBelow999 = calculateOrderSummary(
      [
        { productId: 'frm-stn-01', variantId: 'dot-ecru', quantity: 1 }, // ₹599
        { productId: 'frm-stn-03', variantId: 'a4-landscape', quantity: 1 }, // ₹499
      ],
      PRODUCTS,
      {
        activeCouponCode: 'FORME100',
        referenceDate: DEFAULT_REFERENCE_DATE,
      },
    )
    expect(summaryPostCouponDropsBelow999.sellingSubtotalPaise).toBe(109_800)
    expect(summaryPostCouponDropsBelow999.couponDiscountPaise).toBe(10_000)
    expect(summaryPostCouponDropsBelow999.deliveryFeePaise).toBe(0)
    expect(summaryPostCouponDropsBelow999.finalPayablePaise).toBe(99_800)
  })

  it('invalidates active coupon when bag quantity decreases below minimum order and persists across rehydration', async () => {
    const store = useBagStore.getState()
    // frm-dsk-03 = ₹749; qty 2 = ₹1,498 (< ₹1,499); qty 3 = ₹2,247 (>= ₹1,499)
    store.addItem('frm-dsk-03', 'raw-brass', 3)
    store.applyCoupon('DESK200', DEFAULT_REFERENCE_DATE)
    expect(useBagStore.getState().activeCouponCode).toBe('DESK200')

    // Reduce qty to 2 -> subtotal ₹1,498 < ₹1,499 -> DESK200 invalidated with notice
    store.updateQuantity('frm-dsk-03', 'raw-brass', 2)
    expect(useBagStore.getState().activeCouponCode).toBeNull()
    expect(useBagStore.getState().couponNotice).toContain('DESK200')
    expect(useBagStore.getState().couponNotice).toContain('Add ₹1 more to unlock')

    // Apply FORME100 (min ₹699), verify localStorage persistence & rehydration
    store.applyCoupon('FORME100', DEFAULT_REFERENCE_DATE)
    const raw = window.localStorage.getItem('forme-bag:v1')
    expect(raw).not.toBeNull()
    expect(raw).toContain('FORME100')

    // Simulate page refresh: wipe in-memory store, restore persisted payload, then rehydrate
    useBagStore.getState().clearBag()
    window.localStorage.setItem('forme-bag:v1', raw!)
    await useBagStore.persist.rehydrate()
    expect(useBagStore.getState().activeCouponCode).toBe('FORME100')
    expect(useBagStore.getState().items).toHaveLength(1)

    // Verify stale/expired persisted coupon is safely dropped without corrupting bag items
    window.localStorage.setItem(
      'forme-bag:v1',
      JSON.stringify({
        state: {
          items: [{ productId: 'frm-dsk-03', variantId: 'raw-brass', quantity: 2 }],
          activeCouponCode: 'AUTUMN250',
        },
        version: 0,
      }),
    )
    await useBagStore.persist.rehydrate()
    expect(useBagStore.getState().items).toHaveLength(1)
    expect(useBagStore.getState().activeCouponCode).toBeNull()
  })
})

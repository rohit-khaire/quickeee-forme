import { z } from 'zod'
import { CouponSchema, type Coupon } from '../types/coupon.ts'

const rawCoupons: Coupon[] = [
  {
    id: 'cpn-forme-100',
    code: 'FORME100',
    title: '₹100 off desk essentials',
    description:
      'Instant ₹100 savings on curated stationery, desk tools, and everyday carry orders of ₹699 or more.',
    discountType: 'flat',
    discountValue: 10_000,
    minOrderPaise: 69_900,
    expiresAt: '2027-03-31',
  },
  {
    id: 'cpn-welcome-10',
    code: 'FIRST10',
    title: '10% off entire order',
    description:
      '10% off your merchandise subtotal with no upper cap on orders of ₹999 or more.',
    discountType: 'percentage',
    discountValue: 10,
    minOrderPaise: 99_900,
    expiresAt: '2027-08-31',
  },
  {
    id: 'cpn-craft-15',
    code: 'CRAFT15',
    title: '15% off up to ₹300',
    description:
      'Enjoy 15% off your merchandise subtotal (capped at ₹300) on orders of ₹1,299 or more.',
    discountType: 'percentage',
    discountValue: 15,
    maxDiscountPaise: 30_000,
    minOrderPaise: 129_900,
    expiresAt: '2027-05-31',
  },
  {
    id: 'cpn-desk-200',
    code: 'DESK200',
    title: 'Flat ₹200 off',
    description:
      'Save a flat ₹200 on workspace upgrades and stationery sets of ₹1,499 or more.',
    discountType: 'flat',
    discountValue: 20_000,
    minOrderPaise: 149_900,
    expiresAt: '2027-04-30',
  },
  {
    id: 'cpn-atelier-20',
    code: 'ATELIER20',
    title: '20% off up to ₹600',
    description:
      '20% studio savings (up to ₹600) on larger workspace arrangements of ₹2,999 or more.',
    discountType: 'percentage',
    discountValue: 20,
    maxDiscountPaise: 60_000,
    minOrderPaise: 299_900,
    expiresAt: '2027-06-30',
  },
  {
    id: 'cpn-carry-450',
    code: 'CARRY450',
    title: 'Flat ₹450 off studio bundles',
    description:
      'Save ₹450 when assembling a complete desk and carry setup of ₹3,999 or more.',
    discountType: 'flat',
    discountValue: 45_000,
    minOrderPaise: 399_900,
    expiresAt: '2027-07-31',
  },
  {
    id: 'cpn-autumn-expired',
    code: 'AUTUMN250',
    title: 'Autumn Archive ₹250 off',
    description:
      'Seasonal archive offer valid through October 2026 on orders of ₹1,000 or more.',
    discountType: 'flat',
    discountValue: 25_000,
    minOrderPaise: 100_000,
    expiresAt: '2026-10-31',
  },
]

export const COUPONS: readonly Coupon[] = z.array(CouponSchema).parse(rawCoupons)

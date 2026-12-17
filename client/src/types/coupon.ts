import { z } from 'zod'

export const CouponDiscountTypeSchema = z.enum(['flat', 'percentage'])
export type CouponDiscountType = z.infer<typeof CouponDiscountTypeSchema>

export const CouponSchema = z
  .object({
    id: z.string().min(1),
    code: z
      .string()
      .min(3)
      .max(24)
      .regex(/^[A-Z0-9]+$/, 'Coupon code must be uppercase alphanumeric'),
    title: z.string().min(1),
    description: z.string().min(1),
    discountType: CouponDiscountTypeSchema,
    discountValue: z.number().int().positive(),
    maxDiscountPaise: z.number().int().positive().optional(),
    minOrderPaise: z.number().int().nonnegative(),
    expiresAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'expiresAt must be YYYY-MM-DD'),
  })
  .refine(
    (coupon) =>
      coupon.discountType !== 'percentage' ||
      (coupon.discountValue >= 1 && coupon.discountValue <= 100),
    {
      message: 'Percentage coupon discountValue must be between 1 and 100',
      path: ['discountValue'],
    },
  )
  .refine(
    (coupon) =>
      coupon.discountType !== 'flat' || coupon.maxDiscountPaise === undefined,
    {
      message: 'Flat coupons must not define maxDiscountPaise',
      path: ['maxDiscountPaise'],
    },
  )

export type Coupon = z.infer<typeof CouponSchema>

export interface CouponEvaluation {
  coupon: Coupon
  eligible: boolean
  isExpired: boolean
  shortfallPaise: number
  potentialDiscountPaise: number
  reason: string | null
}

export type CouponValidationResult =
  | {
      ok: true
      coupon: Coupon
      discountPaise: number
    }
  | {
      ok: false
      error: string
    }

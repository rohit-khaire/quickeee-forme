import { z } from 'zod'

export const DeliveryAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name (at least 2 characters).')
    .max(80, 'Full name must be 80 characters or fewer.'),
  mobile: z
    .string()
    .trim()
    .transform((val) => val.replace(/[\s-]/g, ''))
    .refine(
      (val) => /^[6-9]\d{9}$/.test(val),
      'Enter a valid 10-digit Indian mobile number starting with 6–9.',
    ),
  house: z
    .string()
    .trim()
    .min(2, 'Enter your house, flat, or building details.'),
  street: z.string().trim().min(3, 'Enter your street, road, or locality.'),
  landmark: z.string().trim().max(100).optional().default(''),
  city: z.string().trim().min(2, 'Enter your city.'),
  state: z.string().trim().min(2, 'Enter your state.'),
  pinCode: z
    .string()
    .trim()
    .refine(
      (val) => /^[1-9]\d{5}$/.test(val),
      'Enter a valid 6-digit Indian PIN code.',
    ),
})

export type DeliveryAddress = z.infer<typeof DeliveryAddressSchema>

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'
export type UpiApp = 'gpay' | 'phonepe' | 'paytm' | 'manual'
export type CardNetwork = 'Visa' | 'Mastercard' | 'RuPay'

export interface UpiPaymentInput {
  app: UpiApp
  upiId: string
}

export interface CardPaymentInput {
  cardholderName: string
  cardNumber: string
  expiry: string
  cvv: string
}

export interface NetbankingPaymentInput {
  bankCode: string
}

export interface CheckoutPaymentFormState {
  method: PaymentMethod
  upi: UpiPaymentInput
  card: CardPaymentInput
  netbanking: NetbankingPaymentInput
}

export const OrderSnapshotItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  brand: z.string().min(1),
  productName: z.string().min(1),
  variantLabel: z.string().min(1),
  imageSrc: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
  unitMrpPaise: z.number().int().positive(),
  unitSellingPricePaise: z.number().int().positive(),
  lineSellingPricePaise: z.number().int().positive(),
})

export type OrderSnapshotItem = z.infer<typeof OrderSnapshotItemSchema>

export const OrderSnapshotSchema = z.object({
  orderId: z.string().min(1),
  createdAtIso: z.string().min(1),
  estimatedDeliveryLabel: z.string().min(1),
  address: DeliveryAddressSchema,
  items: z.array(OrderSnapshotItemSchema).min(1),
  pricing: z.object({
    totalMrpPaise: z.number().int().nonnegative(),
    sellingSubtotalPaise: z.number().int().nonnegative(),
    productDiscountPaise: z.number().int().nonnegative(),
    appliedCouponCode: z.string().min(1).nullable(),
    appliedCouponTitle: z.string().min(1).nullable(),
    couponDiscountPaise: z.number().int().nonnegative(),
    deliveryFeePaise: z.number().int().nonnegative(),
    finalPayablePaise: z.number().int().nonnegative(),
  }),
  payment: z.object({
    method: z.enum(['upi', 'card', 'netbanking', 'cod']),
    displayLabel: z.string().min(1),
    simulated: z.literal(true),
    status: z.literal('succeeded'),
  }),
})

export type OrderSnapshot = z.infer<typeof OrderSnapshotSchema>

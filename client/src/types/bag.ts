import { z } from 'zod'

export const BagItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
})

export type BagItem = z.infer<typeof BagItemSchema>

export const PersistedBagStateSchema = z.object({
  items: z.array(BagItemSchema),
  activeCouponCode: z.string().min(1).nullable(),
})

export type PersistedBagState = z.infer<typeof PersistedBagStateSchema>

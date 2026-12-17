import { z } from 'zod'
import { computeDiscountPercent } from '../utils/currency.ts'

export const CategoryIdSchema = z.enum([
  'desk-essentials',
  'stationery',
  'workspace-organization',
  'everyday-carry',
])

export type CategoryId = z.infer<typeof CategoryIdSchema>

export const CategoryMetaSchema = z.object({
  id: CategoryIdSchema,
  name: z.string().min(1),
  tagline: z.string().min(1),
  imageSrc: z.string().min(1),
  imageAlt: z.string().min(1),
})

export type CategoryMeta = z.infer<typeof CategoryMetaSchema>

export const ProductVariantSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  shortLabel: z.string().min(1),
  swatchHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
})

export type ProductVariant = z.infer<typeof ProductVariantSchema>

export const ProductSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().min(1),
    category: CategoryIdSchema,
    brand: z.string().min(1),
    name: z.string().min(1),
    description: z.string().min(1),
    mrpPaise: z.number().int().positive(),
    sellingPricePaise: z.number().int().positive(),
    discountPercent: z.number().int().min(0).max(99),
    imageSrc: z.string().min(1),
    imageAlt: z.string().min(1),
    variants: z.array(ProductVariantSchema).min(1),
    featuredRank: z.number().int().positive(),
  })
  .refine((product) => product.sellingPricePaise <= product.mrpPaise, {
    message: 'sellingPricePaise must not exceed mrpPaise',
    path: ['sellingPricePaise'],
  })
  .refine(
    (product) =>
      product.discountPercent ===
      computeDiscountPercent(product.mrpPaise, product.sellingPricePaise),
    {
      message: 'discountPercent must match derived MRP/selling price percentage',
      path: ['discountPercent'],
    },
  )

export type Product = z.infer<typeof ProductSchema>

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'discount-desc'

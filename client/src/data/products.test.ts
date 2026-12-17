import { describe, expect, it } from 'vitest'
import { CATEGORIES } from './categories.ts'
import { PRODUCTS } from './products.ts'
import { CategoryMetaSchema, ProductSchema } from '../types/catalog.ts'

const publicImageModules = import.meta.glob('/public/images/**/*.jpg')

describe('FORME. catalogue data', () => {
  it('contains 16 valid products and 4 valid categories matching schemas', () => {
    expect(CATEGORIES).toHaveLength(4)
    expect(PRODUCTS).toHaveLength(16)

    for (const category of CATEGORIES) {
      expect(() => CategoryMetaSchema.parse(category)).not.toThrow()
    }

    const ids = new Set<string>()
    const slugs = new Set<string>()
    const countsByCategory: Record<string, number> = {}

    for (const product of PRODUCTS) {
      expect(() => ProductSchema.parse(product)).not.toThrow()
      expect(ids.has(product.id)).toBe(false)
      expect(slugs.has(product.slug)).toBe(false)
      ids.add(product.id)
      slugs.add(product.slug)
      countsByCategory[product.category] =
        (countsByCategory[product.category] ?? 0) + 1
    }

    expect(countsByCategory).toEqual({
      'desk-essentials': 4,
      stationery: 4,
      'workspace-organization': 4,
      'everyday-carry': 4,
    })
  })

  it('references existing local image assets under client/public', () => {
    expect(publicImageModules['/public/images/hero/hero-workspace.jpg']).toBeDefined()

    for (const category of CATEGORIES) {
      expect(publicImageModules[`/public${category.imageSrc}`]).toBeDefined()
    }

    for (const product of PRODUCTS) {
      expect(publicImageModules[`/public${product.imageSrc}`]).toBeDefined()
    }
  })
})

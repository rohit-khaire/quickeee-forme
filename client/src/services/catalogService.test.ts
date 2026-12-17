import { describe, expect, it } from 'vitest'
import { CATEGORIES } from '../data/categories.ts'
import { PRODUCTS } from '../data/products.ts'
import { computeDiscountPercent, formatInrFromPaise } from '../utils/currency.ts'
import { filterAndSortProducts } from './catalogService.ts'
import {
  computeDeliveryFeePaise,
  computeFreeDeliveryShortfallPaise,
} from './pricingService.ts'

describe('currency & pricing rules', () => {
  it('formats integer paise in Indian rupee format', () => {
    expect(formatInrFromPaise(129_900)).toBe('₹1,299')
    expect(formatInrFromPaise(1_249_900)).toBe('₹12,499')
    expect(formatInrFromPaise(19_485)).toBe('₹194.85')
  })

  it('computes rounded discount percentage from paise', () => {
    expect(computeDiscountPercent(240_000, 179_900)).toBe(25)
    expect(computeDiscountPercent(220_000, 154_000)).toBe(30)
    expect(computeDiscountPercent(100_000, 100_000)).toBe(0)
  })

  it('enforces strictly > ₹999 free delivery threshold and ₹1 shortfall at ₹999', () => {
    expect(computeDeliveryFeePaise(0)).toBe(0)
    expect(computeDeliveryFeePaise(74_900)).toBe(4_900)
    expect(computeFreeDeliveryShortfallPaise(74_900)).toBe(25_100)

    expect(computeDeliveryFeePaise(99_900)).toBe(4_900)
    expect(computeFreeDeliveryShortfallPaise(99_900)).toBe(100)

    expect(computeDeliveryFeePaise(100_000)).toBe(0)
    expect(computeFreeDeliveryShortfallPaise(100_000)).toBe(0)
  })
})

describe('catalogService filtering and sorting', () => {
  it('filters by category and search query together', () => {
    const results = filterAndSortProducts(PRODUCTS, CATEGORIES, {
      category: 'desk-essentials',
      searchQuery: 'brass',
      sort: 'featured',
    })

    expect(results.map((p) => p.id)).toEqual(['frm-dsk-03'])
  })

  it('sorts by price ascending, price descending, and discount descending', () => {
    const asc = filterAndSortProducts(PRODUCTS, CATEGORIES, {
      category: null,
      searchQuery: '',
      sort: 'price-asc',
    })
    expect(asc[0]?.id).toBe('frm-stn-03')
    expect(asc[asc.length - 1]?.id).toBe('frm-edc-04')

    const desc = filterAndSortProducts(PRODUCTS, CATEGORIES, {
      category: null,
      searchQuery: '',
      sort: 'price-desc',
    })
    expect(desc[0]?.id).toBe('frm-edc-04')
    expect(desc[desc.length - 1]?.id).toBe('frm-stn-03')

    const byDiscount = filterAndSortProducts(PRODUCTS, CATEGORIES, {
      category: null,
      searchQuery: '',
      sort: 'discount-desc',
    })
    expect(byDiscount[0]?.discountPercent).toBe(30)
    expect(byDiscount[byDiscount.length - 1]?.discountPercent).toBe(18)
  })
})

import type { CategoryId, CategoryMeta, Product, SortOption } from '../types/catalog.ts'

export interface CatalogFilterOptions {
  category: CategoryId | null
  searchQuery: string
  sort: SortOption
}

export function filterAndSortProducts(
  products: readonly Product[],
  categories: readonly CategoryMeta[],
  options: CatalogFilterOptions,
): Product[] {
  const normalizedQuery = options.searchQuery.trim().toLowerCase()
  const categoryNameMap = new Map<CategoryId, string>(
    categories.map((cat) => [cat.id, cat.name.toLowerCase()]),
  )

  const filtered = products.filter((product) => {
    if (options.category !== null && product.category !== options.category) {
      return false
    }

    if (normalizedQuery.length === 0) {
      return true
    }

    const categoryLabel = categoryNameMap.get(product.category) ?? ''
    const haystack = [
      product.name,
      product.brand,
      product.description,
      categoryLabel,
    ]
      .join(' ')
      .toLowerCase()

    return haystack.includes(normalizedQuery)
  })

  return filtered.toSorted((a, b) => {
    switch (options.sort) {
      case 'price-asc': {
        const diff = a.sellingPricePaise - b.sellingPricePaise
        return diff !== 0 ? diff : a.featuredRank - b.featuredRank
      }
      case 'price-desc': {
        const diff = b.sellingPricePaise - a.sellingPricePaise
        return diff !== 0 ? diff : a.featuredRank - b.featuredRank
      }
      case 'discount-desc': {
        const pctDiff = b.discountPercent - a.discountPercent
        if (pctDiff !== 0) {
          return pctDiff
        }
        const savingsA = a.mrpPaise - a.sellingPricePaise
        const savingsB = b.mrpPaise - b.sellingPricePaise
        const savingsDiff = savingsB - savingsA
        return savingsDiff !== 0 ? savingsDiff : a.featuredRank - b.featuredRank
      }
      case 'featured':
      default:
        return a.featuredRank - b.featuredRank
    }
  })
}

import { useState } from 'react'
import { StoreLayout } from '../components/layout/StoreLayout.tsx'
import { CatalogToolbar } from '../components/listing/CatalogToolbar.tsx'
import { CategoryStrip } from '../components/listing/CategoryStrip.tsx'
import { EditorialHero } from '../components/listing/EditorialHero.tsx'
import { ProductGrid } from '../components/listing/ProductGrid.tsx'
import { CATEGORIES } from '../data/categories.ts'
import { PRODUCTS } from '../data/products.ts'
import { filterAndSortProducts } from '../services/catalogService.ts'
import { selectTotalBagQuantity, useBagStore } from '../store/useBagStore.ts'
import type { CategoryId, SortOption } from '../types/catalog.ts'

interface ProductListingPageProps {
  isLoading?: boolean
}

const productPriceMap = new Map(
  PRODUCTS.map((product) => [product.id, product.sellingPricePaise]),
)

const categoryCounts = PRODUCTS.reduce<Record<CategoryId, number>>(
  (acc, product) => {
    acc[product.category] += 1
    return acc
  },
  {
    'desk-essentials': 0,
    stationery: 0,
    'workspace-organization': 0,
    'everyday-carry': 0,
  },
)

export function ProductListingPage({
  isLoading = false,
}: ProductListingPageProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sort, setSort] = useState<SortOption>('featured')

  const bagItems = useBagStore((state) => state.items)
  const addItem = useBagStore((state) => state.addItem)
  const totalBagQuantity = useBagStore(selectTotalBagQuantity)

  const bagSubtotalPaise = bagItems.reduce((sum, item) => {
    const price = productPriceMap.get(item.productId) ?? 0
    return sum + price * item.quantity
  }, 0)

  const filteredProducts = filterAndSortProducts(PRODUCTS, CATEGORIES, {
    category: activeCategory,
    searchQuery,
    sort,
  })

  const hasActiveFilters =
    activeCategory !== null || searchQuery.trim().length > 0

  const handleResetFilters = () => {
    setActiveCategory(null)
    setSearchQuery('')
  }

  const handleBrowseClick = () => {
    const catalogEl = document.getElementById('catalog')
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <StoreLayout
      bagSubtotalPaise={bagSubtotalPaise}
      totalBagQuantity={totalBagQuantity}
      categories={CATEGORIES}
      activeCategory={activeCategory}
      onSelectCategory={setActiveCategory}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      showListingControls
    >
      <EditorialHero
        onBrowseClick={handleBrowseClick}
        productCount={PRODUCTS.length}
      />

      <CategoryStrip
        categories={CATEGORIES}
        activeCategory={activeCategory}
        productCounts={categoryCounts}
        onSelectCategory={setActiveCategory}
      />

      <section
        aria-label="Product catalogue"
        className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-10"
      >
        <CatalogToolbar
          categories={CATEGORIES}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          sort={sort}
          onSortChange={setSort}
          visibleCount={filteredProducts.length}
          totalCount={PRODUCTS.length}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />

        <ProductGrid
          products={filteredProducts}
          bagItems={bagItems}
          isLoading={isLoading}
          onAddToBag={(productId, variantId) => addItem(productId, variantId, 1)}
          onResetFilters={handleResetFilters}
        />
      </section>
    </StoreLayout>
  )
}

import type { BagItem } from '../../types/bag.ts'
import type { Product } from '../../types/catalog.ts'
import { ProductCard } from './ProductCard.tsx'
import { ProductCardSkeleton } from './ProductCardSkeleton.tsx'

interface ProductGridProps {
  products: readonly Product[]
  bagItems: readonly BagItem[]
  isLoading?: boolean
  onAddToBag: (productId: string, variantId: string) => void
  onResetFilters: () => void
}

const SKELETON_COUNT = 8

export function ProductGrid({
  products,
  bagItems,
  isLoading = false,
  onAddToBag,
  onResetFilters,
}: ProductGridProps) {
  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading products"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6"
      >
        {Array.from({ length: SKELETON_COUNT }, (_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-16 text-center">
        <div className="mx-auto max-w-md space-y-3">
          <h3 className="font-editorial text-2xl font-normal text-[var(--color-ink)]">
            No objects match your search
          </h3>
          <p className="text-sm text-[var(--color-muted)]">
            Try clearing your search term or switching back to all categories.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-11 items-center justify-center bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)]"
            >
              Reset filters
            </button>
          </div>
        </div>
      </div>
    )
  }

  const quantityMap = new Map<string, Record<string, number>>()
  for (const item of bagItems) {
    const byVariant = quantityMap.get(item.productId) ?? {}
    byVariant[item.variantId] = item.quantity
    quantityMap.set(item.productId, byVariant)
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          bagQuantityByVariant={quantityMap.get(product.id) ?? {}}
          onAddToBag={onAddToBag}
        />
      ))}
    </div>
  )
}

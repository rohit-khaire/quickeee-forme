import type { CategoryId, CategoryMeta, SortOption } from '../../types/catalog.ts'

interface CatalogToolbarProps {
  categories: readonly CategoryMeta[]
  activeCategory: CategoryId | null
  onSelectCategory: (category: CategoryId | null) => void
  sort: SortOption
  onSortChange: (sort: SortOption) => void
  visibleCount: number
  totalCount: number
  hasActiveFilters: boolean
  onResetFilters: () => void
}

export function CatalogToolbar({
  categories,
  activeCategory,
  onSelectCategory,
  sort,
  onSortChange,
  visibleCount,
  totalCount,
  hasActiveFilters,
  onResetFilters,
}: CatalogToolbarProps) {
  const activeCategoryName =
    categories.find((cat) => cat.id === activeCategory)?.name ?? 'The Collection'

  return (
    <div id="catalog" className="scroll-mt-20 space-y-4">
      <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-editorial text-2xl font-normal tracking-tight text-[var(--color-ink)] sm:text-3xl">
            {activeCategoryName}
          </h2>
          <p className="tabular-nums text-xs text-[var(--color-muted)] sm:text-sm">
            Showing {visibleCount} of {totalCount}{' '}
            {totalCount === 1 ? 'object' : 'objects'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-11 border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
            >
              Reset filters
            </button>
          ) : null}

          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort"
              className="text-xs font-medium text-[var(--color-muted)]"
            >
              Sort
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="min-h-11 border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-ink)]"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount-desc">Discount: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter by category"
        className="flex flex-wrap items-center gap-2 pb-1"
      >
        <button
          type="button"
          aria-pressed={activeCategory === null}
          onClick={() => onSelectCategory(null)}
          className={`min-h-11 shrink-0 border px-4 text-xs font-medium transition-colors sm:text-sm ${
            activeCategory === null
              ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
              : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
          }`}
        >
          All
        </button>

        {categories.map((cat) => {
          const isActive = activeCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectCategory(isActive ? null : cat.id)}
              className={`min-h-11 shrink-0 border px-4 text-xs font-medium transition-colors sm:text-sm ${
                isActive
                  ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ink)]'
              }`}
            >
              {cat.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

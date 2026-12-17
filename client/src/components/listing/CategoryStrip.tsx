import { useState } from 'react'
import type { CategoryId, CategoryMeta } from '../../types/catalog.ts'

interface CategoryStripProps {
  categories: readonly CategoryMeta[]
  activeCategory: CategoryId | null
  productCounts: Record<CategoryId, number>
  onSelectCategory: (category: CategoryId | null) => void
}

export function CategoryStrip({
  categories,
  activeCategory,
  productCounts,
  onSelectCategory,
}: CategoryStripProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})

  const handleToggle = (categoryId: CategoryId) => {
    const nextCategory = activeCategory === categoryId ? null : categoryId
    onSelectCategory(nextCategory)
    const catalogEl = document.getElementById('catalog')
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section
      aria-label="Shop by category"
      className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-10"
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id
          const hasError = failedImages[cat.id] === true
          const count = productCounts[cat.id] ?? 0

          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleToggle(cat.id)}
              className={`group flex flex-col overflow-hidden border text-left transition-colors min-h-11 ${
                isActive
                  ? 'border-[var(--color-accent)] bg-[var(--color-surface)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-ink)]'
              }`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-skeleton)]">
                {hasError ? (
                  <div className="flex h-full w-full items-center justify-center px-3 text-center text-xs text-[var(--color-muted)]">
                    {cat.name}
                  </div>
                ) : (
                  <img
                    src={cat.imageSrc}
                    alt={cat.imageAlt}
                    loading="lazy"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [cat.id]: true }))
                    }
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between gap-1 p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-[var(--color-ink)]">
                    {cat.name}
                  </span>
                  <span className="tabular-nums text-xs text-[var(--color-muted)] shrink-0">
                    {count}
                  </span>
                </div>
                <span className="text-xs text-[var(--color-muted)] line-clamp-1">
                  {cat.tagline}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

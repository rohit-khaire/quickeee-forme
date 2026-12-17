import { Search, ShoppingBag, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from '../../app/routes.ts'
import type { CategoryId, CategoryMeta } from '../../types/catalog.ts'

interface SiteHeaderProps {
  categories?: readonly CategoryMeta[]
  activeCategory?: CategoryId | null
  onSelectCategory?: (category: CategoryId | null) => void
  searchQuery?: string
  onSearchChange?: (query: string) => void
  totalBagQuantity: number
  showListingControls?: boolean
}

export function SiteHeader({
  categories = [],
  activeCategory = null,
  onSelectCategory,
  searchQuery = '',
  onSearchChange,
  totalBagQuantity,
  showListingControls = true,
}: SiteHeaderProps) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const handleCategoryClick = (category: CategoryId | null) => {
    onSelectCategory?.(category)
    const catalogEl = document.getElementById('catalog')
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-canvas)]/95">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-8">
          <Link
            to={APP_ROUTES.LISTING}
            onClick={() => {
              onSelectCategory?.(null)
              onSearchChange?.('')
            }}
            className="font-editorial text-2xl font-medium tracking-tight text-[var(--color-ink)] min-h-11 inline-flex items-center"
          >
            FORME.
          </Link>

          {showListingControls && categories.length > 0 ? (
            <nav
              aria-label="Product categories"
              className="hidden lg:flex items-center gap-6"
            >
              <button
                type="button"
                onClick={() => handleCategoryClick(null)}
                className={`min-h-11 text-sm transition-colors border-b-2 ${
                  activeCategory === null
                    ? 'border-[var(--color-accent)] font-medium text-[var(--color-ink)]'
                    : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`min-h-11 text-sm transition-colors border-b-2 whitespace-nowrap ${
                    activeCategory === cat.id
                      ? 'border-[var(--color-accent)] font-medium text-[var(--color-ink)]'
                      : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </nav>
          ) : null}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {showListingControls && onSearchChange ? (
            <>
              <div className="relative hidden md:block w-56 lg:w-64">
                <label htmlFor="desktop-catalog-search" className="sr-only">
                  Search products
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="desktop-catalog-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search objects..."
                  className="h-11 w-full border border-[var(--color-border)] bg-[var(--color-surface)] pl-9 pr-11 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-ink)]"
                />
                {searchQuery.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <button
                type="button"
                aria-expanded={mobileSearchOpen}
                aria-controls="mobile-catalog-search-panel"
                aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                className="flex h-11 w-11 items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] md:hidden"
              >
                {mobileSearchOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Search className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </>
          ) : null}

          <Link
            to={APP_ROUTES.BAG}
            aria-label={`Shopping bag, ${totalBagQuantity} ${
              totalBagQuantity === 1 ? 'item' : 'items'
            }`}
            className="inline-flex min-h-11 items-center gap-2 border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink)]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span
              data-testid="bag-count-badge"
              aria-live="polite"
              className={`tabular-nums inline-flex h-5 min-w-5 items-center justify-center px-1.5 text-xs font-semibold ${
                totalBagQuantity > 0
                  ? 'bg-[var(--color-accent)] text-[var(--color-surface)]'
                  : 'bg-[var(--color-canvas)] text-[var(--color-ink)]'
              }`}
            >
              {totalBagQuantity}
            </span>
          </Link>
        </div>
      </div>

      {showListingControls && onSearchChange && mobileSearchOpen ? (
        <div
          id="mobile-catalog-search-panel"
          className="border-t border-[var(--color-border)] bg-[var(--color-canvas)] px-4 py-3 md:hidden"
        >
          <div className="relative">
            <label htmlFor="mobile-catalog-search" className="sr-only">
              Search products
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
              aria-hidden="true"
            />
            <input
              id="mobile-catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search desk essentials, stationery..."
              className="h-11 w-full border border-[var(--color-border)] bg-[var(--color-surface)] pl-9 pr-11 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-ink)]"
            />
            {searchQuery.length > 0 ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  )
}

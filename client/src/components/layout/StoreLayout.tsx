import type { ReactNode } from 'react'
import type { CategoryId, CategoryMeta } from '../../types/catalog.ts'
import { AnnouncementBar } from './AnnouncementBar.tsx'
import { SiteFooter } from './SiteFooter.tsx'
import { SiteHeader } from './SiteHeader.tsx'

interface StoreLayoutProps {
  children: ReactNode
  bagSubtotalPaise: number
  totalBagQuantity: number
  categories?: readonly CategoryMeta[]
  activeCategory?: CategoryId | null
  onSelectCategory?: (category: CategoryId | null) => void
  searchQuery?: string
  onSearchChange?: (query: string) => void
  showListingControls?: boolean
}

export function StoreLayout({
  children,
  bagSubtotalPaise,
  totalBagQuantity,
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  showListingControls = true,
}: StoreLayoutProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--color-ink)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--color-canvas)]"
      >
        Skip to content
      </a>

      <AnnouncementBar bagSubtotalPaise={bagSubtotalPaise} />

      <SiteHeader
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        totalBagQuantity={totalBagQuantity}
        showListingControls={showListingControls}
      />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <SiteFooter />
    </div>
  )
}

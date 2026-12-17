import { Check, ImageOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Product } from '../../types/catalog.ts'
import { formatInrFromPaise } from '../../utils/currency.ts'
import { VariantSelector } from './VariantSelector.tsx'

interface ProductCardProps {
  product: Product
  bagQuantityByVariant: Readonly<Record<string, number>>
  onAddToBag: (productId: string, variantId: string) => void
}

export function ProductCard({
  product,
  bagQuantityByVariant,
  onAddToBag,
}: ProductCardProps) {
  const initialVariantId = product.variants[0]?.id ?? ''
  const [selectedVariantId, setSelectedVariantId] = useState(initialVariantId)
  const [justAdded, setJustAdded] = useState(false)
  const [imageError, setImageError] = useState(false)
  const feedbackTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current)
      }
    }
  }, [])

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    product.variants[0]

  const inBagQuantityForSelectedVariant = selectedVariant
    ? (bagQuantityByVariant[selectedVariant.id] ?? 0)
    : 0

  const handleAdd = () => {
    if (!selectedVariant) {
      return
    }
    onAddToBag(product.id, selectedVariant.id)
    setJustAdded(true)
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current)
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setJustAdded(false)
    }, 1200)
  }

  return (
    <article className="group flex flex-col border border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
        {imageError ? (
          <div
            role="img"
            aria-label={product.imageAlt}
            className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--color-skeleton)] p-4 text-center text-[var(--color-muted)]"
          >
            <ImageOff className="h-6 w-6" aria-hidden="true" />
            <span className="text-xs font-medium text-[var(--color-ink)]">
              {product.name}
            </span>
          </div>
        ) : (
          <img
            src={product.imageSrc}
            alt={product.imageAlt}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
          />
        )}

        {product.discountPercent > 0 ? (
          <span className="tabular-nums absolute left-2.5 top-2.5 border border-[var(--color-border)] bg-[var(--color-surface)]/95 px-2 py-0.5 text-[11px] font-semibold text-[var(--color-accent)]">
            {product.discountPercent}% off
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3 sm:p-4">
        <div className="space-y-1.5">
          <p className="text-xs text-[var(--color-muted)]">{product.brand}</p>
          <h3 className="text-sm font-medium leading-snug text-[var(--color-ink)] line-clamp-2 min-h-[2.5rem] sm:text-[0.95rem]">
            {product.name}
          </h3>

          <div className="tabular-nums flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-0.5">
            <span className="text-sm font-semibold text-[var(--color-ink)] sm:text-base">
              {formatInrFromPaise(product.sellingPricePaise)}
            </span>
            {product.mrpPaise > product.sellingPricePaise ? (
              <span className="text-xs text-[var(--color-muted)] line-through">
                {formatInrFromPaise(product.mrpPaise)}
              </span>
            ) : null}
            {product.discountPercent > 0 ? (
              <span className="text-xs font-medium text-[var(--color-accent)]">
                ({product.discountPercent}% off)
              </span>
            ) : null}
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="space-y-1">
            <VariantSelector
              productName={product.name}
              variants={product.variants}
              selectedVariantId={selectedVariant?.id ?? ''}
              onSelectVariant={setSelectedVariantId}
            />
            {selectedVariant ? (
              <p className="truncate text-[11px] text-[var(--color-muted)]">
                {selectedVariant.label}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex min-h-11 w-full items-center justify-center gap-1.5 px-3 text-xs font-medium transition-colors sm:text-sm ${
              justAdded
                ? 'bg-[var(--color-accent)] text-[var(--color-surface)]'
                : 'bg-[var(--color-ink)] text-[var(--color-canvas)] hover:bg-[var(--color-accent)]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Added to bag</span>
              </>
            ) : inBagQuantityForSelectedVariant > 0 ? (
              <span className="tabular-nums">
                Add to bag ({inBagQuantityForSelectedVariant} in bag)
              </span>
            ) : (
              <span>Add to bag</span>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}

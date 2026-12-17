import { ImageOff, Minus, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { ResolvedBagLine } from '../../services/pricingService.ts'
import { formatInrFromPaise } from '../../utils/currency.ts'

interface BagItemCardProps {
  line: ResolvedBagLine
  onUpdateQuantity: (productId: string, variantId: string, quantity: number) => void
  onChangeVariant: (
    productId: string,
    fromVariantId: string,
    toVariantId: string,
  ) => void
  onRemove: (productId: string, variantId: string) => void
}

export function BagItemCard({
  line,
  onUpdateQuantity,
  onChangeVariant,
  onRemove,
}: BagItemCardProps) {
  const [imageError, setImageError] = useState(false)
  const { product, variant, quantity } = line
  const variantSelectId = `bag-variant-${product.id}-${variant.id}`

  return (
    <article className="flex gap-3 border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:gap-5 sm:p-5">
      <div className="aspect-[3/4] w-24 shrink-0 overflow-hidden border border-[var(--color-border)] bg-[var(--color-canvas)] sm:w-28">
        {imageError ? (
          <div
            role="img"
            aria-label={product.imageAlt}
            className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[var(--color-skeleton)] p-2 text-center text-[var(--color-muted)]"
          >
            <ImageOff className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] leading-tight text-[var(--color-ink)]">
              {product.name}
            </span>
          </div>
        ) : (
          <img
            src={product.imageSrc}
            alt={product.imageAlt}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1">
            <p className="text-xs text-[var(--color-muted)]">{product.brand}</p>
            <h2 className="text-sm font-medium leading-snug text-[var(--color-ink)] sm:text-base">
              {product.name}
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Selected: <span className="text-[var(--color-ink)]">{variant.label}</span>
            </p>
          </div>

          <div className="tabular-nums shrink-0 sm:text-right">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 sm:justify-end">
              <span className="text-sm font-semibold text-[var(--color-ink)] sm:text-base">
                {formatInrFromPaise(line.lineSellingPricePaise)}
              </span>
              {line.lineMrpPaise > line.lineSellingPricePaise ? (
                <span className="text-xs text-[var(--color-muted)] line-through">
                  {formatInrFromPaise(line.lineMrpPaise)}
                </span>
              ) : null}
              {product.discountPercent > 0 ? (
                <span className="text-xs font-medium text-[var(--color-accent)]">
                  {product.discountPercent}% off
                </span>
              ) : null}
            </div>
            {quantity > 1 ? (
              <p className="text-[11px] text-[var(--color-muted)]">
                {formatInrFromPaise(product.sellingPricePaise)} each
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {product.variants.length > 1 ? (
              <div>
                <label htmlFor={variantSelectId} className="sr-only">
                  Change variant for {product.name}
                </label>
                <select
                  id={variantSelectId}
                  value={variant.id}
                  onChange={(e) =>
                    onChangeVariant(product.id, variant.id, e.target.value)
                  }
                  className="min-h-11 max-w-[210px] border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-2.5 text-xs font-medium text-[var(--color-ink)] focus:border-[var(--color-ink)] sm:max-w-[250px]"
                >
                  {product.variants.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div
              role="group"
              aria-label={`Quantity for ${product.name}`}
              className="inline-flex items-center border border-[var(--color-border)] bg-[var(--color-canvas)]"
            >
              <button
                type="button"
                aria-label={`Decrease quantity of ${product.name} (${variant.label})`}
                disabled={quantity <= 1}
                onClick={() =>
                  onUpdateQuantity(product.id, variant.id, quantity - 1)
                }
                className="inline-flex h-11 w-11 items-center justify-center text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:text-[var(--color-muted)]/50"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span
                aria-live="polite"
                className="tabular-nums inline-flex min-w-9 items-center justify-center px-1 text-sm font-medium text-[var(--color-ink)]"
              >
                {quantity}
              </span>
              <button
                type="button"
                aria-label={`Increase quantity of ${product.name} (${variant.label})`}
                disabled={quantity >= 99}
                onClick={() =>
                  onUpdateQuantity(product.id, variant.id, quantity + 1)
                }
                className="inline-flex h-11 w-11 items-center justify-center text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:text-[var(--color-muted)]/50"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-label={`Remove ${product.name} (${variant.label}) from bag`}
            onClick={() => onRemove(product.id, variant.id)}
            className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-medium text-[var(--color-muted)] transition-colors hover:text-[var(--color-accent)]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </article>
  )
}

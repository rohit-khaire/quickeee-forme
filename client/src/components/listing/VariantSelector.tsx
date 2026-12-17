import type { ProductVariant } from '../../types/catalog.ts'

interface VariantSelectorProps {
  productName: string
  variants: readonly ProductVariant[]
  selectedVariantId: string
  onSelectVariant: (variantId: string) => void
}

export function VariantSelector({
  productName,
  variants,
  selectedVariantId,
  onSelectVariant,
}: VariantSelectorProps) {
  return (
    <div
      role="group"
      aria-label={`Select variant for ${productName}`}
      className="flex flex-wrap gap-1.5"
    >
      {variants.map((variant) => {
        const isSelected = variant.id === selectedVariantId
        return (
          <button
            key={variant.id}
            type="button"
            aria-pressed={isSelected}
            aria-label={variant.label}
            title={variant.label}
            onClick={() => onSelectVariant(variant.id)}
            className={`inline-flex min-h-9 items-center gap-1.5 border px-2 text-xs transition-colors ${
              isSelected
                ? 'border-[var(--color-ink)] bg-[var(--color-canvas)] font-medium text-[var(--color-ink)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]'
            }`}
          >
            {variant.swatchHex ? (
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full border border-[var(--color-ink)]/20"
                style={{ backgroundColor: variant.swatchHex }}
              />
            ) : null}
            <span>{variant.shortLabel}</span>
          </button>
        )
      })}
    </div>
  )
}

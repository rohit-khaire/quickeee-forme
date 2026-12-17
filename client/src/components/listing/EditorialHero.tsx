import { useState } from 'react'

interface EditorialHeroProps {
  onBrowseClick: () => void
  productCount: number
}

export function EditorialHero({
  onBrowseClick,
  productCount,
}: EditorialHeroProps) {
  const [imageError, setImageError] = useState(false)

  return (
    <section
      aria-label="Featured collection"
      className="border-b border-[var(--color-border)] bg-[var(--color-canvas)]"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-6 px-4 py-6 sm:px-6 sm:py-8 md:grid-cols-12 md:gap-8 lg:px-10 lg:py-10">
        <div className="md:col-span-6 lg:col-span-5 space-y-4">
          <h1 className="font-editorial text-3xl font-normal leading-[1.12] tracking-tight text-[var(--color-ink)] sm:text-4xl lg:text-[2.75rem]">
            Objects shaped for quiet focus.
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-[var(--color-muted)] sm:text-base">
            Tactile desk essentials, archival paper, calm cable order, and
            everyday carry in raw brass, merino wool, walnut, and waxed canvas.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onBrowseClick}
              className="inline-flex min-h-11 items-center justify-center bg-[var(--color-ink)] px-5 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-accent)]"
            >
              Browse collection
            </button>
            <span className="tabular-nums text-xs text-[var(--color-muted)]">
              {productCount} objects curated for daily work
            </span>
          </div>
        </div>

        <div className="md:col-span-6 lg:col-span-7">
          <div className="aspect-[16/10] w-full overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]">
            {imageError ? (
              <div className="flex h-full w-full items-center justify-center bg-[var(--color-skeleton)] px-6 text-center text-sm text-[var(--color-muted)]">
                FORME. Studio Workspace
              </div>
            ) : (
              <img
                src="/images/hero/hero-workspace.jpg"
                alt="Solid walnut desk in natural daylight with notebook, desk mat, and studio accessories"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover object-center"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

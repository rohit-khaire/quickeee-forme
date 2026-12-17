export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col border border-[var(--color-border)] bg-[var(--color-surface)]"
    >
      <div className="aspect-[3/4] w-full animate-pulse border-b border-[var(--color-border)] bg-[var(--color-skeleton)]" />
      <div className="space-y-3 p-3 sm:p-4">
        <div className="space-y-2">
          <div className="h-3 w-20 animate-pulse bg-[var(--color-skeleton)]" />
          <div className="h-4 w-4/5 animate-pulse bg-[var(--color-skeleton)]" />
          <div className="h-4 w-1/2 animate-pulse bg-[var(--color-skeleton)]" />
        </div>
        <div className="flex gap-1.5 pt-1">
          <div className="h-8 w-16 animate-pulse bg-[var(--color-skeleton)]" />
          <div className="h-8 w-16 animate-pulse bg-[var(--color-skeleton)]" />
        </div>
        <div className="h-11 w-full animate-pulse bg-[var(--color-skeleton)]" />
      </div>
    </div>
  )
}

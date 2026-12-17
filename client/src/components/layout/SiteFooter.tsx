export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-canvas)]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[var(--color-muted)] sm:flex-row sm:px-6 lg:px-10">
        <p className="text-[var(--color-ink)]">
          <span className="font-editorial text-sm font-medium">FORME.</span>{' '}
          <span className="text-[var(--color-muted)]">
            — Desk Essentials, Stationery &amp; Everyday Carry
          </span>
        </p>
        <p className="text-[var(--color-ink)]">Made with ❤️ by Rohit</p>
      </div>
    </footer>
  )
}

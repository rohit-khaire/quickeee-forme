import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { APP_ROUTES } from './routes.ts'

function InitializationShell() {
  return (
    <div className="min-h-dvh flex flex-col justify-between bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <header className="border-b border-[var(--color-border)] px-4 py-4 sm:px-8">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <span className="text-lg font-semibold tracking-tight">FORME.</span>
          <span className="text-xs text-[var(--color-muted)]">
            Initialization Milestone
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-8">
        <div className="max-w-xl space-y-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            FORME. Workspace Ready
          </h1>
          <p className="text-sm text-[var(--color-muted)]">
            Core client foundation initialized with React, TypeScript (strict),
            Vite, Tailwind CSS v4, React Router, Zustand, and Zod. Screens and
            catalog data are intentionally pending approval.
          </p>
        </div>
      </main>

      <footer className="border-t border-[var(--color-border)] px-4 py-4 text-center text-xs text-[var(--color-muted)] sm:px-8">
        Made with ❤️ by Rohit
      </footer>
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={APP_ROUTES.LISTING} element={<InitializationShell />} />
        <Route path="*" element={<InitializationShell />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

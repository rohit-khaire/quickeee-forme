import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { create } from 'zustand'
import { App } from './App.tsx'
import { APP_ROUTES } from './routes.ts'

describe('FORME. initialization', () => {
  it('renders the initialization shell and required footer', () => {
    render(<App />)

    expect(screen.getByText('FORME.')).toBeInTheDocument()
    expect(screen.getByText('Made with ❤️ by Rohit')).toBeInTheDocument()
  })

  it('defines the five planned application routes', () => {
    expect(Object.values(APP_ROUTES)).toEqual([
      '/',
      '/bag',
      '/coupons',
      '/checkout',
      '/success',
    ])
  })

  it('wires Zustand and Zod dependencies cleanly', () => {
    const schema = z.object({ ready: z.boolean() })
    const parsed = schema.parse({ ready: true })

    const useSmokeStore = create<{ ready: boolean }>(() => ({
      ready: parsed.ready,
    }))

    expect(useSmokeStore.getState().ready).toBe(true)
  })
})

import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useBagStore } from '../store/useBagStore.ts'
import { App } from './App.tsx'
import { APP_ROUTES } from './routes.ts'

describe('FORME. app shell', () => {
  beforeEach(() => {
    useBagStore.getState().clearBag()
  })

  it('renders Screen 01 at root with brand mark, live bag count, and footer', () => {
    render(<App />)

    expect(screen.getAllByText('FORME.').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('0')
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
})

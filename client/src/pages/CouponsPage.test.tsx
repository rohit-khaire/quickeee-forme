import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { APP_ROUTES } from '../app/routes.ts'
import { DEFAULT_REFERENCE_DATE } from '../services/couponService.ts'
import { useBagStore } from '../store/useBagStore.ts'
import { CouponsPage } from './CouponsPage.tsx'

function renderCouponsRoute() {
  return render(
    <MemoryRouter initialEntries={[APP_ROUTES.COUPONS]}>
      <Routes>
        <Route path={APP_ROUTES.LISTING} element={<div>Listing Destination</div>} />
        <Route path={APP_ROUTES.BAG} element={<div>Bag Destination</div>} />
        <Route
          path={APP_ROUTES.COUPONS}
          element={<CouponsPage referenceDate={DEFAULT_REFERENCE_DATE} />}
        />
      </Routes>
    </MemoryRouter>,
  )
}

describe('CouponsPage (Screen 03)', () => {
  beforeEach(() => {
    useBagStore.getState().clearBag()
    window.localStorage.clear()
  })

  it('displays empty-bag message, Explore collection CTA, and disabled apply actions when bag is empty', async () => {
    const user = userEvent.setup()
    renderCouponsRoute()

    expect(
      screen.getByRole('heading', { name: /offers & coupons/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Coupons require items in your bag' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Have a coupon code?')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled()
    expect(screen.getByText('Made with ❤️ by Rohit')).toBeInTheDocument()

    // All coupon card buttons are disabled when bag is empty
    const applyButtons = screen.getAllByRole('button', { name: /apply coupon/i })
    expect(applyButtons.length).toBeGreaterThanOrEqual(6)
    for (const btn of applyButtons) {
      expect(btn).toBeDisabled()
    }

    await user.click(screen.getByRole('link', { name: 'Explore collection' }))
    expect(screen.getByText('Listing Destination')).toBeInTheDocument()
  })

  it('splits available vs unavailable coupons, applies flat/percentage offers, replaces active coupon, and removes coupon', async () => {
    const user = userEvent.setup()
    // frm-dsk-01 (₹1,799) -> FORME100, FIRST10, CRAFT15, DESK200 available; ATELIER20, CARRY450, AUTUMN250 unavailable
    useBagStore.getState().addItem('frm-dsk-01', 'oat-m', 1)
    renderCouponsRoute()

    // Eligible apply button works; unavailable button is disabled with reason
    const desk200Apply = screen.getByRole('button', { name: 'Apply coupon DESK200' })
    const atelierApply = screen.getByRole('button', {
      name: 'Apply coupon ATELIER20 (unavailable)',
    })
    expect(desk200Apply).toBeEnabled()
    expect(atelierApply).toBeDisabled()
    expect(screen.getByText('Add ₹1,200 more to unlock')).toBeInTheDocument()
    expect(screen.getByText('Expired on 31 Oct 2026')).toBeInTheDocument()

    // Apply flat DESK200
    await user.click(desk200Apply)
    expect(useBagStore.getState().activeCouponCode).toBe('DESK200')
    expect(screen.getByText('Active coupon: DESK200')).toBeInTheDocument()

    // Switch to percentage CRAFT15 (15% of ₹1,799 = ₹269.85, under ₹300 cap) -> replaces DESK200
    await user.click(screen.getByRole('button', { name: 'Apply coupon CRAFT15' }))
    expect(useBagStore.getState().activeCouponCode).toBe('CRAFT15')
    expect(screen.getByText('Active coupon: CRAFT15')).toBeInTheDocument()
    expect(screen.queryByText('Active coupon: DESK200')).not.toBeInTheDocument()

    // Remove coupon
    await user.click(screen.getByRole('button', { name: 'Remove coupon' }))
    expect(useBagStore.getState().activeCouponCode).toBeNull()
    expect(screen.queryByText(/active coupon:/i)).not.toBeInTheDocument()
  })

  it('validates manual coupon entry with trimming, case-insensitivity, and error feedback', async () => {
    const user = userEvent.setup()
    useBagStore.getState().addItem('frm-dsk-01', 'oat-m', 1)
    renderCouponsRoute()

    const input = screen.getByLabelText('Have a coupon code?')
    const submitBtn = within(input.closest('form')!).getByRole('button', {
      name: 'Apply',
    })

    // Unknown code
    await user.type(input, 'UNKNOWN99')
    await user.click(submitBtn)
    expect(screen.getByRole('alert')).toHaveTextContent('NOT RECOGNIZED'.toLowerCase())
    expect(useBagStore.getState().activeCouponCode).toBeNull()

    // Expired code
    await user.clear(input)
    await user.type(input, 'autumn250')
    await user.click(submitBtn)
    expect(screen.getByRole('alert')).toHaveTextContent('Expired on 31 Oct 2026')
    expect(useBagStore.getState().activeCouponCode).toBeNull()

    // Valid lowercase + whitespace
    await user.clear(input)
    await user.type(input, '  desk200  ')
    await user.click(submitBtn)
    expect(useBagStore.getState().activeCouponCode).toBe('DESK200')
    expect(screen.getByRole('status')).toHaveTextContent(
      'DESK200 applied — you save ₹200.',
    )

    // Navigate back to bag
    await user.click(screen.getAllByRole('link', { name: 'Return to bag' })[0]!)
    expect(screen.getByText('Bag Destination')).toBeInTheDocument()
  })
})

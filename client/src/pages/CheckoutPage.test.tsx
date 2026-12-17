import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { APP_ROUTES } from '../app/routes.ts'
import { DEFAULT_REFERENCE_DATE } from '../services/couponService.ts'
import * as paymentService from '../services/paymentService.ts'
import { useBagStore } from '../store/useBagStore.ts'
import { CheckoutPage } from './CheckoutPage.tsx'

function renderCheckoutRoute(paymentDelayMs = 0) {
  return render(
    <MemoryRouter initialEntries={[APP_ROUTES.CHECKOUT]}>
      <Routes>
        <Route path={APP_ROUTES.LISTING} element={<div>Listing Destination</div>} />
        <Route path={APP_ROUTES.BAG} element={<div>Bag Destination</div>} />
        <Route
          path={APP_ROUTES.CHECKOUT}
          element={
            <CheckoutPage
              paymentDelayMs={paymentDelayMs}
              referenceDate={DEFAULT_REFERENCE_DATE}
            />
          }
        />
        <Route path={APP_ROUTES.SUCCESS} element={<div>Success Destination</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('CheckoutPage (Screen 04)', () => {
  beforeEach(() => {
    useBagStore.getState().clearBag()
    useBagStore.getState().clearLastOrder()
    window.localStorage.clear()
  })

  it('prevents payment when bag is empty and links back to bag', async () => {
    const user = userEvent.setup()
    renderCheckoutRoute()

    expect(screen.getByRole('heading', { name: 'Checkout' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Your bag is empty' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^pay /i })).not.toBeInTheDocument()
    expect(screen.getByText('Made with ❤️ by Rohit')).toBeInTheDocument()

    await user.click(screen.getAllByRole('link', { name: 'Return to bag' })[0]!)
    expect(screen.getByText('Bag Destination')).toBeInTheDocument()
  })

  it('pre-populates demo address and validates required fields, mobile number, and PIN code', async () => {
    const user = userEvent.setup()
    useBagStore.getState().addItem('frm-dsk-01', 'oat-m', 1)
    renderCheckoutRoute()

    expect(screen.getByLabelText(/full name/i)).toHaveValue('Aarav Mehta')
    expect(screen.getByLabelText(/pin code/i)).toHaveValue('560038')

    // Clear to add new address and test invalid mobile/PIN + missing fields
    await user.click(screen.getByRole('button', { name: 'Add new' }))
    await user.type(screen.getByLabelText(/mobile number/i), '12345')
    await user.type(screen.getByLabelText(/pin code/i), '00001')

    await user.click(screen.getAllByRole('button', { name: /^pay ₹1,799$/i })[0]!)

    expect(screen.getByText(/enter your full name/i)).toBeInTheDocument()
    expect(
      screen.getByText(/10-digit indian mobile number/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/6-digit indian pin code/i)).toBeInTheDocument()
    expect(screen.queryByText('Success Destination')).not.toBeInTheDocument()
  })

  it('validates UPI, Card (formatting, Luhn, Visa/MC/RuPay detection, expiry, CVV), and Netbanking', async () => {
    const user = userEvent.setup()
    useBagStore.getState().addItem('frm-dsk-01', 'oat-m', 1)
    renderCheckoutRoute()

    // 1. Missing UPI ID
    await user.click(screen.getByRole('button', { name: 'PhonePe' }))
    await user.click(screen.getAllByRole('button', { name: /^pay ₹1,799$/i })[0]!)
    expect(screen.getByText(/enter your upi id/i)).toBeInTheDocument()

    // Invalid UPI ID
    await user.type(screen.getByLabelText(/upi id/i), 'bad-upi')
    await user.click(screen.getAllByRole('button', { name: /^pay ₹1,799$/i })[0]!)
    expect(
      screen.getByText(/enter a valid upi id such as username@provider/i),
    ).toBeInTheDocument()

    // 2. Switch to Card -> test formatting, network detection, Luhn, expiry, CVV, missing name
    await user.click(screen.getByRole('radio', { name: 'Card' }))
    const cardNumberInput = screen.getByLabelText(/card number/i)
    await user.type(cardNumberInput, '4111111111111112') // invalid Luhn
    expect(cardNumberInput).toHaveValue('4111 1111 1111 1112')
    expect(screen.getByTestId('card-network-badge')).toHaveTextContent('Visa')

    await user.type(screen.getByLabelText(/expiry/i), '0120')
    expect(screen.getByLabelText(/expiry/i)).toHaveValue('01/20')
    await user.type(screen.getByLabelText(/cvv/i), '12')

    await user.click(screen.getAllByRole('button', { name: /^pay ₹1,799$/i })[0]!)
    expect(screen.getByText(/enter the cardholder name/i)).toBeInTheDocument()
    expect(screen.getByText(/enter a valid card number/i)).toBeInTheDocument()
    expect(screen.getByText(/card has expired/i)).toBeInTheDocument()
    expect(screen.getByText(/3- or 4-digit cvv/i)).toBeInTheDocument()

    // 3. Switch to Netbanking -> missing bank error, then bank quick-pick
    await user.click(screen.getByRole('radio', { name: 'Netbanking' }))
    await user.click(screen.getAllByRole('button', { name: /^pay ₹1,799$/i })[0]!)
    expect(screen.getByText(/select a bank to continue/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'HDFC Bank' }))
    expect(screen.getByLabelText(/all supported banks/i)).toHaveValue('HDFC')
  })

  it('disables COD at ₹5,000 or more and enables COD below ₹5,000 (including after coupon)', () => {
    // frm-dsk-02 (₹4,499) + frm-stn-01 (₹599) = ₹5,098 (>= ₹5,000) -> COD disabled
    useBagStore.getState().addItem('frm-dsk-02', 'compact-52', 1)
    useBagStore.getState().addItem('frm-stn-01', 'dot-ecru', 1)
    const { unmount } = renderCheckoutRoute()

    const codDisabled = screen.getByRole('radio', { name: 'Cash on delivery' })
    expect(codDisabled).toBeDisabled()
    expect(
      screen.getByText(/available only for orders strictly below ₹5,000/i),
    ).toBeInTheDocument()
    unmount()

    // Applying FORME100 (-₹100) brings final payable to ₹4,998 (< ₹5,000) -> COD enabled
    useBagStore.getState().applyCoupon('FORME100', DEFAULT_REFERENCE_DATE)
    renderCheckoutRoute()

    const codEnabled = screen.getByRole('radio', { name: 'Cash on delivery' })
    expect(codEnabled).toBeEnabled()
  })

  it('reflects coupon and delivery fee in summary, preserves bag on simulated failure, prevents double submit while processing, and persists sanitized order snapshot without sensitive details', async () => {
    const user = userEvent.setup()
    const processSpy = vi.spyOn(paymentService, 'processMockPayment')
    // frm-edc-03 (₹999) + FORME100 (₹100 off) + ₹49 delivery = ₹948 payable
    useBagStore.getState().addItem('frm-edc-03', 'cognac', 1)
    useBagStore.getState().applyCoupon('FORME100', DEFAULT_REFERENCE_DATE)

    // Render with 250ms delay so processing state + double-click lock are observable
    renderCheckoutRoute(250)

    const summary = screen.getByRole('complementary', { name: 'Order summary' })
    const summaryScope = within(summary)
    expect(summaryScope.getByText('₹1,250')).toBeInTheDocument()
    expect(summaryScope.getByText('−₹251')).toBeInTheDocument()
    expect(summaryScope.getByText('−₹100')).toBeInTheDocument()
    expect(summaryScope.getByText('₹49')).toBeInTheDocument()
    expect(summaryScope.getByText('₹948')).toBeInTheDocument()

    // 1. Simulated failure (fail@upi) keeps bag intact and allows retry
    await user.type(screen.getByLabelText(/upi id/i), 'fail@upi')
    await user.click(summaryScope.getByRole('button', { name: /^pay ₹948$/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /simulated upi payment was declined/i,
      )
    })
    expect(useBagStore.getState().items).toHaveLength(1)
    expect(useBagStore.getState().lastOrder).toBeNull()
    processSpy.mockClear()

    // 2. Switch to valid Card, verify processing state + double-click protection + sanitized snapshot
    await user.click(screen.getByRole('radio', { name: 'Card' }))
    await user.type(screen.getByLabelText(/cardholder name/i), 'Aarav Mehta')
    await user.type(
      screen.getByLabelText(/card number/i),
      '4111111111111111',
    )
    await user.type(screen.getByLabelText(/expiry/i), '1228')
    await user.type(screen.getByLabelText(/cvv/i), '734')

    const payBtn = summaryScope.getByRole('button', { name: /^pay ₹948$/i })
    fireEvent.click(payBtn)
    fireEvent.click(payBtn)

    expect(processSpy).toHaveBeenCalledTimes(1)
    expect(payBtn).toBeDisabled()
    expect(payBtn).toHaveTextContent(/processing simulated payment/i)

    await waitFor(() => {
      expect(screen.getByText('Success Destination')).toBeInTheDocument()
    })

    processSpy.mockRestore()

    // Bag must NOT be cleared yet (Milestone 5 handles clearing on "Continue shopping")
    expect(useBagStore.getState().items).toHaveLength(1)

    const order = useBagStore.getState().lastOrder
    expect(order).not.toBeNull()
    expect(order?.pricing.finalPayablePaise).toBe(94_800)
    expect(order?.pricing.appliedCouponCode).toBe('FORME100')
    expect(order?.payment.displayLabel).toBe('Card · Visa')

    // Sensitive card/CVV/UPI fields must never appear in persisted localStorage
    const rawStorage = window.localStorage.getItem('forme-bag:v1') ?? ''
    expect(rawStorage).toContain(order!.orderId)
    expect(rawStorage).not.toContain('4111')
    expect(rawStorage).not.toContain('734')
    expect(rawStorage).not.toContain('fail@upi')

    // Verify snapshot persists across store rehydration
    const savedId = order!.orderId
    useBagStore.setState({ lastOrder: null })
    window.localStorage.setItem('forme-bag:v1', rawStorage)
    await useBagStore.persist.rehydrate()
    expect(useBagStore.getState().lastOrder?.orderId).toBe(savedId)
  })
})

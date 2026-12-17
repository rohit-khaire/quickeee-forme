import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { APP_ROUTES } from '../app/routes.ts'
import { DEFAULT_DEMO_ADDRESS } from '../data/checkout.ts'
import { useBagStore } from '../store/useBagStore.ts'
import type { OrderSnapshot } from '../types/checkout.ts'
import { SuccessPage } from './SuccessPage.tsx'

const SAMPLE_ORDER: OrderSnapshot = {
  orderId: 'FRM-20261217-9001',
  createdAtIso: '2026-12-17T14:00:00.000Z',
  estimatedDeliveryLabel: 'Mon, 21 Dec',
  address: DEFAULT_DEMO_ADDRESS,
  items: [
    {
      productId: 'frm-dsk-01',
      variantId: 'oat-m',
      brand: 'FORME. Studio',
      productName: 'Merino Wool & Cork Desk Mat',
      variantLabel: 'Medium (70×35 cm) — Oat',
      imageSrc: '/images/products/frm-dsk-01.jpg',
      quantity: 2,
      unitMrpPaise: 240_000,
      unitSellingPricePaise: 179_900,
      lineSellingPricePaise: 359_800,
    },
  ],
  pricing: {
    totalMrpPaise: 480_000,
    sellingSubtotalPaise: 359_800,
    productDiscountPaise: 120_200,
    appliedCouponCode: 'DESK200',
    appliedCouponTitle: 'Flat ₹200 off',
    couponDiscountPaise: 20_000,
    deliveryFeePaise: 0,
    finalPayablePaise: 339_800,
  },
  payment: {
    method: 'card',
    displayLabel: 'Card · Visa',
    simulated: true,
    status: 'succeeded',
  },
}

function renderSuccessRoute() {
  return render(
    <MemoryRouter initialEntries={[APP_ROUTES.SUCCESS]}>
      <Routes>
        <Route path={APP_ROUTES.LISTING} element={<div>Listing Destination</div>} />
        <Route path={APP_ROUTES.BAG} element={<div>Bag Destination</div>} />
        <Route path={APP_ROUTES.SUCCESS} element={<SuccessPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('SuccessPage (Screen 05)', () => {
  beforeEach(() => {
    useBagStore.getState().clearBag()
    useBagStore.getState().clearLastOrder()
    window.localStorage.clear()
  })

  it('renders fallback state with listing and bag links when no lastOrder exists', async () => {
    const user = userEvent.setup()
    renderSuccessRoute()

    expect(
      screen.getByRole('heading', { name: 'No recent order found' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Made with ❤️ by Rohit')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View bag' })).toHaveAttribute(
      'href',
      APP_ROUTES.BAG,
    )

    await user.click(screen.getByRole('link', { name: 'Explore collection' }))
    expect(screen.getByText('Listing Destination')).toBeInTheDocument()
  })

  it('renders fallback state when lastOrder fails Zod schema validation', () => {
    useBagStore.setState({
      lastOrder: { orderId: '' } as unknown as OrderSnapshot,
    })
    renderSuccessRoute()

    expect(
      screen.getByRole('heading', { name: 'No recent order found' }),
    ).toBeInTheDocument()
  })

  it('renders confirmed order details, historical pricing breakdown, delivery address, and items without sensitive data', () => {
    useBagStore.getState().addItem('frm-dsk-01', 'oat-m', 2)
    useBagStore.getState().applyCoupon('DESK200')
    useBagStore.getState().setLastOrder(SAMPLE_ORDER)

    // Mutate current bag separately to verify SuccessPage renders historical snapshot, not live bag math
    useBagStore.getState().addItem('frm-stn-03', 'a4-landscape', 1)

    renderSuccessRoute()

    expect(
      screen.getByRole('heading', { name: 'Your order is confirmed.' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/simulated order · demo payment/i)).toBeInTheDocument()
    expect(screen.getByText('FRM-20261217-9001')).toBeInTheDocument()
    expect(screen.getByText('Card · Visa (Simulated)')).toBeInTheDocument()
    expect(screen.getByText('Mon, 21 Dec')).toBeInTheDocument()
    expect(screen.getByText('Made with ❤️ by Rohit')).toBeInTheDocument()

    // Delivery address
    expect(screen.getByText('Aarav Mehta')).toBeInTheDocument()
    expect(screen.getByText(/560038/)).toBeInTheDocument()

    // Item details
    expect(screen.getByText('Merino Wool & Cork Desk Mat')).toBeInTheDocument()
    expect(
      screen.getByText(/Variant: Medium \(70×35 cm\) — Oat/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/Qty 2 · ₹1,799 each/i)).toBeInTheDocument()

    // Historical price breakdown
    const breakdown = screen.getByRole('complementary', { name: 'Payment summary' })
    const breakdownScope = within(breakdown)
    expect(breakdownScope.getByText('₹4,800')).toBeInTheDocument()
    expect(breakdownScope.getByText('−₹1,202')).toBeInTheDocument()
    expect(breakdownScope.getByText('−₹200')).toBeInTheDocument()
    expect(breakdownScope.getByText('Free')).toBeInTheDocument()
    expect(breakdownScope.getByText('₹3,398')).toBeInTheDocument()

    // No sensitive card/UPI credentials rendered or stored
    const html = document.body.innerHTML
    expect(html).not.toContain('4111')
    expect(html).not.toContain('CVV')
  })

  it('retains order snapshot and bag on reload, and Continue shopping clears bag, coupon, and snapshot', async () => {
    const user = userEvent.setup()
    useBagStore.getState().addItem('frm-dsk-01', 'oat-m', 2)
    useBagStore.getState().applyCoupon('DESK200')
    useBagStore.getState().setLastOrder(SAMPLE_ORDER)

    // Simulate reload: rehydrate from localStorage and verify both bag & order survive
    const savedRaw = window.localStorage.getItem('forme-bag:v1')!
    useBagStore.getState().clearBag()
    useBagStore.getState().clearLastOrder()
    window.localStorage.setItem('forme-bag:v1', savedRaw)
    await useBagStore.persist.rehydrate()

    expect(useBagStore.getState().items).toHaveLength(1)
    expect(useBagStore.getState().lastOrder?.orderId).toBe('FRM-20261217-9001')

    const { unmount } = renderSuccessRoute()
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('2')

    // Click Continue shopping -> clears bag, coupon, couponNotice, and lastOrder, navigates to /
    await user.click(
      screen.getAllByRole('button', { name: 'Continue shopping' })[0]!,
    )

    expect(screen.getByText('Listing Destination')).toBeInTheDocument()
    expect(useBagStore.getState().items).toEqual([])
    expect(useBagStore.getState().activeCouponCode).toBeNull()
    expect(useBagStore.getState().couponNotice).toBeNull()
    expect(useBagStore.getState().lastOrder).toBeNull()
    unmount()

    // Revisiting /success afterwards shows fallback, never old order
    renderSuccessRoute()
    expect(
      screen.getByRole('heading', { name: 'No recent order found' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('0')
  })
})

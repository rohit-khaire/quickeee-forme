import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { APP_ROUTES } from '../app/routes.ts'
import { useBagStore } from '../store/useBagStore.ts'
import { BagPage } from './BagPage.tsx'

function renderBagRoute() {
  return render(
    <MemoryRouter initialEntries={[APP_ROUTES.BAG]}>
      <Routes>
        <Route path={APP_ROUTES.LISTING} element={<div>Listing Destination</div>} />
        <Route path={APP_ROUTES.BAG} element={<BagPage />} />
        <Route path={APP_ROUTES.COUPONS} element={<div>Coupons Destination</div>} />
        <Route path={APP_ROUTES.CHECKOUT} element={<div>Checkout Destination</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('BagPage (Screen 02)', () => {
  beforeEach(() => {
    useBagStore.getState().clearBag()
    window.localStorage.clear()
  })

  it('renders thoughtful empty bag state with disabled checkout and Explore collection link', async () => {
    const user = userEvent.setup()
    renderBagRoute()

    expect(screen.getByRole('heading', { name: 'Your bag' })).toBeInTheDocument()
    expect(screen.getByText('0 items')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Your bag is empty' })).toBeInTheDocument()
    expect(screen.getByText(/no items have been added yet/i)).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Order summary' })).not.toBeInTheDocument()

    const checkoutBtn = screen.getByRole('button', { name: /proceed to checkout/i })
    expect(checkoutBtn).toBeDisabled()
    expect(screen.getByText('Made with ❤️ by Rohit')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Explore collection' }))
    expect(screen.getByText('Listing Destination')).toBeInTheDocument()
  })

  it('renders item details, supports increment/decrement with lower bound 1, and removes item', async () => {
    const user = userEvent.setup()
    useBagStore.getState().addItem('frm-edc-03', 'cognac', 1)
    renderBagRoute()

    expect(screen.getByText('1 item')).toBeInTheDocument()
    const card = screen
      .getByRole('heading', { name: 'Vegetable-Tanned Key & Brass Ring Organizer' })
      .closest('article')!
    const cardScope = within(card)

    expect(cardScope.getByText('FORME. Carry')).toBeInTheDocument()
    expect(
      cardScope.getByRole('combobox', { name: /change variant/i }),
    ).toHaveValue('cognac')
    expect(cardScope.getByText('₹999')).toBeInTheDocument()
    expect(cardScope.getByText('₹1,250')).toBeInTheDocument()
    expect(cardScope.getByText('20% off')).toBeInTheDocument()

    const decrementBtn = cardScope.getByRole('button', { name: /decrease quantity/i })
    const incrementBtn = cardScope.getByRole('button', { name: /increase quantity/i })
    expect(decrementBtn).toBeDisabled()

    await user.click(incrementBtn)
    expect(useBagStore.getState().items[0]?.quantity).toBe(2)
    expect(decrementBtn).toBeEnabled()

    await user.click(decrementBtn)
    expect(useBagStore.getState().items[0]?.quantity).toBe(1)
    expect(decrementBtn).toBeDisabled()

    await user.click(cardScope.getByRole('button', { name: /remove/i }))
    expect(useBagStore.getState().items).toHaveLength(0)
    expect(screen.getByRole('heading', { name: 'Your bag is empty' })).toBeInTheDocument()
  })

  it('handles variant changes and keeps multiple variants of the same product separate', async () => {
    const user = userEvent.setup()
    useBagStore.getState().addItem('frm-dsk-01', 'oat-m', 1)
    useBagStore.getState().addItem('frm-dsk-01', 'charcoal-l', 1)
    renderBagRoute()

    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.getByText('2 items')).toBeInTheDocument()

    const firstCard = screen.getAllByRole('article')[0]!
    const variantSelect = within(firstCard).getByLabelText(
      /change variant for merino wool & cork desk mat/i,
    )
    await user.selectOptions(variantSelect, 'espresso-l')

    expect(useBagStore.getState().items).toEqual([
      { productId: 'frm-dsk-01', variantId: 'espresso-l', quantity: 1 },
      { productId: 'frm-dsk-01', variantId: 'charcoal-l', quantity: 1 },
    ])
  })

  it('shows exact ₹999 delivery boundary, updates to free delivery above ₹999, and keeps coupon discount ₹0', async () => {
    const user = userEvent.setup()
    useBagStore.getState().addItem('frm-edc-03', 'cognac', 1)
    renderBagRoute()

    const summaryPanel = screen.getByRole('complementary', { name: 'Order summary' })
    const summaryScope = within(summaryPanel)

    expect(summaryScope.getByText('Add ₹1 more for free delivery')).toBeInTheDocument()
    expect(summaryScope.getByText('₹1,250')).toBeInTheDocument() // Total MRP
    expect(summaryScope.getByText('−₹251')).toBeInTheDocument() // Product discount
    expect(summaryScope.getByText('₹0')).toBeInTheDocument() // Coupon discount
    expect(summaryScope.getByText('₹49')).toBeInTheDocument() // Delivery fee
    expect(summaryScope.getByText('₹1,048')).toBeInTheDocument() // Final payable

    // Increment quantity to 2 (₹1,998 > ₹999 -> free delivery)
    await user.click(screen.getByRole('button', { name: /increase quantity/i }))

    expect(summaryScope.getByText('Complimentary delivery unlocked')).toBeInTheDocument()
    expect(summaryScope.getByText('Free')).toBeInTheDocument()
    expect(summaryScope.getByText('₹1,998')).toBeInTheDocument()
  })

  it('navigates to Coupons, Checkout, and Listing routes from Bag actions', async () => {
    const user = userEvent.setup()
    useBagStore.getState().addItem('frm-dsk-04', 'warm-ivory', 1)

    // 1. Apply coupon -> /coupons
    const { unmount } = renderBagRoute()
    await user.click(screen.getByRole('link', { name: /apply coupon/i }))
    expect(screen.getByText('Coupons Destination')).toBeInTheDocument()
    unmount()

    // 2. Proceed to checkout -> /checkout
    const { unmount: unmount2 } = renderBagRoute()
    await user.click(screen.getByRole('link', { name: /proceed to checkout/i }))
    expect(screen.getByText('Checkout Destination')).toBeInTheDocument()
    unmount2()

    // 3. Continue shopping -> /
    renderBagRoute()
    await user.click(screen.getAllByRole('link', { name: /continue shopping/i })[0]!)
    expect(screen.getByText('Listing Destination')).toBeInTheDocument()
  })

  it('restores persisted bag contents from localStorage on rehydration', async () => {
    window.localStorage.setItem(
      'forme-bag:v1',
      JSON.stringify({
        state: {
          items: [{ productId: 'frm-stn-01', variantId: 'dot-ecru', quantity: 2 }],
          activeCouponCode: null,
        },
        version: 0,
      }),
    )

    await useBagStore.persist.rehydrate()
    renderBagRoute()

    expect(screen.getByText('2 items')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: 'Linen-Bound Lay-Flat Notebook (120 GSM)',
      }),
    ).toBeInTheDocument()
  })
})

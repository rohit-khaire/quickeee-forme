import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { useBagStore } from '../store/useBagStore.ts'
import { ProductListingPage } from './ProductListingPage.tsx'

function renderListing(isLoading = false) {
  return render(
    <MemoryRouter>
      <ProductListingPage isLoading={isLoading} />
    </MemoryRouter>,
  )
}

describe('ProductListingPage (Screen 01)', () => {
  beforeEach(() => {
    useBagStore.getState().clearBag()
    window.localStorage.clear()
  })

  it('renders all 16 product cards, pricing details, and required footer', () => {
    renderListing()

    expect(screen.getByText('Showing 16 of 16 objects')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(16)
    expect(screen.getByText('Merino Wool & Cork Desk Mat')).toBeInTheDocument()
    expect(screen.getByText('₹1,799')).toBeInTheDocument()
    expect(screen.getByText('₹2,400')).toBeInTheDocument()
    expect(screen.getByText('Made with ❤️ by Rohit')).toBeInTheDocument()
  })

  it('switches product variant before adding to bag and updates live bag badge & ₹999 announcement', async () => {
    const user = userEvent.setup()
    renderListing()

    const keyOrganizerHeading = screen.getByRole('heading', {
      name: 'Vegetable-Tanned Key & Brass Ring Organizer',
    })
    const card = keyOrganizerHeading.closest('article')
    expect(card).not.toBeNull()

    const cardScope = within(card!)
    const blackVariantBtn = cardScope.getByRole('button', { name: 'Black' })
    await user.click(blackVariantBtn)
    expect(blackVariantBtn).toHaveAttribute('aria-pressed', 'true')

    await user.click(cardScope.getByRole('button', { name: /add to bag/i }))

    expect(useBagStore.getState().items).toEqual([
      {
        productId: 'frm-edc-03',
        variantId: 'black',
        quantity: 1,
      },
    ])
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('1')
    expect(
      screen.getByText('Add ₹1 more for free delivery'),
    ).toBeInTheDocument()

    // Add one more unit while confirmation state is visible: total quantity becomes 2 and unlocks free delivery (> ₹999)
    await user.click(cardScope.getByRole('button', { name: /add(?:ed)? to bag/i }))
    expect(screen.getByTestId('bag-count-badge')).toHaveTextContent('2')
    expect(
      screen.getByText('Complimentary delivery unlocked on your bag'),
    ).toBeInTheDocument()
  })

  it('supports combined category filtering, sorting, and empty state reset', async () => {
    const user = userEvent.setup()
    renderListing()

    const filterGroup = screen.getByRole('group', { name: 'Filter by category' })
    await user.click(within(filterGroup).getByRole('button', { name: 'Stationery' }))

    expect(screen.getByText('Showing 4 of 16 objects')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(4)

    await user.selectOptions(screen.getByLabelText('Sort'), 'price-asc')
    const headingsAfterAsc = screen
      .getAllByRole('article')
      .map((el) => within(el).getByRole('heading').textContent)
    expect(headingsAfterAsc[0]).toBe('Archival Weekly Desk Pad (52 Sheets)')
    expect(headingsAfterAsc[3]).toBe('Weighted Anodized Rollerball Pen')

    await user.selectOptions(screen.getByLabelText('Sort'), 'price-desc')
    const headingsAfterDesc = screen
      .getAllByRole('article')
      .map((el) => within(el).getByRole('heading').textContent)
    expect(headingsAfterDesc[0]).toBe('Weighted Anodized Rollerball Pen')

    await user.selectOptions(screen.getByLabelText('Sort'), 'discount-desc')
    const headingsAfterDiscount = screen
      .getAllByRole('article')
      .map((el) => within(el).getByRole('heading').textContent)
    expect(headingsAfterDiscount[3]).toBe('Architectural Brass Scale Ruler')

    const searchInput = screen.getByLabelText('Search products')
    await user.type(searchInput, 'nonexistent-item-xyz')
    expect(screen.getByText('No objects match your search')).toBeInTheDocument()

    const resetButtons = screen.getAllByRole('button', { name: 'Reset filters' })
    expect(resetButtons.length).toBeGreaterThanOrEqual(1)
    await user.click(resetButtons[resetButtons.length - 1]!)
    expect(screen.getByText('Showing 16 of 16 objects')).toBeInTheDocument()
  })

  it('renders structural loading skeletons when isLoading is true', () => {
    renderListing(true)
    expect(screen.getByRole('status', { name: 'Loading products' })).toBeInTheDocument()
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })
})

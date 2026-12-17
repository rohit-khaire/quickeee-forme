---
name: quickeee-commerce-engineering
description: >-
  Domain engineering guide for the FORME. ecommerce storefront built for the
  Quickeee Software Development Intern Engineering Assignment. Use when
  implementing, reviewing, or testing any of the five checkout flow screens,
  centralized pricing logic, coupon validation, persisted Zustand bag state,
  mocked payment validation, or INR formatting.
---

# Quickeee Commerce Engineering (FORME.)

Use this skill whenever working on `client/` features, business logic, state, or UI for **FORME.** so every screen stays aligned with [Quickeee Engineering Assignment.pdf](../../../docs/Quickeee%20Engineering%20Assignment.pdf), [project-rules.md](../../rules/project-rules.md), [design-system.md](../../../docs/design-system.md), and [decisions.md](../../../docs/decisions.md).

## Core Architectural Invariants

1. **Client-Only Boundary**: All catalog data, coupon evaluation, address management, and payment processing are mocked in `client/`. Never add a backend, database, or real payment gateway.
2. **Strict Separation of Concerns**:
   - `src/data/`: Static/mocked JSON or typed datasets (products, coupons, saved addresses, banks).
   - `src/types/`: Shared TypeScript interfaces and Zod schemas.
   - `src/services/`: Pure, deterministic business logic (pricing breakdown, coupon eligibility & discount calculation, payment validation). **Zero UI imports.**
   - `src/store/`: Zustand store(s) with `persist` middleware and Zod-guarded rehydration.
   - `src/utils/`: Pure formatting helpers (e.g., Indian Rupee formatting via `Intl.NumberFormat('en-IN')`).
   - `src/components/`: Reusable UI primitives and domain widgets.
   - `src/pages/`: Screen-level compositions for the five flow routes (`/` Listing, `/bag`, `/coupons`, `/checkout`, `/success`).
3. **Single Source of Truth for Pricing**:
   - Never compute totals, discounts, or delivery fees inside React components.
   - Every screen reads from the centralized pricing service (`calculateOrderSummary` or equivalent).
   - Pricing & arithmetic rules (`DEC-003`, `ADR-006`):
     - Compute all monetary values internally in **integer paise** (`₹1 = 100 paise`).
     - `productDiscountPaise = totalMrpPaise - sellingSubtotalPaise`.
     - Free delivery when merchandise `sellingSubtotalPaise` **before** coupon discount is strictly greater than `₹999` (`> 99900` paise); otherwise `₹49` (`4900` paise) for non-empty bags.
     - Show `"Add ₹X more for free delivery"` when below threshold.
     - Coupon minimum order thresholds use `sellingSubtotalPaise` **before** coupon discount.
     - Percentage coupons use `Math.round((sellingSubtotalPaise * pct) / 100)` capped at `maxDiscountPaise` and clamped to `[0, sellingSubtotalPaise]`.
     - Exactly **one** coupon may be active at a time; coupon discounts must never produce negative payable amounts.
     - `finalPayablePaise = sellingSubtotalPaise - couponDiscountPaise + deliveryFeePaise`.
     - Cash on Delivery (COD) is evaluated against `finalPayablePaise` and is unavailable for `₹5,000` or more (`finalPayablePaise >= 500000`).
4. **Currency & Copy**:
   - Format all money in Indian numbering (`₹1,299`, `₹12,499`).
   - Always render the footer `"Made with ❤️ by Rohit"` at the bottom of every screen.

## Screen Must-Haves Checklist

1. **01 · Product Listing (`/`)**
   - At least 12 products: image, brand, name, selling price, struck-through MRP, discount %.
   - Sort by price (low-to-high, high-to-low) and discount %, plus at least one filter (category, variant, or price).
   - Variant selection (size/color/etc.) via sheet, popover, or inline card control before/during add-to-bag.
   - Header bag icon with live item count; loading and empty states.
2. **02 · Bag (`/bag`)**
   - Item image, name, variant (editable inline), price, quantity stepper, remove action.
   - Full breakdown: total MRP, product discount, coupon discount, delivery fee, amount payable.
   - Free delivery threshold banner (`> ₹999` free, else `₹49`).
   - Link to Coupons; show applied coupon with remove option; empty bag state with CTA back to listing.
3. **03 · Coupons (`/coupons`)**
   - At least 5 coupons: code, title, description, minimum order, expiry.
   - Split into **Available** and **Unavailable** with explicit unlock reason (`"Add ₹X more to unlock"`).
   - Include both flat (`₹200 off`) and percentage (`15% off, up to ₹300`) coupons.
   - One active coupon at a time; applying returns to Bag with updated totals.
   - Manual code entry with clear validation error messages.
4. **04 · Checkout & Payment (`/checkout`)**
   - Saved delivery address with change / add new (mocked) flow.
   - Always-visible order summary (sticky on mobile, side panel on desktop).
   - Payment methods:
     - **UPI**: GPay / PhonePe / Paytm quick picks + UPI ID format validation.
     - **Card**: grouped in 4s, `MM/YY` expiry, CVV, cardholder name + Visa/Mastercard/RuPay detection. Never transmit or persist real card numbers.
     - **Net Banking**: popular quick picks + full bank selector.
     - **Cash on Delivery**: disabled/explained when order is `₹5,000` or more.
   - Pay button displays exact payable amount, stays disabled until active method is valid, and enters a processing state blocking double taps.
5. **05 · Payment Success (`/success`)**
   - Tasteful confirmation animation, Order ID, amount paid, payment method, timestamp, items summary, estimated delivery date.
   - `"Continue shopping"` clears the bag/coupon and navigates back to `/`.

## Verification Before Completing Any Milestone

Run inside `client/`:
```bash
npm run check
```
Verify:
- Zero TypeScript errors (`tsc -b` strict mode).
- Zero ESLint errors (`eslint .`).
- Unit/component tests pass (`vitest run`), including edge cases for pricing, coupons, and validation.
- Production bundle compiles (`vite build`).
- Responsive layout verified from `360px` to `1440px`, keyboard focus visible, and accessible labels present.

# FORME. — Architecture & Product Decisions Log

This document records approved architectural, design, and engineering decisions for **FORME.** prior to implementing Screen 01 (Product Listing).

## Approved Architectural Decisions

### ADR-001: Client-Only Architecture (`client/` + Empty `server/` Boundary)
- **Status:** Approved
- **Context:** The Quickeee Engineering Assignment specifies `BACKEND: None. Mock it.` and forbids real payment gateways, databases, or authentication.
- **Decision:** All application logic, state, mocked datasets, and mocked payment flows live inside `client/`. `server/` contains only `server/README.md` documenting why no backend service runs.
- **Consequences:** Zero backend runtime dependency; full shopping bag and active coupon state survive browser refreshes via `localStorage` persistence.

### ADR-002: React 19 + TypeScript (Strict) + Vite 8 + Tailwind CSS v4
- **Status:** Approved
- **Context:** Needs fast local iteration, strict type safety without `any`, and token-driven utility styling.
- **Decision:**
  - `client/` uses React 19, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitReturns: true`, `noImplicitOverride: true`), and Vite 8.
  - Tailwind CSS v4 is integrated via `@tailwindcss/vite` in `client/vite.config.ts` and `@import "tailwindcss";` in `client/src/styles/index.css`.

### ADR-003: Routing, State Management, and Schema Validation
- **Status:** Approved
- **Context:** Five connected screens must share synchronized bag, coupon, address, and order state across refreshes and validate inputs safely.
- **Decision:**
  - **Routing:** `react-router-dom` (`/` Listing, `/bag` Bag, `/coupons` Coupons, `/checkout` Checkout, `/success` Success).
  - **State:** `zustand` with `persist` middleware for bag, active coupon, and order state.
  - **Validation:** `zod` for validating mocked data shapes, safe `localStorage` rehydration, coupon codes, delivery addresses, and mocked payment inputs (UPI ID, card fields, bank selection).

### ADR-004: Planned `client/src/` Folder Architecture
- **Status:** Approved
- **Decision:** Strict separation of UI, state, business logic, and data:
  - `src/app/`: App root, router wiring, global providers.
  - `src/pages/`: Five screen route components.
  - `src/components/`: Reusable UI primitives and domain components.
  - `src/store/`: Zustand store(s).
  - `src/data/`: Mocked catalog, coupons, addresses, and banks.
  - `src/services/`: Centralized pricing engine, coupon eligibility evaluator, and payment validators (pure TypeScript, no UI imports).
  - `src/hooks/`: Custom React hooks.
  - `src/types/`: Shared domain types and Zod schemas.
  - `src/utils/`: Pure formatting helpers (e.g., INR currency formatting).
  - `src/styles/`: Tailwind v4 stylesheet and design tokens.

### ADR-005: Testing & Quality Gate Scripts
- **Status:** Approved
- **Decision:** Use Vitest + Testing Library (`jsdom`), ESLint, and `tsc -b` wired via `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, and `npm run check` in `client/package.json`.

### ADR-006: Integer Paise Arithmetic & Percentage Coupon Rounding Contract
- **Status:** Approved
- **Context:** Floating-point rupee calculations risk precision drift across quantity updates, percentage coupons, free-delivery boundaries, and COD caps.
- **Decision:**
  1. **Internal Representation:** All monetary values (MRP, selling price, line totals, discounts, delivery fee, minimum order thresholds, coupon caps, and final payable) are stored and computed in **integer paise** (`₹1 = 100 paise`).
  2. **Merchandise Totals:**
     - `totalMrpPaise = sum(item.mrpPaise * item.quantity)`
     - `sellingSubtotalPaise = sum(item.pricePaise * item.quantity)`
     - `productDiscountPaise = totalMrpPaise - sellingSubtotalPaise`
  3. **Percentage Coupon Rounding Rule:**
     - Compute raw discount in paise using standard half-up rounding to the nearest integer paise:
       `rawDiscountPaise = Math.round((sellingSubtotalPaise * percentage) / 100)`
     - Apply maximum cap (if defined on the coupon):
       `cappedDiscountPaise = maxDiscountPaise !== undefined ? Math.min(rawDiscountPaise, maxDiscountPaise) : rawDiscountPaise`
     - Clamp to merchandise subtotal so coupon discount never exceeds `sellingSubtotalPaise` and never creates a negative payable amount:
       `couponDiscountPaise = Math.max(0, Math.min(cappedDiscountPaise, sellingSubtotalPaise))`
  4. **Flat Coupon Clamping Rule:**
     - `couponDiscountPaise = Math.max(0, Math.min(flatDiscountPaise, sellingSubtotalPaise))`
  5. **Formatting:** Convert integer paise to rupees at the UI boundary via `Intl.NumberFormat('en-IN')`, omitting `.00` when `paise % 100 === 0` and showing two decimals when fractional paise exist.

---

## Approved Product & Design Decisions

### DEC-001: Store Merchandise Vertical
- **Status:** Approved
- **Decision:** Store vertical is **premium desk essentials, stationery, workspace organization, and everyday carry** under the **FORME.** brand.

### DEC-002: Visual Identity, Palette & Typography
- **Status:** Approved
- **Decision:** Premium editorial warm minimalism.
  - **Colors:** Background `#F7F5F0`, Surface `#FFFFFF`, Text `#24231F`, Accent `#C65D3B`, Secondary `#858176`, Border `#E7E3DA`.
  - **Typography:** `DM Sans` for interface text and a refined serif for editorial headings.
  - **Restraint:** Avoid generic ecommerce templates, excessive gradients, glassmorphism, and decorative clutter.

### DEC-003: Pricing, Delivery, Coupon & COD Business Rules
- **Status:** Approved
- **Decision:**
  - **Free Delivery Threshold:** Free delivery applies when merchandise `sellingSubtotalPaise` **before** coupon discount is strictly greater than `₹999` (`> 99900` paise). Otherwise, delivery fee is `₹49` (`4900` paise) when the bag is non-empty (`0` paise when bag is empty).
  - **Coupon Minimum Order Threshold:** Evaluated against merchandise `sellingSubtotalPaise` **before** coupon discount (`sellingSubtotalPaise >= coupon.minOrderPaise`).
  - **Single Coupon Rule:** Exactly one coupon may be active at a time.
  - **Final Payable Formula:**
    `finalPayablePaise = sellingSubtotalPaise - couponDiscountPaise + deliveryFeePaise`
  - **Non-Negative Guarantee:** Coupon discounts are clamped to `sellingSubtotalPaise` and must never produce negative payable amounts.
  - **COD Eligibility:** Evaluated on `finalPayablePaise`; Cash on Delivery is available **only** when `finalPayablePaise < 500000` (strictly below `₹5,000`).

### DEC-004: Nice-to-Haves Prioritization & Deferral
- **Status:** Approved
- **Decision:** All nice-to-have features are deferred until every assignment must-have passes verification. Once must-haves are complete, implement in this priority order:
  1. Best offer highlight (Screen 03)
  2. Wishlist (Screen 01 / 02)
  3. Undo removal (Screen 02)
  4. Masked mock saved cards (Screen 04)
  5. Receipt download (Screen 05)

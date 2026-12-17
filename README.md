# FORME. - Quickeee Engineering Assignment

**FORME.** is a premium, responsive ecommerce storefront for desk essentials, stationery, and workspace accessories. It provides product discovery, a persistent bag, coupon validation, dynamic pricing, and a simulated multi-method checkout across five screens (**Product Listing → Bag → Coupons → Checkout & Payment → Order Confirmation**), built for the Quickeee Software Development Intern Engineering Assignment.

---

## Stack Choice

- **UI & Build:** React 19, TypeScript (strict mode), Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with warm minimalist design tokens (`#F7F5F0`, `#FFFFFF`, `#24231F`, `#C65D3B`, `#858176`, `#E7E3DA`) and `Newsreader` + `DM Sans` typography
- **Routing:** React Router (`react-router-dom`) across `/`, `/bag`, `/coupons`, `/checkout`, and `/success`
- **State & Persistence:** Zustand with versioned `localStorage` persistence (`forme-bag:v1`)
- **Validation:** Zod schemas for catalog data, coupons, delivery addresses, and order snapshots
- **Testing:** Vitest + Testing Library (`jsdom`)
- **Backend (`server/`):** Intentionally client-only with mocked datasets and simulated payment flows (documented in `server/README.md`)

---

## Project Structure

```text
quickeee/
├── client/
│   ├── public/images/         # Local verified hero & product photography
│   └── src/
│       ├── app/               # Router & route constants
│       ├── pages/             # Five screen pages (Listing, Bag, Coupons, Checkout, Success)
│       ├── components/        # Layout, listing, bag, coupon & checkout components
│       ├── data/              # Mocked products (16), categories (4), coupons (7), address/banks
│       ├── services/          # Centralized integer-paise pricing, catalog, coupon & mock payment logic
│       ├── store/             # Persisted Zustand bag + order snapshot store
│       ├── types/             # Zod schemas & inferred TypeScript types
│       ├── utils/             # Indian Rupee (INR) formatting helpers
│       └── styles/            # Tailwind CSS v4 tokens & motion defaults
├── docs/                      # Assignment brief, design system, ADRs & planning docs
└── server/                    # Preserved boundary README (no backend per brief)
```

---

## Setup & Local Commands

Run all commands from `client/`:

```bash
cd client
npm install
```

| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run typecheck` | Run strict TypeScript type checks (`tsc -b`) |
| `npm run lint` | Run ESLint across all TypeScript/React files |
| `npm run test` | Run Vitest unit and integration test suite |
| `npm run build` | Typecheck and build production bundle to `client/dist/` |
| `npm run preview` | Preview the built production app locally |
| `npm run check` | Run `typecheck`, `lint`, `test`, and `build` sequentially |

---

## Implemented Business & Security Rules

- **Integer Paise Arithmetic:** All prices, discounts, thresholds, and totals are computed in integer paise (`₹1 = 100 paise`).
- **Delivery Threshold:** Free delivery when merchandise selling subtotal before coupon discount is strictly greater than `₹999`; `₹49` otherwise.
- **Coupons:** Single active coupon at a time; minimum order evaluated before coupon discount; automatic invalidation when bag quantity drops below threshold; `Math.round` integer-paise rounding with caps and non-negative clamping.
- **Payments & Privacy:** Simulated local checkout supporting UPI (including `fail@upi` decline simulation), Card (Luhn, 4-digit grouping, Visa/Mastercard/RuPay detection), Netbanking, and Cash on Delivery (available strictly below `₹5,000` final payable). Sensitive card numbers, CVVs, expiries, and UPI IDs are never persisted to `localStorage` or included in `OrderSnapshot`.

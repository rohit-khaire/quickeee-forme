# FORME. — Design System

> **Status:** Approved (`DEC-001`, `DEC-002`). Implementation of tokens in `client/src/styles/index.css` and typography loading will occur when Screen 01 (Product Listing) begins; `client/src/styles/index.css` currently retains initialization placeholders.

## 1. Brand & Aesthetic Principles

- **Store Name:** `FORME.`
- **Store Vertical (`DEC-001`):** Premium desk essentials, stationery, workspace organization, and everyday carry.
- **Visual Direction (`DEC-002`):** Premium editorial warm minimalism — calm, considered tactile hierarchy across the 5-screen flow (`Product Listing` → `Bag` → `Coupons` → `Checkout & Payment` → `Payment Success`).
- **Explicit Guardrails:**
  - Works responsively from `360px` mobile to `1440px` desktop.
  - Avoid generic ecommerce templates, generic SaaS dashboard layouts, excessive gradients, glassmorphism, and decorative clutter.
  - Restrained, purposeful motion answering user actions (respecting `prefers-reduced-motion`).
  - Readable line lengths (`< 80ch`), crisp typographic scale, and plain, active UI copy.
  - Mandatory persistent footer at the bottom of every screen: `Made with ❤️ by Rohit`.

## 2. Approved Color Tokens (`DEC-002`)

| Token | Hex Value | Role | Usage Notes |
| :--- | :--- | :--- | :--- |
| `--color-canvas` | `#F7F5F0` | Primary background | Warm paper canvas across all screens |
| `--color-surface` | `#FFFFFF` | Elevated surfaces | Product cards, sheets, order summary rail, checkout panels |
| `--color-ink` | `#24231F` | Primary text & strong strokes | Headlines, body text, prices, primary focus rings |
| `--color-accent` | `#C65D3B` | Brand accent | Key callouts, active indicators, primary editorial emphasis |
| `--color-muted` | `#858176` | Secondary / supporting text | Meta labels, struck-through MRP, secondary captions (verify WCAG AA contrast on small text; pair with `#24231F` where needed) |
| `--color-border` | `#E7E3DA` | Hairlines & structural dividers | Card rules, section dividers, table/breakdown lines |

> **Current Implementation Note:** `client/src/styles/index.css` currently contains neutral initialization placeholders and has not yet been updated to the `#F7F5F0` / `#24231F` / `#C65D3B` tokens above.

## 3. Approved Typography (`DEC-002`)

| Role | Font Family | Usage |
| :--- | :--- | :--- |
| Interface & Body (`--font-sans`) | `DM Sans` (with system sans fallback) | Navigation, controls, form inputs, descriptions, price figures (`tabular-nums`) |
| Editorial Headings (`--font-serif`) | Refined serif typeface (e.g., `Cormorant Garamond` or `Newsreader`) | Display titles, screen headings, editorial product storytelling |

- **Currency Formatting:** All monetary values rendered in Indian numbering (`₹1,299`, `₹12,499`) with `font-variant-numeric: tabular-nums` in totals and price breakdowns.

## 4. Layout & Breakpoints

- **Mobile Baseline (`360px`):** Single-column editorial flow, touch-friendly controls, sticky bottom order summary bar on Checkout.
- **Desktop (`1440px` max container):** Multi-column product listing grid and split two-column layout on Bag and Checkout (items/forms left, persistent summary rail right).
- **Spacing Scale:** Tailwind CSS v4 `4px` base unit (`gap-4`, `gap-6`, `p-4`, `py-8`) with generous editorial whitespace.

## 5. Accessibility & Interaction Baseline

- Visible `:focus-visible` ring (`2px solid #24231F`, `2px` offset).
- Minimum `44px × 44px` tap targets for interactive controls on touch viewports.
- Semantic `<label>` associations, `aria-live` status updates for bag/coupon changes, and keyboard-navigable variant selectors and payment tabs.
- Explicit `loading`, `empty`, `error`, and `success` states across the flow.

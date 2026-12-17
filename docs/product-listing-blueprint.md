# FORME. — Screen 01: Product Listing Blueprint

> **Milestone:** 1A (Design & Planning Only — No Implementation)  
> **Scope:** Screen 01 (`/` — Product Listing) per [Quickeee Engineering Assignment.pdf](./Quickeee%20Engineering%20Assignment.pdf) (Page 2), [design-system.md](./design-system.md), and [decisions.md](./decisions.md).

---

## 1. Visual & Editorial Experience Direction

Guided by `DEC-002` (**premium editorial warm minimalism**):
- **Palette:** Warm ivory canvas (`#F7F5F0`), crisp paper-white surfaces (`#FFFFFF`), deep charcoal ink (`#24231F`), terracotta accent (`#C65D3B`), warm stone muted text (`#858176`), and hairline borders (`#E7E3DA`).
- **Typography:** `DM Sans` for navigation, filters, card metadata, and `tabular-nums` pricing; refined serif (`Newsreader` or `Cormorant Garamond` — see §8 Ambiguities) for the hero headline, collection heading, and brand mark treatment.
- **Restraint:** Zero glassmorphism, zero gradient washes, zero floating card drop-shadows (`box-shadow` avoided in favor of `#E7E3DA` 1px borders and clean whitespace). Terracotta (`#C65D3B`) is reserved strictly for high-signal moments: active discount/threshold cues, active filter states, and primary interactive focus/badges.

---

## 2. Page Section Architecture (Top to Bottom)

1. **Slim Announcement Strip**
   - Full-width `#24231F` strip with `#F7F5F0` text (`32px–36px` height).
   - Concise single-line shipping rule message directly reflecting `DEC-003`: `"Complimentary delivery on orders above ₹999 · ₹49 flat delivery below ₹999"`.
   - When the user already has items in the bag below threshold, can optionally reflect live remaining amount (e.g., `"Add ₹X more for free delivery"`), keeping business copy unified across Screen 01 and Screen 02.

2. **Editorial Navigation Bar**
   - Sticky top bar (`#F7F5F0/95` solid/near-opaque backdrop with `#E7E3DA` bottom border, no heavy blur/glassmorphism).
   - **Left:** `FORME.` wordmark linking to `/` (resets active category/search if clicked from filtered view or scrolls to top).
   - **Center (Desktop `lg+`):** Direct category filter links (`All`, `Desk Essentials`, `Stationery`, `Workspace`, `Everyday Carry`) with subtle active underline in `#C65D3B`.
   - **Right:**
     - Search control: compact inline search input on `md+` (`>= 768px`), expanding/toggling cleanly on `< 768px` mobile so the `360px` header never wraps or overflows.
     - Bag trigger (`<Link to="/bag">`): shopping bag icon + `"Bag"` label (on `sm+`) + live item count pill (`tabular-nums`, terracotta `#C65D3B` fill when `count > 0`, muted outline when `0`).

3. **Compact Editorial Hero**
   - Designed to stay compact (`~280px–380px` vertical height on desktop, stacked on mobile) so the first row of products sits above or right at the fold.
   - Asymmetric two-column split on `md+`:
     - **Left column:** Short editorial serif headline (e.g., *"Objects shaped for quiet focus."*) + 1–2 line plain description of the workspace & everyday carry collection + primary CTA (`"Browse collection"` smooth-scrolling to `#catalog` or jumping to featured category).
     - **Right column:** Warm daylight workspace lifestyle photograph (`4:3` or `16:10` aspect ratio, `1px solid #E7E3DA` frame, zero overlay text clutter).

4. **Four Category Entry Points**
   - Compact 4-card horizontal strip (`2×2` on `360px` mobile, `4` columns on `md+`).
   - One card per approved category (`Desk Essentials`, `Stationery`, `Workspace Organization`, `Everyday Carry`), showing a clean thumbnail photograph, category title, and live SKU count (e.g., `4 objects`).
   - Clicking a category card activates that category filter and scrolls gently to the collection toolbar; clicking the active category again (or `"All"`) clears the category filter.

5. **Product Collection Header, Filters & Sorting Toolbar**
   - **Left:** Collection heading (`"The Collection"` or active category title in refined serif) + live filtered count (`"Showing 16 of 16 objects"` / `"Showing 4 objects"`).
   - **Controls row:**
     - **Category Filter Pills:** `All` + 4 categories (horizontally scrollable on `360px` without page overflow, keyboard-navigable).
     - **Sort Selector (`<select>` with explicit `<label>`):**
       - `Featured` (default editorial order)
       - `Price: Low to High`
       - `Price: High to Low`
       - `Discount: High to Low`
     - **Active Filter Clear Action:** Appears inline (`"Reset filters"`) whenever search query or category filter is active.

6. **Responsive Product Grid & Product Cards**
   - **Grid Breakpoints:**
     - `360px – 639px` (mobile): **2 columns** (`grid-cols-2`, `gap-3` / `12px` gutter)
     - `640px – 1023px` (tablet): **3 columns** (`sm:grid-cols-3`, `gap-5`)
     - `1024px – 1440px+` (wide desktop): **4 columns** (`lg:grid-cols-4`, `gap-6`, `max-w-[1440px]` centered container)
   - **Product Card Anatomy (`ProductCard`):**
     - **Image Frame:** `4:5` portrait or `1:1` square ratio (`bg-[#FFFFFF]`, `border border-[#E7E3DA]`, subtle `scale-[1.02]` on hover only under `prefers-reduced-motion: no-preference`). Top-left or inline understated discount badge (`25% OFF` in `#C65D3B` or `#24231F` text).
     - **Metadata:** Brand label (`FORME. Studio`, etc., small muted `#858176` sentence-case), Product Name (`#24231F`, 2-line clamp max so rows align cleanly).
     - **Pricing Row (`tabular-nums`):**
       - Selling price formatted in INR (`₹1,799`)
       - Struck-through MRP (`₹2,400` in `#858176`)
       - Discount percentage (`25% off` in `#C65D3B`)
     - **Variant Selection & Add-to-Bag Interaction:**
       - Inline variant selector directly on the card: compact tactile pills/swatches for the item's variants (e.g., color swatch dot or size label; selected variant highlighted with `#24231F` border). Defaults to the first available variant so users can either pick a variant and tap `"Add to bag"` in one flow, or inspect the selected variant label before adding.
       - On `360px` 2-column mobile cards, variant chips wrap neatly or show a compact `<select>` / pill row with minimum `40px–44px` accessible touch area for the primary `"Add to bag"` button.
       - **Instant Feedback:** Clicking `"Add to bag"` updates the Zustand bag store immediately, increments the header bag count (`aria-live="polite"`), and briefly confirms on the button (`"Added ✓"` for ~1.2s) or exposes quick quantity/in-bag indicator without blocking rapid multi-item browsing.

7. **Loading & Empty States**
   - **Loading State:** Structural skeleton grid matching the exact `2 / 3 / 4`-column layout (`#E7E3DA` / `#EFECE6` pulse-free or subtle shimmer placeholders for image, 2 text lines, price row, and CTA button) so layout shift (CLS) is zero.
   - **Empty State:** Triggered when search query + category filter yield `0` products (and tested as an explicit state). Plain, helpful copy: *"No objects match your current search or filter."* with a single primary action button `"Reset filters"` restoring all 16 products.

8. **Persistent Footer**
   - Full-width `#E7E3DA` top hairline, `#F7F5F0` background.
   - Clean 1-row footer with `FORME.` note and the mandatory always-visible text: **`Made with ❤️ by Rohit`**.

---

## 3. Proposed Responsive Wireframe & Component Hierarchy

```text
Mobile (360px)                         Desktop (1280px–1440px)
┌───────────────────────────┐          ┌──────────────────────────────────────────────────┐
│ Free delivery above ₹999  │          │ Complimentary delivery above ₹999 · ₹49 below    │
├───────────────────────────┤          ├──────────────────────────────────────────────────┤
│ FORME.      [🔍] [Bag(2)] │          │ FORME.   Desk · Stationery · Workspace · Carry   │
├───────────────────────────┤          │                            [Search...] [Bag (2)] │
│ [   Editorial Photo     ] │          ├────────────────────────┬─────────────────────────┤
│ Objects shaped for focus. │          │ Objects shaped for     │ [  Editorial Workspace  ]│
│ [ Browse collection ]     │          │ quiet focus.           │ [     Photography       ]│
├─────────────┬─────────────┤          │ [ Browse collection ]  │                         │
│ Desk Ess.   │ Stationery  │          ├───────────┬────────────┼───────────┬─────────────┤
├─────────────┼─────────────┤          │ Desk Ess. │ Stationery │ Workspace │ Everyday    │
│ Workspace   │ Carry       │          ├───────────┴────────────┴───────────┴─────────────┤
├───────────────────────────┤          │ The Collection (16)        [Sort: Featured ▾]    │
│ The Collection (16)       │          │ [All] [Desk] [Stationery] [Workspace] [Carry]    │
│ [All][Desk][Stat...][▾]   │          ├───────────┬────────────┬───────────┬─────────────┤
├─────────────┬─────────────┤          │ [ Card 1 ]│ [ Card 2 ] │ [ Card 3 ]│ [ Card 4 ]  │
│ [ Card 1 ]  │ [ Card 2 ]  │          │ [ Card 5 ]│ [ Card 6 ] │ [ Card 7 ]│ [ Card 8 ]  │
├─────────────┼─────────────┤          └───────────┴────────────┴───────────┴─────────────┤
│ Made with ❤️ by Rohit     │          │ FORME.                       Made with ❤️ by Rohit│
└───────────────────────────┘          └──────────────────────────────────────────────────┘
```

### Component Hierarchy (`client/src/`)

- `src/pages/ProductListingPage.tsx` (Screen 01 container; composes layout, derives filtered/sorted products during render — no redundant `useEffect` state)
  - `src/components/layout/StoreLayout.tsx` (shared page shell across screens)
    - `src/components/layout/AnnouncementBar.tsx`
    - `src/components/layout/SiteHeader.tsx` (brand, desktop category links, responsive search input/toggle, live Bag count link)
    - `src/components/layout/SiteFooter.tsx` (`Made with ❤️ by Rohit`)
  - `src/components/listing/EditorialHero.tsx`
  - `src/components/listing/CategoryStrip.tsx`
  - `src/components/listing/CatalogToolbar.tsx` (collection heading, count, category pills, sort dropdown, active filter reset)
  - `src/components/listing/ProductGrid.tsx` (handles `loading` skeleton, `empty` state, and responsive `2/3/4` grid)
    - `src/components/listing/ProductCardSkeleton.tsx`
    - `src/components/listing/ProductCard.tsx`
      - `src/components/listing/VariantSelector.tsx`
  - `src/services/catalogService.ts` (pure filter, search, sort, and discount % derivation functions)
  - `src/utils/currency.ts` (`formatInrFromPaise(paise)`)
  - `src/store/useBagStore.ts` (Zustand + `persist` with versioned key e.g. `forme-bag:v1` and Zod rehydration guard)

---

## 4. Product Data Schema Proposal (`src/types/catalog.ts`)

Using Zod for runtime validation + inferred TypeScript strict types:

```ts
import { z } from 'zod'

export const CategoryIdSchema = z.enum([
  'desk-essentials',
  'stationery',
  'workspace-organization',
  'everyday-carry',
])

export const ProductVariantSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),          // e.g. "Medium (70×35 cm) — Oat"
  shortLabel: z.string().min(1),     // Compact label for 360px mobile chips, e.g. "Oat · M"
  swatchHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
})

export const ProductSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  category: CategoryIdSchema,
  brand: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  mrpPaise: z.number().int().positive(),
  sellingPricePaise: z.number().int().positive(),
  discountPercent: z.number().int().min(0).max(99),
  imageSrc: z.string().min(1),
  imageAlt: z.string().min(1),
  variants: z.array(ProductVariantSchema).min(1),
  featuredRank: z.number().int().positive(),
})
```

**Schema Integrity Rules:**
- `sellingPricePaise <= mrpPaise` enforced via `.refine()`.
- `discountPercent` equals `Math.round(((mrpPaise - sellingPricePaise) * 100) / mrpPaise)` so card badges and discount sorting are strictly consistent.
- Product-level pricing (`mrpPaise`, `sellingPricePaise`) is uniform across variants of the same SKU so variant changes on Screen 01 and Screen 02 never cause unexpected card price jumps.

---

## 5. Interaction Specifications

| Interaction | Behavior & Edge Cases |
| :--- | :--- |
| **Search** | Case-insensitive substring match across `name`, `brand`, `description`, and `category` label. Trims whitespace. Clearing input (`X` button or `Escape`) restores results immediately. Derived in render (or via `useDeferredValue` if needed). |
| **Category Filtering** | Clicking a header category link, category entry card, or toolbar pill sets `activeCategory`. Clicking `"All"` or re-clicking the active category clears it. Category filter composes with search and sort (`AND` logic). |
| **Sort: Price Asc / Desc** | Sorts by `sellingPricePaise` ascending (`₹499` → `₹5,199`) or descending (`₹5,199` → `₹499`), breaking ties deterministically by `featuredRank`. |
| **Sort: Discount** | Sorts by `discountPercent` descending (`30%` → `18%`), breaking ties by absolute rupee savings (`mrpPaise - sellingPricePaise`) descending, then `featuredRank`. |
| **Variant Selection** | Each card tracks `selectedVariantId` initialized to `variants[0].id`. Selecting another variant updates the active visual state and `aria-pressed="true"` on that chip. |
| **Add to Bag** | Calls `bagStore.addItem({ productId, variantId, quantity: 1 })`. If the same `(productId, variantId)` already exists in the bag, increments its quantity cleanly. Different variants of the same product remain distinct bag line items. |
| **Live Bag Count** | Header Bag button subscribes to total quantity (`sum(item.quantity)`) via a Zustand selector and updates instantaneously on add/change/remove across all screens. |
| **Loading State** | Displays `ProductCardSkeleton` grid (`8` cards on desktop, `4` on mobile) while loading. Trigger mechanism (initial hydration shimmer vs. toggleable preview) is flagged in §8 for confirmation. |
| **Empty State** | When filtered/searched count is `0`, renders a clean centered editorial message with `"Reset filters"` CTA that clears both `searchQuery` and `activeCategory`. |

---

## 6. Acceptance Criteria Mapped to Assignment Page 2

| Assignment Page 2 Requirement | Status in Blueprint | Blueprint Section |
| :--- | :--- | :--- |
| **At least 12 products** | Exceeded cleanly with **16 products** across 4 categories (4 each) | [catalogue-plan.md](./catalogue-plan.md) §2 |
| **Each card shows image, brand, name, price, MRP struck through, discount %** | Covered in `ProductCard` with `tabular-nums` INR formatting | §2.6, §4 |
| **Sort by price (both ways) and discount** | `Price: Low to High`, `Price: High to Low`, `Discount: High to Low` + `Featured` | §2.5, §5 |
| **At least one filter (category, variant or price)** | Category filter across 4 categories (entry cards, header links, toolbar pills) + Search | §2.2, §2.4, §2.5 |
| **Add to bag with a variant choice (sheet, popover, or on the card)** | Inline variant pills on card + variant-aware `"Add to bag"` CTA | §2.6, §5 |
| **Bag icon in the header with a live item count** | Persistent sticky header Bag CTA with live total quantity badge | §2.2, §5 |
| **Loading and empty states** | Skeleton grid loading state + zero-results empty state with `"Reset filters"` | §2.7, §5 |
| **Responsive from 360px phone to 1440px desktop** | 2 cols (`360px`), 3 cols (`640px+`), 4 cols (`1024px–1440px+`) | §2.6, §3 |
| **Money in Indian format everywhere (`₹1,299`, `₹12,499`)** | Integer paise → `Intl.NumberFormat('en-IN')` formatter | §4, [decisions.md](./decisions.md) |
| **Footer `"Made with ❤️ by Rohit"` always visible** | Rendered in `SiteFooter` across every route | §2.8 |

---

## 7. Major Design Decisions & Trade-Offs

1. **Inline Card Variant Chips vs. Bottom Sheet / Modal:**
   - *Decision:* Put compact variant chips directly on `ProductCard`.
   - *Trade-off:* Slightly taller card footer on `360px` 2-column mobile (mitigated via `shortLabel`), in exchange for **zero extra clicks/modals** to add an item to the bag.
2. **Uniform Product-Level Price Across Variants:**
   - *Decision:* `mrpPaise` and `sellingPricePaise` live on the `Product`, not per-variant.
   - *Trade-off:* Sizes/finishes share one price per SKU, keeping card price comparison and sorting deterministic and glitch-free.
3. **2-Column Grid at `360px` vs. 1-Column Feed:**
   - *Decision:* `2` columns on mobile (`gap-3`), `3` on tablet, `4` on desktop.
   - *Trade-off:* Cards at `360px` are `~160px` wide, requiring concise product names (`line-clamp-2`) and `shortLabel` variant chips, but shoppers see 4+ products per viewport instead of endless single-column scrolling.
4. **Search as Header Toggle on Mobile, Inline on Desktop:**
   - *Decision:* Keeps the `360px` header to a single clean row (`FORME.` + Search toggle + Bag count) without wrapping.

---

## 8. Open Ambiguities to Confirm Before Implementation

1. **Prior Product List Reference:** No pre-existing product list or prices existed in the workspace or current conversation, so 16 products (`₹499` to `₹5,199`) were proposed in [catalogue-plan.md](./catalogue-plan.md). Please confirm or adjust items/prices.
2. **Exact Editorial Serif Font (`DEC-002`):** `DEC-002` specifies *"a refined serif for editorial headings"*. Confirm preference between **`Newsreader`** (clean editorial screen serif) or **`Cormorant Garamond`** (higher-contrast luxury serif), and whether loading via Google Fonts `<link>` in `index.html` is approved (to avoid adding npm packages).
3. **Header Bag Badge Count:** Confirm whether the live bag count displays **total item quantity** (`sum(quantity)`, recommended) or unique line-item count.
4. **Free Delivery Copy at Exact `₹999` Boundary:** Since free delivery requires `sellingSubtotalPaise > 99900` (strictly above `₹999`), a `₹999` item (`frm-edc-03`) still incurs `₹49` delivery. Confirm whether the shortfall prompt reads `"Add ₹1 more for free delivery"` (minimum whole rupee to exceed `₹999`) or `"Spend over ₹999 for free delivery"`.
5. **Simulated Loading State Trigger:** Since catalog data is local JSON/TS, confirm whether Screen 01 should render a brief initial skeleton (`~300ms` on mount) or remain instant by default with a testable/previewable loading prop.

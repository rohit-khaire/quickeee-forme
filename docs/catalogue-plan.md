# FORME. — Catalogue & Photography Plan

> **Milestone:** 1A (Design & Planning Only — No Implementation)  
> **Store Vertical (`DEC-001`):** Premium desk essentials, stationery, workspace organization, and everyday carry.  
> **Currency Contract (`ADR-006`):** All internal monetary values stored in integer paise (`₹1 = 100 paise`).

---

## 1. Categories Overview (4 Entry Points)

| Category ID | Display Name | Tagline | Planned SKUs | Category Asset Path |
| :--- | :--- | :--- | :--- | :--- |
| `desk-essentials` | Desk Essentials | Anchors for daily work | 4 | `/images/categories/desk-essentials.jpg` |
| `stationery` | Stationery | Archival paper & brass tools | 4 | `/images/categories/stationery.jpg` |
| `workspace-organization` | Workspace Organization | Calm storage & cable order | 4 | `/images/categories/workspace-organization.jpg` |
| `everyday-carry` | Everyday Carry | Tactile sleeves & field pouches | 4 | `/images/categories/everyday-carry.jpg` |

---

## 2. Proposed 16-Product Catalogue

> **Note on Prior Product List:** No prior product list was present in the repository or current session history. Prices and SKUs below are intentionally calibrated to test every assignment threshold: sub-`₹999` items (`₹499–₹899`), exact `₹999` boundary (`frm-edc-03`), mid-range items (`₹1,299–₹2,699`), high-ticket items near/above `₹5,000` (`₹4,499` and `₹5,199` for COD testing), and discounts spanning `18%` to `30%`.

### Category 1: Desk Essentials (`desk-essentials`)

| ID | Brand | Name | Description | MRP (Paise) | Selling (Paise) | Display MRP / Price | Discount | Image Asset Path | Variants (`id` / `label` / `shortLabel`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `frm-dsk-01` | `FORME. Studio` | Merino Wool & Cork Desk Mat | Soft 3mm merino felt laminated to natural Portuguese cork for acoustic warmth and mouse glide. | `240000` | `179900` | `₹2,400` / `₹1,799` | `25%` | `/images/products/frm-dsk-01.jpg` | `oat-m`: Medium (70×35 cm) — Oat (`Oat · M`, `#E5DEC9`)<br>`charcoal-l`: Large (90×40 cm) — Charcoal (`Charcoal · L`, `#343330`)<br>`espresso-l`: Large (90×40 cm) — Espresso (`Espresso · L`, `#4F3D32`) |
| `frm-dsk-02` | `FORME. Studio` | Solid Walnut Monitor Riser | Hand-oiled solid walnut shelf with brushed steel legs that clears space for keyboards and notebooks underneath. | `580000` | `449900` | `₹5,800` / `₹4,499` | `22%` | `/images/products/frm-dsk-02.jpg` | `compact-52`: Compact (52 cm) (`52 cm`)<br>`wide-84`: Wide (84 cm) (`84 cm`) |
| `frm-dsk-03` | `FORME. Atelier` | Machined Brass Pen Rest | Weighted solid metal single-pen groove milled to develop a quiet patina over years of desk use. | `95000` | `74900` | `₹950` / `₹749` | `21%` | `/images/products/frm-dsk-03.jpg` | `raw-brass`: Raw Brass (`Brass`, `#B89758`)<br>`gunmetal`: Brushed Gunmetal (`Gunmetal`, `#4A4A48`) |
| `frm-dsk-04` | `FORME. Studio` | Travertine Catchall Tray | Honed natural stone tray sized for earbuds, pocket keys, and daily desk clips with cork underside pads. | `160000` | `129900` | `₹1,600` / `₹1,299` | `19%` | `/images/products/frm-dsk-04.jpg` | `warm-ivory`: Warm Ivory (`Ivory`, `#EAE4D7`)<br>`sandstone`: Sandstone (`Sand`, `#CFC2AE`) |

### Category 2: Stationery (`stationery`)

| ID | Brand | Name | Description | MRP (Paise) | Selling (Paise) | Display MRP / Price | Discount | Image Asset Path | Variants (`id` / `label` / `shortLabel`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `frm-stn-01` | `FORME. Paper` | Linen-Bound Lay-Flat Notebook (120 GSM) | Thread-sewn 192-page fountain-pen-friendly ivory stock bound in tactile bookcloth. | `79900` | `59900` | `₹799` / `₹599` | `25%` | `/images/products/frm-stn-01.jpg` | `dot-ecru`: Dot Grid — Ecru (`Dot · Ecru`, `#EDE8DC`)<br>`ruled-terra`: Ruled — Terracotta (`Ruled · Terra`, `#C65D3B`)<br>`blank-charcoal`: Blank — Charcoal (`Blank · Ink`, `#2B2A26`) |
| `frm-stn-02` | `FORME. Atelier` | Weighted Anodized Rollerball Pen | Balanced aluminum-core barrel accepting standard ceramic refills for effortless long-form notes. | `199900` | `149900` | `₹1,999` / `₹1,499` | `25%` | `/images/products/frm-stn-02.jpg` | `matte-ink`: Matte Ink (`Ink`, `#24231F`)<br>`warm-olive`: Warm Olive (`Olive`, `#6E7058`)<br>`brushed-brass`: Brushed Brass (`Brass`, `#B89758`) |
| `frm-stn-03` | `FORME. Paper` | Archival Weekly Desk Pad (52 Sheets) | Tear-off landscape planner printed on uncoated 100 GSM paper for structured weekly priorities. | `65000` | `49900` | `₹650` / `₹499` | `23%` | `/images/products/frm-stn-03.jpg` | `a4-landscape`: A4 Landscape (`A4`)<br>`b5-compact`: B5 Compact (`B5`) |
| `frm-stn-04` | `FORME. Atelier` | Architectural Brass Scale Ruler | Precision-etched flat metal straightedge with millimeter graduations and chamfered non-slip edge. | `110000` | `89900` | `₹1,100` / `₹899` | `18%` | `/images/products/frm-stn-04.jpg` | `metric-15`: Metric 15 cm (`15 cm`)<br>`metric-30`: Metric 30 cm (`30 cm`) |

### Category 3: Workspace Organization (`workspace-organization`)

| ID | Brand | Name | Description | MRP (Paise) | Selling (Paise) | Display MRP / Price | Discount | Image Asset Path | Variants (`id` / `label` / `shortLabel`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `frm-org-01` | `FORME. Studio` | Modular Steel Valet & Pen Caddy | Powder-coated folded steel organizer with movable divider for notebooks, glasses, and pens. | `220000` | `154000` | `₹2,200` / `₹1,540` | `30%` | `/images/products/frm-org-01.jpg` | `chalk`: Chalk White (`Chalk`, `#F5F3EE`)<br>`deep-ink`: Deep Ink (`Ink`, `#24231F`)<br>`terracotta`: Terracotta (`Terra`, `#C65D3B`) |
| `frm-org-02` | `FORME. Studio` | Magnetic Leather Cable Anchor Trio | Weighted leather-wrapped cord anchors that keep USB-C and MagSafe leads within reach on any surface. | `120000` | `84000` | `₹1,200` / `₹840` | `30%` | `/images/products/frm-org-02.jpg` | `saddle-tan`: Saddle Tan (`Tan`, `#A87148`)<br>`espresso`: Espresso (`Espresso`, `#4F3D32`)<br>`obsidian`: Obsidian (`Black`, `#22211E`) |
| `frm-org-03` | `FORME. Studio` | Under-Desk Felt Cable Management Tray | Acoustic PET felt cradle with tool-free desk clamps to conceal power bricks and surplus cords. | `320000` | `229900` | `₹3,200` / `₹2,299` | `28%` | `/images/products/frm-org-03.jpg` | `std-60`: Standard (60 cm) (`60 cm`)<br>`ext-90`: Extended (90 cm) (`90 cm`) |
| `frm-org-04` | `FORME. Paper` | Accordion Linen Document Folio | Six-pocket structured A4 organizer with elastic strap closure for contracts, sketches, and receipts. | `180000` | `139900` | `₹1,800` / `₹1,399` | `22%` | `/images/products/frm-org-04.jpg` | `oatmeal`: Oatmeal Linen (`Oatmeal`, `#DFD7C8`)<br>`slate`: Slate Grey (`Slate`, `#6B6D6E`) |

### Category 4: Everyday Carry (`everyday-carry`)

| ID | Brand | Name | Description | MRP (Paise) | Selling (Paise) | Display MRP / Price | Discount | Image Asset Path | Variants (`id` / `label` / `shortLabel`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `frm-edc-01` | `FORME. Carry` | Waxed Canvas Tech & Cable Pouch | Water-resistant 14 oz dry-waxed canvas pouch with internal elastic loops for chargers and SSDs. | `210000` | `159900` | `₹2,100` / `₹1,599` | `24%` | `/images/products/frm-edc-01.jpg` | `field-olive`: Field Olive (`Olive`, `#62664E`)<br>`warm-sand`: Warm Sand (`Sand`, `#D2C5AE`)<br>`charcoal`: Charcoal (`Charcoal`, `#343330`) |
| `frm-edc-02` | `FORME. Carry` | Merino Felt Laptop Sleeve | Thick protective wool sleeve with vegetable-tanned leather tab and soft micro-suede pocket. | `360000` | `269900` | `₹3,600` / `₹2,699` | `25%` | `/images/products/frm-edc-02.jpg` | `14-heather`: 14-inch — Heather Grey (`14" · Grey`, `#9A9891`)<br>`16-heather`: 16-inch — Heather Grey (`16" · Grey`, `#9A9891`)<br>`14-espresso`: 14-inch — Espresso (`14" · Espresso`, `#4F3D32`) |
| `frm-edc-03` | `FORME. Carry` | Vegetable-Tanned Key & Brass Ring Organizer | Quiet folded leather key wrap paired with a solid brass screw-lock shackle. | `125000` | `99900` | `₹1,250` / `₹999` | `20%` | `/images/products/frm-edc-03.jpg` | `cognac`: Cognac (`Cognac`, `#9E5B34`)<br>`black`: Black (`Black`, `#24231F`) |
| `frm-edc-04` | `FORME. Carry` | Structured Waxed Canvas Work Tote (18L) | Self-standing everyday commuter tote with padded 16-inch laptop divider and bridle leather handles. | `640000` | `519900` | `₹6,400` / `₹5,199` | `19%` | `/images/products/frm-edc-04.jpg` | `natural`: Natural Canvas (`Natural`, `#E6DEC8`)<br>`charcoal`: Deep Charcoal (`Charcoal`, `#2E2D2A`) |

---

## 3. Photography Direction

- **Visual Mood:** Soft natural window daylight, warm neutral stone/oak/linen surfaces matching `#F7F5F0` and `#E7E3DA`, shallow depth of field, matte tactile textures (wool felt, walnut, brushed brass, uncoated paper, waxed canvas).
- **Avoid:** Harsh neon studio lighting, pure white e-commerce cutouts with floating drop shadows, stock office scenes with cluttered cables or logos.
- **Framing & Ratios:**
  - **Hero Banner (`hero-workspace.jpg`):** Horizontal (`16:10` / `4:3`, minimum `1600px` wide) — calm minimalist wooden desk setup with notebook, pen, and warm morning shadow.
  - **4 Category Entry Cards:** Square/landscape (`4:3`, minimum `800px` wide) — cohesive still-life compositions representing each category.
  - **16 Product Cards:** Portrait (`4:5`, minimum `800×1000px` or `900px` on short edge) — clean centered/editorial product framing with breathable margins so `object-cover` crops never clip edges on `360px` or `1440px`.

---

## 4. Image Asset Acquisition Plan (Verified Local Storage)

No external image URLs have been invented or assumed during Milestone 1A. All assets will be sourced from **Unsplash / Pexels** (free commercial/editorial license) and stored locally under `client/public/images/` so the app works reliably offline and during Vercel/Netlify builds without hotlink failures.

### Required Asset Inventory (21 Files Total)
- `client/public/images/hero/hero-workspace.jpg` (1 file)
- `client/public/images/categories/{desk-essentials,stationery,workspace-organization,everyday-carry}.jpg` (4 files)
- `client/public/images/products/frm-{dsk,stn,org,edc}-{01..04}.jpg` (16 files)

### Step-by-Step Verification Workflow (To Execute Before/During Screen 01 Implementation)
1. **Search & Select:** Query Unsplash / Pexels for each subject matching our warm minimalist palette and aspect ratio (`4:3` for hero/categories, `4:5` or adaptable framing for products).
2. **Verify Source URL & License:** Confirm HTTP `200`, valid image MIME type (`image/jpeg` / `image/webp`), and Unsplash/Pexels attribution/license notes in a local manifest (`docs/image-credits.md` or comments in data).
3. **Download Locally & Optimize:** Save verified assets into `client/public/images/...` sized appropriately (e.g., `w=1600` for hero, `w=900` for categories/products, `< 200 KB` each) for fast loading on mobile networks.
4. **Visual & Build Verification:** Inspect dimensions/aspect ratios, verify zero broken `404` paths in dev/preview, and confirm `vite build` serves every referenced `/images/...` path cleanly.

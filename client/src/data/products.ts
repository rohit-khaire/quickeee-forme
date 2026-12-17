import { z } from 'zod'
import { ProductSchema, type Product } from '../types/catalog.ts'

const rawProducts: Product[] = [
  {
    id: 'frm-dsk-01',
    slug: 'merino-wool-cork-desk-mat',
    category: 'desk-essentials',
    brand: 'FORME. Studio',
    name: 'Merino Wool & Cork Desk Mat',
    description:
      'Soft 3mm merino felt laminated to natural Portuguese cork for acoustic warmth and mouse glide.',
    mrpPaise: 240_000,
    sellingPricePaise: 179_900,
    discountPercent: 25,
    imageSrc: '/images/products/frm-dsk-01.jpg',
    imageAlt:
      'Oat merino wool felt and cork desk mat resting on a warm ivory stone desk surface',
    variants: [
      {
        id: 'oat-m',
        label: 'Medium (70×35 cm) — Oat',
        shortLabel: 'Oat · M',
        swatchHex: '#E5DEC9',
      },
      {
        id: 'charcoal-l',
        label: 'Large (90×40 cm) — Charcoal',
        shortLabel: 'Charcoal · L',
        swatchHex: '#343330',
      },
      {
        id: 'espresso-l',
        label: 'Large (90×40 cm) — Espresso',
        shortLabel: 'Espresso · L',
        swatchHex: '#4F3D32',
      },
    ],
    featuredRank: 1,
  },
  {
    id: 'frm-dsk-02',
    slug: 'solid-walnut-monitor-riser',
    category: 'desk-essentials',
    brand: 'FORME. Studio',
    name: 'Solid Walnut Monitor Riser',
    description:
      'Hand-oiled solid walnut shelf with brushed steel legs that clears space for keyboards and notebooks underneath.',
    mrpPaise: 580_000,
    sellingPricePaise: 449_900,
    discountPercent: 22,
    imageSrc: '/images/products/frm-dsk-02.jpg',
    imageAlt:
      'Solid dark walnut monitor riser with matte black steel legs on an ivory surface',
    variants: [
      {
        id: 'compact-52',
        label: 'Compact (52 cm)',
        shortLabel: '52 cm',
      },
      {
        id: 'wide-84',
        label: 'Wide (84 cm)',
        shortLabel: '84 cm',
      },
    ],
    featuredRank: 2,
  },
  {
    id: 'frm-dsk-03',
    slug: 'machined-brass-pen-rest',
    category: 'desk-essentials',
    brand: 'FORME. Atelier',
    name: 'Machined Brass Pen Rest',
    description:
      'Weighted solid metal single-pen groove milled to develop a quiet patina over years of desk use.',
    mrpPaise: 95_000,
    sellingPricePaise: 74_900,
    discountPercent: 21,
    imageSrc: '/images/products/frm-dsk-03.jpg',
    imageAlt:
      'Weighted solid raw brass single-pen rest with chamfered edges on limestone',
    variants: [
      {
        id: 'raw-brass',
        label: 'Raw Brass',
        shortLabel: 'Brass',
        swatchHex: '#B89758',
      },
      {
        id: 'gunmetal',
        label: 'Brushed Gunmetal',
        shortLabel: 'Gunmetal',
        swatchHex: '#4A4A48',
      },
    ],
    featuredRank: 3,
  },
  {
    id: 'frm-dsk-04',
    slug: 'travertine-catchall-tray',
    category: 'desk-essentials',
    brand: 'FORME. Studio',
    name: 'Travertine Catchall Tray',
    description:
      'Honed natural stone tray sized for earbuds, pocket keys, and daily desk clips with cork underside pads.',
    mrpPaise: 160_000,
    sellingPricePaise: 129_900,
    discountPercent: 19,
    imageSrc: '/images/products/frm-dsk-04.jpg',
    imageAlt:
      'Honed warm ivory natural travertine rectangular catchall tray on matte stone',
    variants: [
      {
        id: 'warm-ivory',
        label: 'Warm Ivory',
        shortLabel: 'Ivory',
        swatchHex: '#EAE4D7',
      },
      {
        id: 'sandstone',
        label: 'Sandstone',
        shortLabel: 'Sand',
        swatchHex: '#CFC2AE',
      },
    ],
    featuredRank: 4,
  },
  {
    id: 'frm-stn-01',
    slug: 'linen-bound-lay-flat-notebook',
    category: 'stationery',
    brand: 'FORME. Paper',
    name: 'Linen-Bound Lay-Flat Notebook (120 GSM)',
    description:
      'Thread-sewn 192-page fountain-pen-friendly ivory stock bound in tactile bookcloth.',
    mrpPaise: 79_900,
    sellingPricePaise: 59_900,
    discountPercent: 25,
    imageSrc: '/images/products/frm-stn-01.jpg',
    imageAlt:
      'Open ecru woven linen hardcover lay-flat notebook with thick ivory pages',
    variants: [
      {
        id: 'dot-ecru',
        label: 'Dot Grid — Ecru',
        shortLabel: 'Dot · Ecru',
        swatchHex: '#EDE8DC',
      },
      {
        id: 'ruled-terra',
        label: 'Ruled — Terracotta',
        shortLabel: 'Ruled · Terra',
        swatchHex: '#C65D3B',
      },
      {
        id: 'blank-charcoal',
        label: 'Blank — Charcoal',
        shortLabel: 'Blank · Ink',
        swatchHex: '#2B2A26',
      },
    ],
    featuredRank: 5,
  },
  {
    id: 'frm-stn-02',
    slug: 'weighted-anodized-rollerball-pen',
    category: 'stationery',
    brand: 'FORME. Atelier',
    name: 'Weighted Anodized Rollerball Pen',
    description:
      'Balanced aluminum-core barrel accepting standard ceramic refills for effortless long-form notes.',
    mrpPaise: 199_900,
    sellingPricePaise: 149_900,
    discountPercent: 25,
    imageSrc: '/images/products/frm-stn-02.jpg',
    imageAlt:
      'Matte charcoal anodized rollerball pen with brushed brass clip on warm stone',
    variants: [
      {
        id: 'matte-ink',
        label: 'Matte Ink',
        shortLabel: 'Ink',
        swatchHex: '#24231F',
      },
      {
        id: 'warm-olive',
        label: 'Warm Olive',
        shortLabel: 'Olive',
        swatchHex: '#6E7058',
      },
      {
        id: 'brushed-brass',
        label: 'Brushed Brass',
        shortLabel: 'Brass',
        swatchHex: '#B89758',
      },
    ],
    featuredRank: 6,
  },
  {
    id: 'frm-stn-03',
    slug: 'archival-weekly-desk-pad',
    category: 'stationery',
    brand: 'FORME. Paper',
    name: 'Archival Weekly Desk Pad (52 Sheets)',
    description:
      'Tear-off landscape planner printed on uncoated 100 GSM paper for structured weekly priorities.',
    mrpPaise: 65_000,
    sellingPricePaise: 49_900,
    discountPercent: 23,
    imageSrc: '/images/products/frm-stn-03.jpg',
    imageAlt:
      'Tear-off archival cream weekly desk planner pad with minimal hairline grid',
    variants: [
      {
        id: 'a4-landscape',
        label: 'A4 Landscape',
        shortLabel: 'A4',
      },
      {
        id: 'b5-compact',
        label: 'B5 Compact',
        shortLabel: 'B5',
      },
    ],
    featuredRank: 7,
  },
  {
    id: 'frm-stn-04',
    slug: 'architectural-brass-scale-ruler',
    category: 'stationery',
    brand: 'FORME. Atelier',
    name: 'Architectural Brass Scale Ruler',
    description:
      'Precision-etched flat metal straightedge with millimeter graduations and chamfered non-slip edge.',
    mrpPaise: 110_000,
    sellingPricePaise: 89_900,
    discountPercent: 18,
    imageSrc: '/images/products/frm-stn-04.jpg',
    imageAlt:
      'Etched solid brass 15cm architectural scale ruler on warm limestone',
    variants: [
      {
        id: 'metric-15',
        label: 'Metric 15 cm',
        shortLabel: '15 cm',
      },
      {
        id: 'metric-30',
        label: 'Metric 30 cm',
        shortLabel: '30 cm',
      },
    ],
    featuredRank: 8,
  },
  {
    id: 'frm-org-01',
    slug: 'modular-steel-valet-pen-caddy',
    category: 'workspace-organization',
    brand: 'FORME. Studio',
    name: 'Modular Steel Valet & Pen Caddy',
    description:
      'Powder-coated folded steel organizer with movable divider for notebooks, glasses, and pens.',
    mrpPaise: 220_000,
    sellingPricePaise: 154_000,
    discountPercent: 30,
    imageSrc: '/images/products/frm-org-01.jpg',
    imageAlt:
      'Powder-coated chalk-white folded steel desk valet holding a notebook and pen',
    variants: [
      {
        id: 'chalk',
        label: 'Chalk White',
        shortLabel: 'Chalk',
        swatchHex: '#F5F3EE',
      },
      {
        id: 'deep-ink',
        label: 'Deep Ink',
        shortLabel: 'Ink',
        swatchHex: '#24231F',
      },
      {
        id: 'terracotta',
        label: 'Terracotta',
        shortLabel: 'Terra',
        swatchHex: '#C65D3B',
      },
    ],
    featuredRank: 9,
  },
  {
    id: 'frm-org-02',
    slug: 'magnetic-leather-cable-anchor-trio',
    category: 'workspace-organization',
    brand: 'FORME. Studio',
    name: 'Magnetic Leather Cable Anchor Trio',
    description:
      'Weighted leather-wrapped cord anchors that keep USB-C and MagSafe leads within reach on any surface.',
    mrpPaise: 120_000,
    sellingPricePaise: 84_000,
    discountPercent: 30,
    imageSrc: '/images/products/frm-org-02.jpg',
    imageAlt:
      'Three saddle-tan leather weighted magnetic cable anchors with brass center accents',
    variants: [
      {
        id: 'saddle-tan',
        label: 'Saddle Tan',
        shortLabel: 'Tan',
        swatchHex: '#A87148',
      },
      {
        id: 'espresso',
        label: 'Espresso',
        shortLabel: 'Espresso',
        swatchHex: '#4F3D32',
      },
      {
        id: 'obsidian',
        label: 'Obsidian',
        shortLabel: 'Black',
        swatchHex: '#22211E',
      },
    ],
    featuredRank: 10,
  },
  {
    id: 'frm-org-03',
    slug: 'under-desk-felt-cable-management-tray',
    category: 'workspace-organization',
    brand: 'FORME. Studio',
    name: 'Under-Desk Felt Cable Management Tray',
    description:
      'Acoustic PET felt cradle with tool-free desk clamps to conceal power bricks and surplus cords.',
    mrpPaise: 320_000,
    sellingPricePaise: 229_900,
    discountPercent: 28,
    imageSrc: '/images/products/frm-org-03.jpg',
    imageAlt:
      'Under-desk mounted cable management organizer keeping coiled cords tidy beneath a wooden desk',
    variants: [
      {
        id: 'std-60',
        label: 'Standard (60 cm)',
        shortLabel: '60 cm',
      },
      {
        id: 'ext-90',
        label: 'Extended (90 cm)',
        shortLabel: '90 cm',
      },
    ],
    featuredRank: 11,
  },
  {
    id: 'frm-org-04',
    slug: 'accordion-linen-document-folio',
    category: 'workspace-organization',
    brand: 'FORME. Paper',
    name: 'Accordion Linen Document Folio',
    description:
      'Six-pocket structured A4 organizer with elastic strap closure for contracts, sketches, and receipts.',
    mrpPaise: 180_000,
    sellingPricePaise: 139_900,
    discountPercent: 22,
    imageSrc: '/images/products/frm-org-04.jpg',
    imageAlt:
      'Oatmeal woven linen accordion A4 document folio with charcoal elastic strap',
    variants: [
      {
        id: 'oatmeal',
        label: 'Oatmeal Linen',
        shortLabel: 'Oatmeal',
        swatchHex: '#DFD7C8',
      },
      {
        id: 'slate',
        label: 'Slate Grey',
        shortLabel: 'Slate',
        swatchHex: '#6B6D6E',
      },
    ],
    featuredRank: 12,
  },
  {
    id: 'frm-edc-01',
    slug: 'waxed-canvas-tech-cable-pouch',
    category: 'everyday-carry',
    brand: 'FORME. Carry',
    name: 'Waxed Canvas Tech & Cable Pouch',
    description:
      'Water-resistant 14 oz dry-waxed canvas pouch with internal elastic loops for chargers and SSDs.',
    mrpPaise: 210_000,
    sellingPricePaise: 159_900,
    discountPercent: 24,
    imageSrc: '/images/products/frm-edc-01.jpg',
    imageAlt:
      'Field-olive dry-waxed canvas zippered tech organizer pouch with leather pull',
    variants: [
      {
        id: 'field-olive',
        label: 'Field Olive',
        shortLabel: 'Olive',
        swatchHex: '#62664E',
      },
      {
        id: 'warm-sand',
        label: 'Warm Sand',
        shortLabel: 'Sand',
        swatchHex: '#D2C5AE',
      },
      {
        id: 'charcoal',
        label: 'Charcoal',
        shortLabel: 'Charcoal',
        swatchHex: '#343330',
      },
    ],
    featuredRank: 13,
  },
  {
    id: 'frm-edc-02',
    slug: 'merino-felt-laptop-sleeve',
    category: 'everyday-carry',
    brand: 'FORME. Carry',
    name: 'Merino Felt Laptop Sleeve',
    description:
      'Thick protective wool sleeve with vegetable-tanned leather tab and soft micro-suede pocket.',
    mrpPaise: 360_000,
    sellingPricePaise: 269_900,
    discountPercent: 25,
    imageSrc: '/images/products/frm-edc-02.jpg',
    imageAlt:
      'Heather grey thick merino wool felt laptop sleeve with cognac leather tab',
    variants: [
      {
        id: '14-heather',
        label: '14-inch — Heather Grey',
        shortLabel: '14" · Grey',
        swatchHex: '#9A9891',
      },
      {
        id: '16-heather',
        label: '16-inch — Heather Grey',
        shortLabel: '16" · Grey',
        swatchHex: '#9A9891',
      },
      {
        id: '14-espresso',
        label: '14-inch — Espresso',
        shortLabel: '14" · Espresso',
        swatchHex: '#4F3D32',
      },
    ],
    featuredRank: 14,
  },
  {
    id: 'frm-edc-03',
    slug: 'vegetable-tanned-key-ring-organizer',
    category: 'everyday-carry',
    brand: 'FORME. Carry',
    name: 'Vegetable-Tanned Key & Brass Ring Organizer',
    description:
      'Quiet folded leather key wrap paired with a solid machined screw-lock shackle.',
    mrpPaise: 125_000,
    sellingPricePaise: 99_900,
    discountPercent: 20,
    imageSrc: '/images/products/frm-edc-03.jpg',
    imageAlt:
      'Folded pebbled leather key organizer strap with metal ring on a walnut desk',
    variants: [
      {
        id: 'cognac',
        label: 'Cognac',
        shortLabel: 'Cognac',
        swatchHex: '#9E5B34',
      },
      {
        id: 'black',
        label: 'Black',
        shortLabel: 'Black',
        swatchHex: '#24231F',
      },
    ],
    featuredRank: 15,
  },
  {
    id: 'frm-edc-04',
    slug: 'structured-waxed-canvas-work-tote',
    category: 'everyday-carry',
    brand: 'FORME. Carry',
    name: 'Structured Waxed Canvas Work Tote (18L)',
    description:
      'Self-standing everyday commuter tote with padded 16-inch laptop divider and bridle leather handles.',
    mrpPaise: 640_000,
    sellingPricePaise: 519_900,
    discountPercent: 19,
    imageSrc: '/images/products/frm-edc-04.jpg',
    imageAlt:
      'Minimalist structured natural tan everyday work tote bag on a clean neutral backdrop',
    variants: [
      {
        id: 'natural',
        label: 'Natural Canvas',
        shortLabel: 'Natural',
        swatchHex: '#E6DEC8',
      },
      {
        id: 'charcoal',
        label: 'Deep Charcoal',
        shortLabel: 'Charcoal',
        swatchHex: '#2E2D2A',
      },
    ],
    featuredRank: 16,
  },
]

export const PRODUCTS: readonly Product[] = z.array(ProductSchema).parse(rawProducts)

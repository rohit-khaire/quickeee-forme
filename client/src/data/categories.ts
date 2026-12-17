import { z } from 'zod'
import { CategoryMetaSchema, type CategoryMeta } from '../types/catalog.ts'

const rawCategories: CategoryMeta[] = [
  {
    id: 'desk-essentials',
    name: 'Desk Essentials',
    tagline: 'Anchors for daily work',
    imageSrc: '/images/products/frm-dsk-01.jpg',
    imageAlt: 'Merino wool and cork desk mat on warm ivory stone surface',
  },
  {
    id: 'stationery',
    name: 'Stationery',
    tagline: 'Archival paper & brass tools',
    imageSrc: '/images/products/frm-stn-01.jpg',
    imageAlt: 'Open linen-bound lay-flat notebook on warm limestone surface',
  },
  {
    id: 'workspace-organization',
    name: 'Workspace Organization',
    tagline: 'Calm storage & cable order',
    imageSrc: '/images/products/frm-org-01.jpg',
    imageAlt: 'Powder-coated steel valet caddy holding notebook and pen',
  },
  {
    id: 'everyday-carry',
    name: 'Everyday Carry',
    tagline: 'Tactile sleeves & field pouches',
    imageSrc: '/images/products/frm-edc-01.jpg',
    imageAlt: 'Field-olive waxed canvas zippered tech pouch on stone surface',
  },
]

export const CATEGORIES: readonly CategoryMeta[] =
  z.array(CategoryMetaSchema).parse(rawCategories)

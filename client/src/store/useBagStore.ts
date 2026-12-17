import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { COUPONS } from '../data/coupons.ts'
import { PRODUCTS } from '../data/products.ts'
import { evaluateCoupon, findCouponByCode } from '../services/couponService.ts'
import { resolveBagLines } from '../services/pricingService.ts'
import { PersistedBagStateSchema, type BagItem } from '../types/bag.ts'
import { OrderSnapshotSchema, type OrderSnapshot } from '../types/checkout.ts'

export interface BagState {
  items: BagItem[]
  activeCouponCode: string | null
  couponNotice: string | null
  lastOrder: OrderSnapshot | null
  addItem: (productId: string, variantId: string, quantity?: number) => void
  updateQuantity: (productId: string, variantId: string, quantity: number) => void
  changeVariant: (
    productId: string,
    fromVariantId: string,
    toVariantId: string,
  ) => void
  removeItem: (productId: string, variantId: string) => void
  applyCoupon: (code: string, referenceDate?: Date) => void
  removeCoupon: () => void
  clearCouponNotice: () => void
  setLastOrder: (order: OrderSnapshot) => void
  clearLastOrder: () => void
  clearBag: () => void
}

const MAX_ITEM_QUANTITY = 99

function computeSellingSubtotalPaise(items: readonly BagItem[]): number {
  return resolveBagLines(items, PRODUCTS).reduce(
    (sum, line) => sum + line.lineSellingPricePaise,
    0,
  )
}

function reconcileCouponForItems(
  items: readonly BagItem[],
  activeCouponCode: string | null,
  referenceDate?: Date,
): { activeCouponCode: string | null; couponNotice: string | null } {
  if (!activeCouponCode) {
    return { activeCouponCode: null, couponNotice: null }
  }

  const coupon = findCouponByCode(activeCouponCode, COUPONS)
  if (!coupon) {
    return {
      activeCouponCode: null,
      couponNotice: `Coupon ${activeCouponCode.toUpperCase()} was removed because it is no longer valid.`,
    }
  }

  const subtotalPaise = computeSellingSubtotalPaise(items)
  const evaluation = evaluateCoupon(coupon, subtotalPaise, referenceDate)
  if (evaluation.eligible) {
    return { activeCouponCode: coupon.code, couponNotice: null }
  }

  return {
    activeCouponCode: null,
    couponNotice:
      subtotalPaise <= 0
        ? `Coupon ${coupon.code} was removed because your bag is empty.`
        : `Coupon ${coupon.code} was removed: ${evaluation.reason}.`,
  }
}

const safeStorage = createJSONStorage<
  Pick<BagState, 'items' | 'activeCouponCode' | 'lastOrder'>
>(
  () => ({
    getItem: (name) => {
      try {
        return window.localStorage.getItem(name)
      } catch {
        return null
      }
    },
    setItem: (name, value) => {
      try {
        window.localStorage.setItem(name, value)
      } catch {
        // Ignore storage errors in private/restricted browser contexts
      }
    },
    removeItem: (name) => {
      try {
        window.localStorage.removeItem(name)
      } catch {
        // Ignore storage errors
      }
    },
  }),
)

export const useBagStore = create<BagState>()(
  persist(
    (set) => ({
      items: [],
      activeCouponCode: null,
      couponNotice: null,
      lastOrder: null,

      addItem: (productId, variantId, quantity = 1) => {
        const safeQty = Math.max(1, Math.min(MAX_ITEM_QUANTITY, Math.trunc(quantity)))
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.productId === productId && item.variantId === variantId,
          )

          if (existingIndex >= 0) {
            const nextItems = state.items.map((item, idx) =>
              idx === existingIndex
                ? {
                    ...item,
                    quantity: Math.min(MAX_ITEM_QUANTITY, item.quantity + safeQty),
                  }
                : item,
            )
            return { items: nextItems, couponNotice: null }
          }

          return {
            items: [...state.items, { productId, variantId, quantity: safeQty }],
            couponNotice: null,
          }
        })
      },

      updateQuantity: (productId, variantId, quantity) => {
        const clampedQty = Math.max(
          1,
          Math.min(MAX_ITEM_QUANTITY, Math.trunc(quantity)),
        )
        set((state) => {
          const nextItems = state.items.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity: clampedQty }
              : item,
          )
          const reconciled = reconcileCouponForItems(
            nextItems,
            state.activeCouponCode,
          )
          return {
            items: nextItems,
            activeCouponCode: reconciled.activeCouponCode,
            couponNotice: reconciled.couponNotice,
          }
        })
      },

      changeVariant: (productId, fromVariantId, toVariantId) => {
        if (fromVariantId === toVariantId) {
          return
        }

        set((state) => {
          const sourceItem = state.items.find(
            (item) =>
              item.productId === productId && item.variantId === fromVariantId,
          )
          if (!sourceItem) {
            return state
          }

          const targetExists = state.items.some(
            (item) =>
              item.productId === productId && item.variantId === toVariantId,
          )

          const nextItems = targetExists
            ? state.items
                .filter(
                  (item) =>
                    !(
                      item.productId === productId &&
                      item.variantId === fromVariantId
                    ),
                )
                .map((item) =>
                  item.productId === productId && item.variantId === toVariantId
                    ? {
                        ...item,
                        quantity: Math.min(
                          MAX_ITEM_QUANTITY,
                          item.quantity + sourceItem.quantity,
                        ),
                      }
                    : item,
                )
            : state.items.map((item) =>
                item.productId === productId && item.variantId === fromVariantId
                  ? { ...item, variantId: toVariantId }
                  : item,
              )

          const reconciled = reconcileCouponForItems(
            nextItems,
            state.activeCouponCode,
          )
          return {
            items: nextItems,
            activeCouponCode: reconciled.activeCouponCode,
            couponNotice: reconciled.couponNotice,
          }
        })
      },

      removeItem: (productId, variantId) => {
        set((state) => {
          const nextItems = state.items.filter(
            (item) => !(item.productId === productId && item.variantId === variantId),
          )
          const reconciled = reconcileCouponForItems(
            nextItems,
            state.activeCouponCode,
          )
          return {
            items: nextItems,
            activeCouponCode: reconciled.activeCouponCode,
            couponNotice: reconciled.couponNotice,
          }
        })
      },

      applyCoupon: (code, referenceDate) => {
        set((state) => {
          const coupon = findCouponByCode(code, COUPONS)
          if (!coupon) {
            return state
          }
          const subtotalPaise = computeSellingSubtotalPaise(state.items)
          const evaluation = evaluateCoupon(coupon, subtotalPaise, referenceDate)
          if (!evaluation.eligible) {
            return state
          }
          return {
            activeCouponCode: coupon.code,
            couponNotice: null,
          }
        })
      },

      removeCoupon: () => {
        set({ activeCouponCode: null, couponNotice: null })
      },

      clearCouponNotice: () => {
        set({ couponNotice: null })
      },

      setLastOrder: (order) => {
        const sanitized = OrderSnapshotSchema.parse(order)
        set({ lastOrder: sanitized })
      },

      clearLastOrder: () => {
        set({ lastOrder: null })
      },

      clearBag: () => {
        set({ items: [], activeCouponCode: null, couponNotice: null })
      },
    }),
    {
      name: 'forme-bag:v1',
      storage: safeStorage,
      partialize: (state) => ({
        items: state.items,
        activeCouponCode: state.activeCouponCode,
        lastOrder: state.lastOrder,
      }),
      merge: (persistedState, currentState) => {
        const parsed = PersistedBagStateSchema.safeParse(persistedState)
        if (!parsed.success) {
          return currentState
        }

        const reconciled = reconcileCouponForItems(
          parsed.data.items,
          parsed.data.activeCouponCode,
        )

        return {
          ...currentState,
          items: parsed.data.items,
          activeCouponCode: reconciled.activeCouponCode,
          couponNotice: null,
          lastOrder: parsed.data.lastOrder ?? null,
        }
      },
    },
  ),
)

export function selectTotalBagQuantity(state: BagState): number {
  return state.items.reduce((sum, item) => sum + item.quantity, 0)
}

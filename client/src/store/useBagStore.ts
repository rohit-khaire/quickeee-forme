import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { PersistedBagStateSchema, type BagItem } from '../types/bag.ts'

export interface BagState {
  items: BagItem[]
  activeCouponCode: string | null
  addItem: (productId: string, variantId: string, quantity?: number) => void
  updateQuantity: (productId: string, variantId: string, quantity: number) => void
  changeVariant: (
    productId: string,
    fromVariantId: string,
    toVariantId: string,
  ) => void
  removeItem: (productId: string, variantId: string) => void
  clearBag: () => void
}

const MAX_ITEM_QUANTITY = 99

const safeStorage = createJSONStorage<Pick<BagState, 'items' | 'activeCouponCode'>>(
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
            return { items: nextItems }
          }

          return {
            items: [...state.items, { productId, variantId, quantity: safeQty }],
          }
        })
      },

      updateQuantity: (productId, variantId, quantity) => {
        const clampedQty = Math.max(
          1,
          Math.min(MAX_ITEM_QUANTITY, Math.trunc(quantity)),
        )
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity: clampedQty }
              : item,
          ),
        }))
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

          if (targetExists) {
            const nextItems = state.items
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
            return { items: nextItems }
          }

          return {
            items: state.items.map((item) =>
              item.productId === productId && item.variantId === fromVariantId
                ? { ...item, variantId: toVariantId }
                : item,
            ),
          }
        })
      },

      removeItem: (productId, variantId) => {
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.productId === productId && item.variantId === variantId),
          ),
        }))
      },

      clearBag: () => {
        set({ items: [], activeCouponCode: null })
      },
    }),
    {
      name: 'forme-bag:v1',
      storage: safeStorage,
      partialize: (state) => ({
        items: state.items,
        activeCouponCode: state.activeCouponCode,
      }),
      merge: (persistedState, currentState) => {
        const parsed = PersistedBagStateSchema.safeParse(persistedState)
        if (!parsed.success) {
          return currentState
        }
        return {
          ...currentState,
          items: parsed.data.items,
          activeCouponCode: parsed.data.activeCouponCode,
        }
      },
    },
  ),
)

export function selectTotalBagQuantity(state: BagState): number {
  return state.items.reduce((sum, item) => sum + item.quantity, 0)
}

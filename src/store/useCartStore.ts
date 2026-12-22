import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '../types/store'

interface CartState {
  items: CartItem[]
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (item: Omit<CartItem, 'quantity'>, qty?: number) => void
  removeItem: (productId: string, colorName: string, size: string) => void
  updateQuantity: (productId: string, colorName: string, size: string, delta: number) => void
  clearCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (newItem, qty = 1) =>
        set((state) => {
          const idx = state.items.findIndex(
            (i) =>
              i.productId === newItem.productId &&
              i.colorName === newItem.colorName &&
              i.size === newItem.size
          )

          if (idx > -1) {
            const updated = [...state.items]
            const current = updated[idx]
            updated[idx] = {
              ...current,
              quantity: Math.min(current.quantity + qty, current.maxStock),
            }
            return { items: updated, isOpen: true }
          }

          return {
            items: [...state.items, { ...newItem, quantity: Math.min(qty, newItem.maxStock) }],
            isOpen: true,
          }
        }),

      removeItem: (productId, colorName, size) =>
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(i.productId === productId && i.colorName === colorName && i.size === size)
          ),
        })),

      updateQuantity: (productId, colorName, size, delta) =>
        set((state) => ({
          items: state.items
            .map((i) => {
              if (i.productId === productId && i.colorName === colorName && i.size === size) {
                const nextQty = i.quantity + delta
                return { ...i, quantity: Math.max(0, Math.min(nextQty, i.maxStock)) }
              }
              return i
            })
            .filter((i) => i.quantity > 0),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'chillbro-cart',
      // Guardamos solo las prendas en localStorage, no si el cajón estaba abierto o cerrado
      partialize: (state) => ({ items: state.items }),
    }
  )
)
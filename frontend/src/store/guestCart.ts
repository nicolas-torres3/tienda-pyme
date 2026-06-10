import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import type { Product } from '../types/catalog'

export interface GuestLine {
  product: Product
  quantity: number
}

interface GuestCartState {
  lines: GuestLine[]
  addItem: (product: Product, quantity?: number) => void
  setQuantity: (productId: number, quantity: number) => void
  removeItem: (productId: number) => void
  clear: () => void
}

const capToStock = (product: Product, quantity: number) =>
  product.stock > 0 ? Math.min(quantity, product.stock) : quantity

export const useGuestCart = create<GuestCartState>()(
  persist(
    (set) => ({
      lines: [],
      addItem: (product, quantity = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.product.id === product.id)
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.product.id === product.id
                  ? { ...l, quantity: capToStock(product, l.quantity + quantity) }
                  : l,
              ),
            }
          }
          return { lines: [...state.lines, { product, quantity: capToStock(product, quantity) }] }
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.product.id === productId
              ? { ...l, quantity: Math.max(1, capToStock(l.product, quantity)) }
              : l,
          ),
        })),
      removeItem: (productId) =>
        set((state) => ({ lines: state.lines.filter((l) => l.product.id !== productId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'tienda-guest-cart' },
  ),
)

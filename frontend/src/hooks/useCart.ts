import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient } from '../api/client'
import { useAuthStore } from '../store/auth'
import { useGuestCart } from '../store/guestCart'
import type { ServerCart } from '../types/cart'
import type { Product } from '../types/catalog'

export interface CartLine {
  key: string
  itemId: number | null
  product: Product
  quantity: number
}

export interface CartView {
  lines: CartLine[]
  count: number
  subtotal: number
  isLoading: boolean
  addItem: (product: Product, quantity?: number) => void
  setQuantity: (line: CartLine, quantity: number) => void
  removeItem: (line: CartLine) => void
}

export function useCart(): CartView {
  const isAuth = useAuthStore((s) => Boolean(s.user))
  const queryClient = useQueryClient()

  const guestLines = useGuestCart((s) => s.lines)
  const guestAdd = useGuestCart((s) => s.addItem)
  const guestSet = useGuestCart((s) => s.setQuantity)
  const guestRemove = useGuestCart((s) => s.removeItem)

  const serverQuery = useQuery({
    queryKey: ['cart'],
    queryFn: async () => (await apiClient.get<ServerCart>('/cart/')).data,
    enabled: isAuth,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['cart'] })

  const addMutation = useMutation({
    mutationFn: (vars: { product: number; quantity: number }) =>
      apiClient.post('/cart/items/', vars),
    onSuccess: invalidate,
  })
  const updateMutation = useMutation({
    mutationFn: (vars: { id: number; quantity: number }) =>
      apiClient.patch(`/cart/items/${vars.id}/`, { quantity: vars.quantity }),
    onSuccess: invalidate,
  })
  const removeMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/cart/items/${id}/`),
    onSuccess: invalidate,
  })

  if (isAuth) {
    const cart = serverQuery.data
    const lines: CartLine[] =
      cart?.items.map((item) => ({
        key: `s-${item.id}`,
        itemId: item.id,
        product: item.product,
        quantity: item.quantity,
      })) ?? []
    return {
      lines,
      count: cart?.item_count ?? 0,
      subtotal: cart ? Number(cart.subtotal) : 0,
      isLoading: serverQuery.isLoading,
      addItem: (product, quantity = 1) =>
        addMutation.mutate({ product: product.id, quantity }),
      setQuantity: (line, quantity) => {
        if (line.itemId != null) updateMutation.mutate({ id: line.itemId, quantity })
      },
      removeItem: (line) => {
        if (line.itemId != null) removeMutation.mutate(line.itemId)
      },
    }
  }

  const lines: CartLine[] = guestLines.map((l) => ({
    key: `g-${l.product.id}`,
    itemId: null,
    product: l.product,
    quantity: l.quantity,
  }))
  return {
    lines,
    count: guestLines.reduce((n, l) => n + l.quantity, 0),
    subtotal: guestLines.reduce((n, l) => n + Number(l.product.price) * l.quantity, 0),
    isLoading: false,
    addItem: (product, quantity = 1) => guestAdd(product, quantity),
    setQuantity: (line, quantity) => guestSet(line.product.id, quantity),
    removeItem: (line) => guestRemove(line.product.id),
  }
}

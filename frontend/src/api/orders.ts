import { useMutation, useQuery } from '@tanstack/react-query'

import { apiClient } from './client'
import type { Paginated } from '../types/catalog'
import type { CheckoutResponse, Order, ShippingInfo } from '../types/order'

export function useCreateCheckout() {
  return useMutation({
    mutationFn: async (shipping: ShippingInfo) => {
      const { data } = await apiClient.post<CheckoutResponse>('/checkout/session/', shipping)
      return data
    },
  })
}

export function useOrders() {
  return useQuery({
    queryKey: ['orders'],
    queryFn: async () => (await apiClient.get<Paginated<Order>>('/orders/')).data,
  })
}

export function useOrder(id: number | null) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: async () => (await apiClient.get<Order>(`/orders/${id}/`)).data,
    enabled: id != null,
  })
}

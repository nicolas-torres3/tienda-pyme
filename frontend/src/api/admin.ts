import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient } from './client'
import type { AdminCategory, AdminProduct, DashboardStats } from '../types/admin'
import type { Order } from '../types/order'

const keys = {
  products: ['admin', 'products'] as const,
  categories: ['admin', 'categories'] as const,
  orders: ['admin', 'orders'] as const,
  stats: ['admin', 'stats'] as const,
}

export function useAdminProducts() {
  return useQuery({
    queryKey: keys.products,
    queryFn: async () => (await apiClient.get<AdminProduct[]>('/admin/products/')).data,
  })
}

export function useAdminCategories() {
  return useQuery({
    queryKey: keys.categories,
    queryFn: async () => (await apiClient.get<AdminCategory[]>('/admin/categories/')).data,
  })
}

export function useAdminOrders() {
  return useQuery({
    queryKey: keys.orders,
    queryFn: async () => (await apiClient.get<Order[]>('/admin/orders/')).data,
  })
}

export function useDashboardStats() {
  return useQuery({
    queryKey: keys.stats,
    queryFn: async () => (await apiClient.get<DashboardStats>('/admin/dashboard/stats/')).data,
  })
}

type ProductInput = Partial<AdminProduct> & { image_url?: string }

export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: ProductInput) => apiClient.post('/admin/products/', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.products })
      qc.invalidateQueries({ queryKey: keys.stats })
    },
  })
}

export function useUpdateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ProductInput }) =>
      apiClient.patch(`/admin/products/${id}/`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.products })
      qc.invalidateQueries({ queryKey: keys.stats })
    },
  })
}

export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/admin/products/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.products }),
  })
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiClient.patch(`/admin/orders/${id}/`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.orders })
      qc.invalidateQueries({ queryKey: keys.stats })
    },
  })
}

import { useQuery } from '@tanstack/react-query'

import { apiClient } from './client'
import type { Category, Paginated, Product, ProductDetail } from '../types/catalog'

export interface ProductParams {
  category?: string
  search?: string
  ordering?: string
  page?: number
}

export function useProducts(params: ProductParams = {}) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      const { data } = await apiClient.get<Paginated<Product>>('/products/', { params })
      return data
    },
  })
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const { data } = await apiClient.get<ProductDetail>(`/products/${slug}/`)
      return data
    },
    enabled: Boolean(slug),
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await apiClient.get<Category[]>('/categories/')
      return data
    },
  })
}

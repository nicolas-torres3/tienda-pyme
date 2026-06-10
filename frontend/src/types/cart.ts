import type { Product } from './catalog'

export interface ServerCartItem {
  id: number
  product: Product
  quantity: number
  line_total: string
}

export interface ServerCart {
  id: number
  items: ServerCartItem[]
  subtotal: string
  item_count: number
}

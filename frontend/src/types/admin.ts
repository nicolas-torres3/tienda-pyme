export interface AdminProduct {
  id: number
  name: string
  slug: string
  description: string
  price: string
  compare_at_price: string | null
  category: number
  category_name: string
  sku: string
  stock: number
  is_active: boolean
  image: string | null
  created_at: string
}

export interface AdminCategory {
  id: number
  name: string
  slug: string
  parent: number | null
  is_active: boolean
}

export interface TopProduct {
  product_name: string
  qty: number
  revenue: number
}

export interface SalesDay {
  day: string
  total: number
  count: number
}

export interface DashboardStats {
  revenue: number
  orders_total: number
  orders_paid: number
  products_active: number
  low_stock: number
  top_products: TopProduct[]
  sales_by_day: SalesDay[]
}

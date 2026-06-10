export interface Category {
  id: number
  name: string
  slug: string
  parent: number | null
  image: string | null
  is_active: boolean
}

export interface ProductImage {
  id: number
  url: string
  alt_text: string
  order: number
}

// Los precios llegan como string (DRF serializa DecimalField a string).
export interface Product {
  id: number
  name: string
  slug: string
  price: string
  compare_at_price: string | null
  category: string
  image: string | null
  stock: number
  in_stock: boolean
}

export interface ProductDetail extends Omit<Product, 'category' | 'image'> {
  description: string
  category: Category
  sku: string
  images: ProductImage[]
  created_at: string
}

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

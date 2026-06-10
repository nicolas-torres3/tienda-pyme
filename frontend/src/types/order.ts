export interface OrderItem {
  id: number
  product_name: string
  unit_price: string
  quantity: number
  line_total: string
}

export interface Order {
  id: number
  status: string
  status_display: string
  total: string
  currency: string
  shipping_name: string
  shipping_address: string
  shipping_city: string
  shipping_region: string
  shipping_phone: string
  items: OrderItem[]
  created_at: string
}

export interface ShippingInfo {
  shipping_name: string
  shipping_address: string
  shipping_city: string
  shipping_region?: string
  shipping_phone?: string
}

export interface CheckoutResponse {
  mode: 'demo' | 'stripe'
  order_id: number
  checkout_url: string
}

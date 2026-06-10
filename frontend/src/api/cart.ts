import { apiClient } from './client'
import { useGuestCart } from '../store/guestCart'

/** Fusiona el carrito de invitado (localStorage) con el del servidor tras login. */
export async function mergeGuestCart() {
  const state = useGuestCart.getState()
  if (state.lines.length === 0) return
  await apiClient.post('/cart/merge/', {
    items: state.lines.map((l) => ({ product: l.product.id, quantity: l.quantity })),
  })
  state.clear()
}

import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function fetchCart() {
  return api.get(ENDPOINTS.cart.list).then((r) => r.data)
}

export function addToCart(productId, quantity = 1) {
  return api.post(ENDPOINTS.cart.add, { product_id: productId, quantity }).then((r) => r.data)
}

export function updateCartItem(itemId, quantity) {
  return api.put(ENDPOINTS.cart.update(itemId), { quantity }).then((r) => r.data)
}

export function removeCartItem(itemId) {
  return api.delete(ENDPOINTS.cart.remove(itemId)).then((r) => r.data)
}

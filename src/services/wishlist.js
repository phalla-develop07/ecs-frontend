import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function fetchWishlist() {
  return api.get(ENDPOINTS.wishlist.list).then((r) => r.data)
}

export function addToWishlist(productId) {
  return api.post(ENDPOINTS.wishlist.add, { product_id: productId }).then((r) => r.data)
}

export function removeFromWishlist(id) {
  return api.delete(ENDPOINTS.wishlist.remove(id)).then((r) => r.data)
}

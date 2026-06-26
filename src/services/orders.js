import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function fetchOrders() {
  return api.get(ENDPOINTS.orders.list).then((r) => r.data)
}

export function fetchOrder(id) {
  return api.get(ENDPOINTS.orders.detail(id)).then((r) => r.data)
}

export function createOrder(payload) {
  // payload: { address, payment_method } — posts to /checkout
  return api.post(ENDPOINTS.orders.checkout, payload).then((r) => r.data)
}

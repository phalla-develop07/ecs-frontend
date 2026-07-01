import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function fetchProducts({ search, category_id, page } = {}) {
  if (search) {
    return api.get(ENDPOINTS.products.search, { params: { q: search, page } }).then((r) => r.data)
  }
  return api.get(ENDPOINTS.products.list, { params: { category_id, page } }).then((r) => r.data)
}

export function fetchProduct(id) {
  return api.get(ENDPOINTS.products.detail(id)).then((r) => r.data)
}

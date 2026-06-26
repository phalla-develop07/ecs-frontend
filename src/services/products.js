import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function fetchProducts({ search, category_id, page } = {}) {
  // Your routes split search into its own endpoint (GET /products/search)
  // rather than a query param on /products, so we branch here.
  if (search) {
    // NOTE: the query param name your ProductController::search() expects
    // (`q`, `query`, `search`...) isn't visible from routes/api.php alone —
    // if search comes back empty, check the controller and adjust this key.
    return api.get(ENDPOINTS.products.search, { params: { q: search, page } }).then((r) => r.data)
  }
  return api.get(ENDPOINTS.products.list, { params: { category_id, page } }).then((r) => r.data)
}

export function fetchProduct(id) {
  return api.get(ENDPOINTS.products.detail(id)).then((r) => r.data)
}

import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function fetchCategories() {
  return api.get(ENDPOINTS.categories.list).then((r) => r.data)
}

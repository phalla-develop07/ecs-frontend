import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function fetchReviews(productId) {
  return api.get(ENDPOINTS.reviews.forProduct(productId)).then((r) => r.data)
}

export function createReview(productId, payload) {
  // payload: { rating, comment }
  return api.post(ENDPOINTS.reviews.create(productId), payload).then((r) => r.data)
}

import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function fetchProfile() {
  return api.get(ENDPOINTS.profile.show).then((r) => r.data)
}

export function updateProfile(payload) {
  return api.put(ENDPOINTS.profile.update, payload).then((r) => r.data)
}

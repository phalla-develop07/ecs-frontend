import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function register(payload) {
  // payload: { name, email, password, password_confirmation }
  return api.post(ENDPOINTS.auth.register, payload).then((r) => r.data)
}

export function login(payload) {
  // payload: { email, password }
  return api.post(ENDPOINTS.auth.login, payload).then((r) => r.data)
}

export function logout() {
  return api.post(ENDPOINTS.auth.logout).then((r) => r.data)
}

import { api } from './api'
import { ENDPOINTS } from './endpoints'

export function fetchProfile() {
  return api.get(ENDPOINTS.profile.show).then((r) => r.data)
}

export function updateProfile(payload, avatarFile = null) {
  if (avatarFile) {
    const formData = new FormData()
    Object.entries(payload || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null) formData.append(key, value)
    })
    formData.append('avatar', avatarFile)
    formData.append('_method', 'PUT')
    return api.post(ENDPOINTS.profile.update, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  }
  return api.put(ENDPOINTS.profile.update, payload).then((r) => r.data)
}


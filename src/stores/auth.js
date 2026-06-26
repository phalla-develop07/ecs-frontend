import { defineStore } from 'pinia'
import * as authApi from '../services/profile'
import * as auth from '../services/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('ecs_user') || 'null'),
    token: localStorage.getItem('ecs_token') || null,
    loading: false,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
  },
  actions: {
    persist(user, token) {
      this.user = user
      this.token = token
      if (token) localStorage.setItem('ecs_token', token)
      if (user) localStorage.setItem('ecs_user', JSON.stringify(user))
    },
    async login(credentials) {
      this.loading = true
      try {
        const data = await auth.login(credentials)
        this.persist(data.user, data.token)
        return data
      } finally {
        this.loading = false
      }
    },
    async register(payload) {
      this.loading = true
      try {
        const data = await auth.register(payload)
        this.persist(data.user, data.token)
        return data
      } finally {
        this.loading = false
      }
    },
    async refreshProfile() {
      try {
        const data = await authApi.fetchProfile()
        this.user = data.user || data
        localStorage.setItem('ecs_user', JSON.stringify(this.user))
      } catch {
        // silently ignore — profile view will surface its own error state
      }
    },
    logout() {
      auth.logout().catch(() => {})
      this.clearSession()
    },
    clearSession() {
      this.user = null
      this.token = null
      localStorage.removeItem('ecs_token')
      localStorage.removeItem('ecs_user')
    },
  },
})

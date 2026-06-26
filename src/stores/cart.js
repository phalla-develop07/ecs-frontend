import { defineStore } from 'pinia'
import * as cartApi from '../services/cart'
import { useToastStore } from './toast'

// Normalizes whatever shape the API returns ({data: {items, total}} or
// {items, total} or a bare array) into a consistent { items, total } shape.
function normalize(payload) {
  const body = payload?.data ?? payload ?? {}
  const items = body.items ?? (Array.isArray(body) ? body : []) ?? []
  const total = body.total ?? items.reduce((sum, it) => {
    const price = Number(it.product?.price ?? it.price ?? 0)
    return sum + price * Number(it.quantity ?? 1)
  }, 0)
  return { items, total }
}

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [],
    total: 0,
    loading: false,
    initialized: false,
  }),
  getters: {
    count: (state) => state.items.reduce((n, it) => n + Number(it.quantity ?? 1), 0),
  },
  actions: {
    async fetch() {
      this.loading = true
      try {
        const data = await cartApi.fetchCart()
        const { items, total } = normalize(data)
        this.items = items
        this.total = total
        this.initialized = true
      } finally {
        this.loading = false
      }
    },
    async addItem(productId, quantity = 1) {
      const data = await cartApi.addToCart(productId, quantity)
      const { items, total } = normalize(data)
      if (items.length) {
        this.items = items
        this.total = total
      } else {
        await this.fetch()
      }
      useToastStore().push('Added to cart', 'success')
    },
    async updateItem(itemId, quantity) {
      if (quantity < 1) return this.removeItem(itemId)
      const data = await cartApi.updateCartItem(itemId, quantity)
      const { items, total } = normalize(data)
      if (items.length) {
        this.items = items
        this.total = total
      } else {
        const local = this.items.find((it) => it.id === itemId)
        if (local) local.quantity = quantity
      }
    },
    async removeItem(itemId) {
      await cartApi.removeCartItem(itemId)
      this.items = this.items.filter((it) => it.id !== itemId)
      this.total = this.items.reduce((sum, it) => sum + Number(it.product?.price ?? it.price ?? 0) * Number(it.quantity ?? 1), 0)
      useToastStore().push('Removed from cart', 'info')
    },
    clearLocal() {
      this.items = []
      this.total = 0
      this.initialized = false
    },
  },
})

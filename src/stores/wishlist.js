import { defineStore } from 'pinia'
import * as wishlistApi from '../services/wishlist'
import { useToastStore } from './toast'

function normalize(payload) {
  const body = payload?.data ?? payload ?? []
  return Array.isArray(body) ? body : body.items ?? []
}

export const useWishlistStore = defineStore('wishlist', {
  state: () => ({
    items: [],
    loading: false,
    initialized: false,
  }),
  getters: {
    productIds: (state) => new Set(state.items.map((it) => it.product?.id ?? it.product_id)),
  },
  actions: {
    isWishlisted(productId) {
      return this.productIds.has(productId)
    },
    entryFor(productId) {
      return this.items.find((it) => (it.product?.id ?? it.product_id) === productId)
    },
    async fetch() {
      this.loading = true
      try {
        const data = await wishlistApi.fetchWishlist()
        this.items = normalize(data)
        this.initialized = true
      } finally {
        this.loading = false
      }
    },
    async toggle(productId) {
      const existing = this.entryFor(productId)
      if (existing) {
        await wishlistApi.removeFromWishlist(existing.id)
        this.items = this.items.filter((it) => it.id !== existing.id)
        useToastStore().push('Removed from wishlist', 'info')
      } else {
        const data = await wishlistApi.addToWishlist(productId)
        const entry = data?.data ?? data
        if (entry && entry.id) {
          this.items.push(entry)
        } else {
          await this.fetch()
        }
        useToastStore().push('Saved to wishlist', 'success')
      }
    },
  },
})

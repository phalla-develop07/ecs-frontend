import { defineStore } from 'pinia'
import * as categoriesApi from '../services/categories'

function normalize(payload) {
  const body = payload?.data ?? payload ?? []
  return Array.isArray(body) ? body : []
}

export const useCatalogStore = defineStore('catalog', {
  state: () => ({
    categories: [],
    loaded: false,
  }),
  actions: {
    async fetchCategories() {
      if (this.loaded) return
      const data = await categoriesApi.fetchCategories()
      this.categories = normalize(data)
      this.loaded = true
    },
  },
})

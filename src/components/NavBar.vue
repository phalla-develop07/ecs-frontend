<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'
import { useCatalogStore } from '../stores/catalog'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const cart = useCartStore()
const catalog = useCatalogStore()

const search = ref(route.query.search || '')

function submitSearch() {
  router.push({ name: 'home', query: search.value ? { search: search.value } : {} })
}

function pickCategory(id) {
  router.push({ name: 'home', query: id ? { category_id: id } : {} })
}

function goLogout() {
  auth.logout()
  cart.clearLocal()
  router.push({ name: 'home' })
}

onMounted(() => {
  catalog.fetchCategories().catch(() => {})
})
</script>

<template>
  <header class="sticky top-0 z-40 bg-surface border-b border-border">
    <div class="max-w-6xl mx-auto px-5 py-4 flex items-center gap-6">
      <router-link to="/" class="font-display text-2xl font-semibold tracking-tight shrink-0">
        Market<span class="text-accent">.</span>
      </router-link>

      <form @submit.prevent="submitSearch" class="flex-1 hidden sm:flex">
        <div class="relative w-full max-w-md">
          <input
            v-model="search"
            type="search"
            placeholder="Search products&hellip;"
            class="field pl-9"
            aria-label="Search products"
          />
          <svg class="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" stroke-linecap="round" />
          </svg>
        </div>
      </form>

      <nav class="flex items-center gap-4 ml-auto">
        <router-link to="/wishlist" class="relative text-ink/80 hover:text-ink" aria-label="Wishlist">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <path d="M12 20s-7.5-4.6-9.6-9.1C1.1 8 2.4 5 5.6 5c1.9 0 3.3 1 4.4 2.5C11.1 6 12.5 5 14.4 5c3.2 0 4.5 3 3.2 5.9C15.5 15.4 12 20 12 20Z" />
          </svg>
        </router-link>

        <router-link to="/cart" class="relative text-ink/80 hover:text-ink" aria-label="Cart">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <path d="M3 4h2l1.4 11.2A2 2 0 0 0 8.4 17h8.2a2 2 0 0 0 2-1.7L20 8H6" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="9" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" />
          </svg>
          <span
            v-if="cart.count"
            class="absolute -top-2 -right-2 bg-accent text-white text-[10px] font-tag font-bold rounded-full w-[18px] h-[18px] flex items-center justify-center"
          >{{ cart.count }}</span>
        </router-link>

        <router-link v-if="auth.isAuthenticated" to="/orders" class="text-sm font-tag font-semibold text-ink/80 hover:text-ink hidden md:inline">
          Orders
        </router-link>

        <router-link v-if="auth.isAuthenticated" to="/profile" class="text-ink/80 hover:text-ink" aria-label="Profile">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="8" r="3.2" />
            <path d="M5 19.2c1-3 4-4.5 7-4.5s6 1.5 7 4.5" stroke-linecap="round" />
          </svg>
        </router-link>
        <button v-if="auth.isAuthenticated" @click="goLogout" class="text-sm font-tag font-semibold text-muted hover:text-ink">
          Log out
        </button>
        <router-link v-else to="/login" class="btn btn-primary text-sm py-2">Sign in</router-link>
      </nav>
    </div>

    <div class="max-w-6xl mx-auto px-5 pb-3 flex items-center gap-2 overflow-x-auto thin-scroll">
      <button
        type="button"
        class="tag tag-outline shrink-0 text-xs"
        :class="{ active: !route.query.category_id }"
        @click="pickCategory(null)"
      >All</button>
      <button
        v-for="c in catalog.categories"
        :key="c.id"
        type="button"
        class="tag tag-outline shrink-0 text-xs"
        :class="{ active: String(route.query.category_id) === String(c.id) }"
        @click="pickCategory(c.id)"
      >{{ c.name }}</button>
    </div>
  </header>
</template>

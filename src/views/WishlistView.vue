<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useWishlistStore } from '../stores/wishlist'
import { useCartStore } from '../stores/cart'
import { useToastStore } from '../stores/toast'
import { formatPrice, productImage } from '../utils/format'
import LoadingState from '../components/LoadingState.vue'
import EmptyState from '../components/EmptyState.vue'

const wishlist = useWishlistStore()
const cart = useCartStore()
const toast = useToastStore()
const router = useRouter()

async function load() {
  try {
    await wishlist.fetch()
  } catch {
    toast.push('Could not load your wishlist.', 'error')
  }
}

async function remove(productId) {
  try {
    await wishlist.toggle(productId)
  } catch {
    toast.push('Could not update wishlist.', 'error')
  }
}

async function addToCart(productId) {
  try {
    await cart.addItem(productId, 1)
  } catch {
    toast.push('Could not add to cart.', 'error')
  }
}

onMounted(load)
</script>

<template>
  <div class="max-w-4xl mx-auto px-5 py-10">
    <h1 class="font-display text-3xl mb-8">Your wishlist</h1>

    <LoadingState v-if="wishlist.loading && !wishlist.initialized" label="Gathering your favorites…" />

    <EmptyState
      v-else-if="!wishlist.items.length"
      title="Nothing saved yet"
      description="Tap the heart on any product to save it here for later."
      action-label="Browse products"
      @action="router.push({ name: 'home' })"
    />

    <ul v-else class="grid sm:grid-cols-2 gap-4">
      <li v-for="entry in wishlist.items" :key="entry.id" class="flex items-center gap-4 border border-border rounded-lg p-4">
        <router-link :to="{ name: 'product', params: { id: entry.product?.id ?? entry.product_id } }" class="w-16 h-16 rounded bg-canvas overflow-hidden border border-border shrink-0">
          <img :src="productImage(entry.product)" :alt="entry.product?.name" class="w-full h-full object-cover" />
        </router-link>
        <div class="flex-1 min-w-0">
          <router-link :to="{ name: 'product', params: { id: entry.product?.id ?? entry.product_id } }" class="font-display line-clamp-1 hover:text-primary">
            {{ entry.product?.name || 'Product' }}
          </router-link>
          <span class="tag tag-price text-xs mt-1.5 inline-block">{{ formatPrice(entry.product?.price) }}</span>
        </div>
        <div class="flex flex-col gap-1.5 items-end">
          <button class="btn btn-primary text-xs py-1.5 px-3" @click="addToCart(entry.product?.id ?? entry.product_id)">Add to cart</button>
          <button class="text-xs font-tag font-semibold text-danger" @click="remove(entry.product?.id ?? entry.product_id)">Remove</button>
        </div>
      </li>
    </ul>
  </div>
</template>

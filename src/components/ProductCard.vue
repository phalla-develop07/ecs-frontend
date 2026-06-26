<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'
import { useToastStore } from '../stores/toast'
import { formatPrice, productImage } from '../utils/format'

const props = defineProps({
  product: { type: Object, required: true },
})

const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const wishlist = useWishlistStore()
const toast = useToastStore()

const inStock = computed(() => (props.product.stock ?? props.product.stock_quantity ?? 1) > 0)
const isSaved = computed(() => wishlist.isWishlisted(props.product.id))

function requireAuth() {
  if (!auth.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } })
    return false
  }
  return true
}

async function quickAdd() {
  if (!requireAuth()) return
  try {
    await cart.addItem(props.product.id, 1)
  } catch {
    toast.push('Could not add to cart. Please try again.', 'error')
  }
}

async function toggleWishlist() {
  if (!requireAuth()) return
  try {
    await wishlist.toggle(props.product.id)
  } catch {
    toast.push('Could not update wishlist.', 'error')
  }
}
</script>

<template>
  <div class="group relative bg-surface border border-border rounded-lg overflow-hidden flex flex-col">
    <button
      type="button"
      class="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm"
      :aria-label="isSaved ? 'Remove from wishlist' : 'Save to wishlist'"
      @click.stop="toggleWishlist"
    >
      <svg class="w-[18px] h-[18px]" :class="isSaved ? 'text-accent' : 'text-ink/60'" :fill="isSaved ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
        <path d="M12 20s-7.5-4.6-9.6-9.1C1.1 8 2.4 5 5.6 5c1.9 0 3.3 1 4.4 2.5C11.1 6 12.5 5 14.4 5c3.2 0 4.5 3 3.2 5.9C15.5 15.4 12 20 12 20Z" />
      </svg>
    </button>

    <router-link :to="{ name: 'product', params: { id: product.id } }" class="block aspect-square overflow-hidden bg-canvas">
      <img
        :src="productImage(product)"
        :alt="product.name"
        loading="lazy"
        class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    </router-link>

    <div class="p-3.5 flex flex-col gap-1.5 flex-1">
      <p v-if="product.category?.name" class="label">{{ product.category.name }}</p>
      <router-link :to="{ name: 'product', params: { id: product.id } }" class="font-display text-base font-medium leading-snug line-clamp-2 hover:text-primary">
        {{ product.name }}
      </router-link>

      <div class="mt-auto flex items-center justify-between pt-2">
        <span class="tag tag-price">{{ formatPrice(product.price) }}</span>
        <button
          type="button"
          class="btn btn-primary text-xs py-1.5 px-3"
          :disabled="!inStock"
          @click="quickAdd"
        >
          {{ inStock ? 'Add' : 'Sold out' }}
        </button>
      </div>
    </div>
  </div>
</template>

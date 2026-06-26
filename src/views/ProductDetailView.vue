<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchProduct } from '../services/products'
import { fetchReviews, createReview } from '../services/reviews'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'
import { useToastStore } from '../stores/toast'
import { formatPrice, productImage } from '../utils/format'
import LoadingState from '../components/LoadingState.vue'
import EmptyState from '../components/EmptyState.vue'
import QuantityStepper from '../components/QuantityStepper.vue'
import StarRating from '../components/StarRating.vue'
import ReviewItem from '../components/ReviewItem.vue'
import ReviewForm from '../components/ReviewForm.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const wishlist = useWishlistStore()
const toast = useToastStore()

const product = ref(null)
const loading = ref(true)
const errored = ref(false)
const quantity = ref(1)
const adding = ref(false)

const reviews = ref([])
const reviewsLoading = ref(true)
const postingReview = ref(false)

const averageRating = computed(() => {
  if (product.value?.average_rating != null) return Number(product.value.average_rating)
  if (!reviews.value.length) return 0
  return reviews.value.reduce((s, r) => s + Number(r.rating), 0) / reviews.value.length
})

const isSaved = computed(() => product.value && wishlist.isWishlisted(product.value.id))
const inStock = computed(() => (product.value?.stock ?? product.value?.stock_quantity ?? 1) > 0)

function requireAuth() {
  if (!auth.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return false
  }
  return true
}

async function load() {
  loading.value = true
  errored.value = false
  try {
    const data = await fetchProduct(route.params.id)
    product.value = data?.data ?? data
  } catch {
    errored.value = true
  } finally {
    loading.value = false
  }
  loadReviews()
}

async function loadReviews() {
  reviewsLoading.value = true
  try {
    const data = await fetchReviews(route.params.id)
    const body = data?.data ?? data
    reviews.value = Array.isArray(body) ? body : body?.data ?? []
  } catch {
    reviews.value = []
  } finally {
    reviewsLoading.value = false
  }
}

async function addToCart() {
  if (!requireAuth() || !product.value) return
  adding.value = true
  try {
    await cart.addItem(product.value.id, quantity.value)
  } catch {
    toast.push('Could not add to cart.', 'error')
  } finally {
    adding.value = false
  }
}

async function toggleWishlist() {
  if (!requireAuth() || !product.value) return
  try {
    await wishlist.toggle(product.value.id)
  } catch {
    toast.push('Could not update wishlist.', 'error')
  }
}

async function submitReview({ rating, comment }) {
  if (!requireAuth() || !product.value) return
  postingReview.value = true
  try {
    await createReview(product.value.id, { rating, comment })
    toast.push('Review posted — thank you!', 'success')
    loadReviews()
  } catch {
    toast.push('Could not post your review.', 'error')
  } finally {
    postingReview.value = false
  }
}

onMounted(load)
</script>

<template>
  <LoadingState v-if="loading" label="Fetching product details…" />

  <EmptyState
    v-else-if="errored || !product"
    title="Product not found"
    description="It may have been removed, or the link is incorrect."
    action-label="Back to shop"
    @action="router.push({ name: 'home' })"
  />

  <div v-else class="max-w-6xl mx-auto px-5 py-10">
    <div class="grid md:grid-cols-2 gap-10">
      <div class="aspect-square bg-canvas rounded-lg overflow-hidden border border-border">
        <img :src="productImage(product)" :alt="product.name" class="w-full h-full object-cover" />
      </div>

      <div class="flex flex-col">
        <p v-if="product.category?.name" class="label">{{ product.category.name }}</p>
        <h1 class="font-display text-3xl mt-2">{{ product.name }}</h1>

        <div class="flex items-center gap-2 mt-3">
          <StarRating :model-value="averageRating" />
          <span class="text-sm text-muted">{{ reviews.length }} review{{ reviews.length === 1 ? '' : 's' }}</span>
        </div>

        <div class="flex items-center gap-3 mt-5">
          <span class="tag tag-price text-base">{{ formatPrice(product.price) }}</span>
          <span v-if="!inStock" class="tag tag-sale text-xs">Sold out</span>
        </div>

        <p class="text-ink/80 leading-relaxed mt-5">{{ product.description || 'No description provided for this product yet.' }}</p>

        <div class="flex items-center gap-3 mt-7">
          <QuantityStepper v-model="quantity" />
          <button class="btn btn-primary flex-1" :disabled="!inStock || adding" @click="addToCart">
            {{ adding ? 'Adding…' : inStock ? 'Add to cart' : 'Sold out' }}
          </button>
          <button
            type="button"
            class="btn btn-ghost w-11 px-0"
            :aria-label="isSaved ? 'Remove from wishlist' : 'Save to wishlist'"
            @click="toggleWishlist"
          >
            <svg class="w-5 h-5" :class="isSaved ? 'text-accent' : 'text-ink/70'" :fill="isSaved ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
              <path d="M12 20s-7.5-4.6-9.6-9.1C1.1 8 2.4 5 5.6 5c1.9 0 3.3 1 4.4 2.5C11.1 6 12.5 5 14.4 5c3.2 0 4.5 3 3.2 5.9C15.5 15.4 12 20 12 20Z" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <section class="mt-16 max-w-2xl">
      <h2 class="font-display text-2xl mb-6">Reviews</h2>

      <LoadingState v-if="reviewsLoading" label="Loading reviews…" />
      <template v-else>
        <div v-if="reviews.length" class="mb-8">
          <ReviewItem v-for="r in reviews" :key="r.id" :review="r" />
        </div>
        <p v-else class="text-muted text-sm mb-8">No reviews yet — be the first to share your thoughts.</p>

        <ReviewForm v-if="auth.isAuthenticated" :submitting="postingReview" @submit="submitReview" />
        <p v-else class="text-sm text-muted">
          <router-link :to="{ name: 'login', query: { redirect: route.fullPath } }" class="text-primary font-semibold">Sign in</router-link>
          to leave a review.
        </p>
      </template>
    </section>
  </div>
</template>

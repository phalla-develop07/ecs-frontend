<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchProducts } from '../services/products'
import { useCatalogStore } from '../stores/catalog'
import ProductCard from '../components/ProductCard.vue'
import LoadingState from '../components/LoadingState.vue'
import EmptyState from '../components/EmptyState.vue'

const route = useRoute()
const router = useRouter()
const catalog = useCatalogStore()

const products = ref([])
const loading = ref(true)
const errored = ref(false)
const currentPage = ref(1)
const lastPage = ref(1)

const activeCategory = computed(() => {
  if (!route.query.category_id) return null
  return catalog.categories.find((c) => String(c.id) === String(route.query.category_id))
})

const heading = computed(() => {
  if (route.query.search) return `Results for "${route.query.search}"`
  if (activeCategory.value) return activeCategory.value.name
  return 'All products'
})

async function load(page = 1) {
  loading.value = true
  errored.value = false
  try {
    const data = await fetchProducts({
      search: route.query.search || undefined,
      category_id: route.query.category_id || undefined,
      page,
    })
    const body = data?.data ?? data
    if (Array.isArray(body)) {
      products.value = body
      currentPage.value = 1
      lastPage.value = 1
    } else if (Array.isArray(body?.data)) {
      products.value = body.data
      currentPage.value = body.current_page ?? 1
      lastPage.value = body.last_page ?? 1
    } else {
      products.value = []
    }
  } catch {
    errored.value = true
  } finally {
    loading.value = false
  }
}

onMounted(() => load())
watch(() => [route.query.search, route.query.category_id], () => load(1))
</script>

<template>
  <div>
    <section class="border-b border-border bg-surface">
      <div class="max-w-6xl mx-auto px-5 py-14 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center">
        <div>
          <p class="label mb-3">New arrivals weekly</p>
          <h1 class="font-display text-4xl md:text-5xl font-medium leading-[1.05] tracking-tight">
            Everything you need,<br /> tagged and ready.
          </h1>
          <p class="text-muted mt-4 max-w-md">
            Browse the full catalog, save favorites to your wishlist, and check out in a couple of taps.
          </p>
        </div>
        <div class="flex flex-wrap gap-2 md:justify-end">
          <span class="tag tag-outline">{{ catalog.categories.length }} categories</span>
          <span class="tag tag-price">Free returns</span>
          <span class="tag tag-sale">New drops</span>
        </div>
      </div>
    </section>

    <section class="max-w-6xl mx-auto px-5 py-10">
      <div class="flex items-baseline justify-between mb-6">
        <h2 class="font-display text-2xl">{{ heading }}</h2>
        <p v-if="!loading && !errored" class="text-sm text-muted">{{ products.length }} shown</p>
      </div>

      <LoadingState v-if="loading" label="Stocking the shelves…" />

      <EmptyState
        v-else-if="errored"
        title="Couldn't load products"
        description="Check that your API base URL and /products endpoint are reachable, then try again."
        action-label="Retry"
        @action="load(currentPage)"
      />

      <EmptyState
        v-else-if="!products.length"
        title="No products here yet"
        :description="route.query.search ? 'Try a different search term.' : 'This category is empty for now.'"
        action-label="Clear filters"
        @action="router.push({ name: 'home' })"
      />

      <template v-else>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <ProductCard v-for="p in products" :key="p.id" :product="p" />
        </div>

        <div v-if="lastPage > 1" class="flex items-center justify-center gap-3 mt-10">
          <button class="btn btn-ghost text-sm" :disabled="currentPage <= 1" @click="load(currentPage - 1)">Previous</button>
          <span class="font-tag text-sm text-muted">Page {{ currentPage }} of {{ lastPage }}</span>
          <button class="btn btn-ghost text-sm" :disabled="currentPage >= lastPage" @click="load(currentPage + 1)">Next</button>
        </div>
      </template>
    </section>
  </div>
</template>

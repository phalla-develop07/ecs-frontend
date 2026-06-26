<script setup>
import { ref, onMounted } from 'vue'
import { fetchOrders } from '../services/orders'
import { formatPrice } from '../utils/format'
import LoadingState from '../components/LoadingState.vue'
import EmptyState from '../components/EmptyState.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const orders = ref([])
const loading = ref(true)
const errored = ref(false)

async function load() {
  loading.value = true
  errored.value = false
  try {
    const data = await fetchOrders()
    const body = data?.data ?? data
    orders.value = Array.isArray(body) ? body : body?.data ?? []
  } catch {
    errored.value = true
  } finally {
    loading.value = false
  }
}

function statusTagClass(status) {
  const s = (status || '').toLowerCase()
  if (['cancelled', 'canceled', 'failed'].includes(s)) return 'tag-sale'
  if (['delivered', 'completed', 'paid'].includes(s)) return ''
  return 'tag-outline'
}

onMounted(load)
</script>

<template>
  <div class="max-w-3xl mx-auto px-5 py-10">
    <h1 class="font-display text-3xl mb-8">Your orders</h1>

    <LoadingState v-if="loading" label="Pulling your order history…" />
    <EmptyState v-else-if="errored" title="Couldn't load orders" action-label="Retry" @action="load" />
    <EmptyState
      v-else-if="!orders.length"
      title="No orders yet"
      description="Once you place an order, it'll show up here."
      action-label="Start shopping"
      @action="router.push({ name: 'home' })"
    />

    <ul v-else class="flex flex-col gap-3">
      <li v-for="order in orders" :key="order.id">
        <router-link
          :to="{ name: 'order-detail', params: { id: order.id } }"
          class="flex items-center justify-between border border-border rounded-lg p-4 hover:border-ink transition-colors"
        >
          <div>
            <p class="font-tag font-semibold text-sm">Order #{{ order.id }}</p>
            <p class="text-xs text-muted mt-0.5">{{ new Date(order.created_at).toLocaleDateString() }}</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="tag" :class="statusTagClass(order.status) || 'tag-price'">{{ order.status || 'placed' }}</span>
            <span class="font-tag font-semibold text-sm">{{ formatPrice(order.total ?? order.total_amount) }}</span>
          </div>
        </router-link>
      </li>
    </ul>
  </div>
</template>

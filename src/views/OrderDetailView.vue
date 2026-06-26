<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchOrder } from '../services/orders'
import { formatPrice, productImage } from '../utils/format'
import LoadingState from '../components/LoadingState.vue'
import EmptyState from '../components/EmptyState.vue'

const route = useRoute()
const router = useRouter()
const order = ref(null)
const loading = ref(true)
const errored = ref(false)

async function load() {
  loading.value = true
  errored.value = false
  try {
    const data = await fetchOrder(route.params.id)
    order.value = data?.data ?? data
  } catch {
    errored.value = true
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="max-w-3xl mx-auto px-5 py-10">
    <LoadingState v-if="loading" label="Loading order…" />
    <EmptyState
      v-else-if="errored || !order"
      title="Order not found"
      action-label="Back to orders"
      @action="router.push({ name: 'orders' })"
    />

    <template v-else>
      <div class="flex items-center justify-between mb-2">
        <h1 class="font-display text-3xl">Order #{{ order.id }}</h1>
        <span class="tag tag-outline">{{ order.status || 'placed' }}</span>
      </div>
      <p class="text-sm text-muted mb-8">Placed on {{ new Date(order.created_at).toLocaleString() }}</p>

      <ul class="divide-y divide-border mb-8">
        <li v-for="item in (order.items || order.order_items || [])" :key="item.id" class="py-4 flex items-center gap-4">
          <div class="w-16 h-16 rounded bg-canvas overflow-hidden border border-border shrink-0">
            <img :src="productImage(item.product)" :alt="item.product?.name" class="w-full h-full object-cover" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-display line-clamp-1">{{ item.product?.name || 'Product' }}</p>
            <p class="text-xs text-muted">Qty {{ item.quantity }}</p>
          </div>
          <span class="font-tag font-semibold text-sm">{{ formatPrice((item.price ?? item.product?.price ?? 0) * item.quantity) }}</span>
        </li>
      </ul>

      <div class="grid sm:grid-cols-2 gap-8">
        <div v-if="order.address" class="border border-border rounded-lg p-4">
          <p class="label mb-2">Shipping address</p>
          <p class="text-sm text-ink/80 leading-relaxed">
            {{ order.address.line1 }}<br />
            {{ order.address.city }}, {{ order.address.state }} {{ order.address.zip }}<br />
            {{ order.address.country }}
          </p>
        </div>
        <div class="border border-border rounded-lg p-4">
          <p class="label mb-2">Total</p>
          <p class="font-display text-2xl">{{ formatPrice(order.total ?? order.total_amount) }}</p>
          <p v-if="order.payment_method" class="text-xs text-muted mt-1 capitalize">{{ order.payment_method.replace(/_/g, ' ') }}</p>
        </div>
      </div>
    </template>
  </div>
</template>

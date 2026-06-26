<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useToastStore } from '../stores/toast'
import { formatPrice, productImage } from '../utils/format'
import LoadingState from '../components/LoadingState.vue'
import EmptyState from '../components/EmptyState.vue'
import QuantityStepper from '../components/QuantityStepper.vue'

const cart = useCartStore()
const toast = useToastStore()
const router = useRouter()
const errored = ref(false)

async function load() {
  errored.value = false
  try {
    await cart.fetch()
  } catch {
    errored.value = true
  }
}

async function changeQuantity(item, quantity) {
  try {
    await cart.updateItem(item.id, quantity)
  } catch {
    toast.push('Could not update quantity.', 'error')
  }
}

async function remove(item) {
  try {
    await cart.removeItem(item.id)
  } catch {
    toast.push('Could not remove item.', 'error')
  }
}

onMounted(load)
</script>

<template>
  <div class="max-w-4xl mx-auto px-5 py-10">
    <h1 class="font-display text-3xl mb-8">Your cart</h1>

    <LoadingState v-if="cart.loading && !cart.initialized" label="Opening your cart…" />

    <EmptyState
      v-else-if="errored"
      title="Couldn't load your cart"
      description="Check your connection and try again."
      action-label="Retry"
      @action="load"
    />

    <EmptyState
      v-else-if="!cart.items.length"
      title="Your cart is empty"
      description="Find something you like and add it here."
      action-label="Browse products"
      @action="router.push({ name: 'home' })"
    />

    <div v-else class="grid md:grid-cols-[1fr_300px] gap-10">
      <ul class="divide-y divide-border">
        <li v-for="item in cart.items" :key="item.id" class="py-5 flex gap-4 items-center">
          <router-link :to="{ name: 'product', params: { id: item.product?.id ?? item.product_id } }" class="w-20 h-20 rounded bg-canvas overflow-hidden shrink-0 border border-border">
            <img :src="productImage(item.product)" :alt="item.product?.name" class="w-full h-full object-cover" />
          </router-link>
          <div class="flex-1 min-w-0">
            <router-link :to="{ name: 'product', params: { id: item.product?.id ?? item.product_id } }" class="font-display text-lg hover:text-primary line-clamp-1">
              {{ item.product?.name || 'Product' }}
            </router-link>
            <p class="text-sm text-muted mt-0.5">{{ formatPrice(item.product?.price ?? item.price) }} each</p>
            <button type="button" class="text-xs font-tag font-semibold text-danger mt-2" @click="remove(item)">Remove</button>
          </div>
          <div class="flex flex-col items-end gap-2">
            <QuantityStepper :model-value="item.quantity" @update:model-value="(q) => changeQuantity(item, q)" />
            <span class="font-tag font-semibold text-sm">{{ formatPrice((item.product?.price ?? item.price ?? 0) * item.quantity) }}</span>
          </div>
        </li>
      </ul>

      <aside class="border border-border rounded-lg p-5 h-fit">
        <p class="label mb-3">Order summary</p>
        <div class="flex justify-between text-sm mb-2">
          <span class="text-muted">Subtotal</span>
          <span class="font-tag font-semibold">{{ formatPrice(cart.total) }}</span>
        </div>
        <p class="text-xs text-muted mb-4">Taxes and shipping calculated at checkout.</p>
        <router-link to="/checkout" class="btn btn-accent w-full">Checkout</router-link>
      </aside>
    </div>
  </div>
</template>

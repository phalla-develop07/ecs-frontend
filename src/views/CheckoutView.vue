<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useToastStore } from '../stores/toast'
import { useAuthStore } from '../stores/auth'
import { createOrder } from '../services/orders'
import { extractErrorMessage } from '../services/api'
import { formatPrice } from '../utils/format'
import EmptyState from '../components/EmptyState.vue'

const cart = useCartStore()
const toast = useToastStore()
const router = useRouter()
const auth = useAuthStore()

// Flat fields matching the orders table columns directly — no nested
// address object. Pre-fill from the account profile where we can.
const name = ref(auth.user?.name || '')
const address = ref('')
const phone = ref(auth.user?.phone || '')
const paymentMethod = ref('cash_on_delivery')
const submitting = ref(false)
const error = ref('')

async function placeOrder() {
  error.value = ''
  submitting.value = true
  try {
    const data = await createOrder({
      name: name.value,
      address: address.value,
      phone: phone.value,
      payment_method: paymentMethod.value,
    })
    const order = data?.data ?? data
    cart.clearLocal()
    toast.push('Order placed!', 'success')
    if (order?.id) {
      router.push({ name: 'order-detail', params: { id: order.id } })
    } else {
      router.push({ name: 'orders' })
    }
  } catch (e) {
    error.value = extractErrorMessage(e)
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  if (!cart.initialized) cart.fetch().catch(() => {})
})
</script>

<template>
  <div class="max-w-3xl mx-auto px-5 py-10">
    <h1 class="font-display text-3xl mb-8">Checkout</h1>

    <EmptyState
      v-if="!cart.items.length"
      title="Your cart is empty"
      description="Add something to your cart before checking out."
      action-label="Browse products"
      @action="router.push({ name: 'home' })"
    />

    <div v-else class="grid md:grid-cols-[1fr_280px] gap-10">
      <form @submit.prevent="placeOrder" class="flex flex-col gap-4">
        <div>
          <label class="label" for="name">Full name</label>
          <input id="name" v-model="name" required class="field mt-1" autocomplete="name" />
        </div>
        <div>
          <label class="label" for="address">Delivery address</label>
          <textarea id="address" v-model="address" rows="3" required class="field mt-1" autocomplete="street-address"></textarea>
        </div>
        <div>
          <label class="label" for="phone">Phone number</label>
          <input id="phone" v-model="phone" type="tel" required class="field mt-1" autocomplete="tel" />
        </div>

        <p class="label mt-2">Payment method</p>
        <select v-model="paymentMethod" class="field">
          <option value="cash_on_delivery">Cash on delivery</option>
          <option value="card">Card</option>
          <option value="paypal">PayPal</option>
        </select>

        <p v-if="error" class="text-sm text-danger" role="alert">{{ error }}</p>

        <button type="submit" class="btn btn-accent mt-2" :disabled="submitting">
          {{ submitting ? 'Placing order…' : 'Place order' }}
        </button>
      </form>

      <aside class="border border-border rounded-lg p-5 h-fit">
        <p class="label mb-3">Order summary</p>
        <ul class="flex flex-col gap-2 mb-4 max-h-64 overflow-y-auto thin-scroll">
          <li v-for="item in cart.items" :key="item.id" class="flex justify-between text-sm">
            <span class="text-ink/80 line-clamp-1">{{ item.product?.name }} &times; {{ item.quantity }}</span>
            <span class="font-tag">{{ formatPrice((item.product?.price ?? 0) * item.quantity) }}</span>
          </li>
        </ul>
        <div class="flex justify-between text-sm border-t border-border pt-3">
          <span class="text-muted">Total</span>
          <span class="font-tag font-semibold">{{ formatPrice(cart.total) }}</span>
        </div>
      </aside>
    </div>
  </div>
</template>

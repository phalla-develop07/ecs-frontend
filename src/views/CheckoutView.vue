<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useToastStore } from '../stores/toast'
import { createOrder } from '../services/orders'
import { extractErrorMessage } from '../services/api'
import { formatPrice } from '../utils/format'
import EmptyState from '../components/EmptyState.vue'

const cart = useCartStore()
const toast = useToastStore()
const router = useRouter()

const address = ref({ line1: '', city: '', state: '', zip: '', country: '' })
const paymentMethod = ref('cash_on_delivery')
const submitting = ref(false)
const error = ref('')

async function placeOrder() {
  error.value = ''
  submitting.value = true
  try {
    const data = await createOrder({
      address: address.value,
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
        <p class="label">Shipping address</p>
        <div>
          <label class="label" for="line1">Address</label>
          <input id="line1" v-model="address.line1" required class="field mt-1" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label" for="city">City</label>
            <input id="city" v-model="address.city" required class="field mt-1" />
          </div>
          <div>
            <label class="label" for="state">State / region</label>
            <input id="state" v-model="address.state" class="field mt-1" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label" for="zip">Postal code</label>
            <input id="zip" v-model="address.zip" required class="field mt-1" />
          </div>
          <div>
            <label class="label" for="country">Country</label>
            <input id="country" v-model="address.country" required class="field mt-1" />
          </div>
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

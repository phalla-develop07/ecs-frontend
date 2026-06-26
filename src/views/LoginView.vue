<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'
import { extractErrorMessage } from '../services/api'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const cart = useCartStore()
const wishlist = useWishlistStore()

const email = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)

async function submit() {
  error.value = ''
  submitting.value = true
  try {
    await auth.login({ email: email.value, password: password.value })
    await Promise.allSettled([cart.fetch(), wishlist.fetch()])
    router.push(route.query.redirect || { name: 'home' })
  } catch (e) {
    error.value = extractErrorMessage(e)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="max-w-sm mx-auto px-5 py-16">
    <p class="label mb-2">Welcome back</p>
    <h1 class="font-display text-3xl mb-8">Sign in</h1>

    <form @submit.prevent="submit" class="flex flex-col gap-4">
      <div>
        <label class="label" for="email">Email</label>
        <input id="email" v-model="email" type="email" required class="field mt-1" autocomplete="email" />
      </div>
      <div>
        <label class="label" for="password">Password</label>
        <input id="password" v-model="password" type="password" required class="field mt-1" autocomplete="current-password" />
      </div>

      <p v-if="error" class="text-sm text-danger" role="alert">{{ error }}</p>

      <button type="submit" class="btn btn-primary w-full mt-2" :disabled="submitting">
        {{ submitting ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>

    <p class="text-sm text-muted mt-6">
      New here?
      <router-link to="/register" class="text-primary font-semibold">Create an account</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { extractErrorMessage } from '../services/api'

const router = useRouter()
const auth = useAuthStore()

const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const error = ref('')
const submitting = ref(false)

async function submit() {
  error.value = ''
  if (password.value !== passwordConfirmation.value) {
    error.value = 'Passwords do not match.'
    return
  }
  submitting.value = true
  try {
    await auth.register({
      name: name.value,
      email: email.value,
      password: password.value,
      password_confirmation: passwordConfirmation.value,
    })
    router.push({ name: 'home' })
  } catch (e) {
    error.value = extractErrorMessage(e)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="max-w-sm mx-auto px-5 py-16">
    <p class="label mb-2">Join the storefront</p>
    <h1 class="font-display text-3xl mb-8">Create your account</h1>

    <form @submit.prevent="submit" class="flex flex-col gap-4">
      <div>
        <label class="label" for="name">Full name</label>
        <input id="name" v-model="name" type="text" required class="field mt-1" autocomplete="name" />
      </div>
      <div>
        <label class="label" for="email">Email</label>
        <input id="email" v-model="email" type="email" required class="field mt-1" autocomplete="email" />
      </div>
      <div>
        <label class="label" for="password">Password</label>
        <input id="password" v-model="password" type="password" required class="field mt-1" autocomplete="new-password" />
      </div>
      <div>
        <label class="label" for="password_confirmation">Confirm password</label>
        <input id="password_confirmation" v-model="passwordConfirmation" type="password" required class="field mt-1" autocomplete="new-password" />
      </div>

      <p v-if="error" class="text-sm text-danger" role="alert">{{ error }}</p>

      <button type="submit" class="btn btn-primary w-full mt-2" :disabled="submitting">
        {{ submitting ? 'Creating account…' : 'Create account' }}
      </button>
    </form>

    <p class="text-sm text-muted mt-6">
      Already have an account?
      <router-link to="/login" class="text-primary font-semibold">Sign in</router-link>
    </p>
  </div>
</template>

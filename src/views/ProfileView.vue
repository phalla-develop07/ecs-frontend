<script setup>
import { ref, onMounted } from 'vue'
import { fetchProfile, updateProfile } from '../services/profile'
import { extractErrorMessage } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import LoadingState from '../components/LoadingState.vue'

const auth = useAuthStore()
const toast = useToastStore()

const form = ref({ name: '', email: '', phone: '', address: '' })
const loading = ref(true)
const saving = ref(false)
const error = ref('')

async function load() {
  loading.value = true
  try {
    const data = await fetchProfile()
    const user = data?.user ?? data?.data ?? data ?? {}
    form.value = {
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: typeof user.address === 'string' ? user.address : user.address?.line1 || '',
    }
  } catch {
    // fall back to whatever we already have from login/register
    if (auth.user) {
      form.value = { name: auth.user.name || '', email: auth.user.email || '', phone: auth.user.phone || '', address: '' }
    }
  } finally {
    loading.value = false
  }
}

async function save() {
  error.value = ''
  saving.value = true
  try {
    const data = await updateProfile(form.value)
    const user = data?.user ?? data?.data ?? data
    if (user) {
      auth.user = user
      localStorage.setItem('ecs_user', JSON.stringify(user))
    }
    toast.push('Profile updated', 'success')
  } catch (e) {
    error.value = extractErrorMessage(e)
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="max-w-xl mx-auto px-5 py-10">
    <h1 class="font-display text-3xl mb-8">Your profile</h1>

    <LoadingState v-if="loading" label="Loading your details…" />

    <form v-else @submit.prevent="save" class="flex flex-col gap-4">
      <div>
        <label class="label" for="name">Full name</label>
        <input id="name" v-model="form.name" required class="field mt-1" />
      </div>
      <div>
        <label class="label" for="email">Email</label>
        <input id="email" v-model="form.email" type="email" required class="field mt-1" />
      </div>
      <div>
        <label class="label" for="phone">Phone</label>
        <input id="phone" v-model="form.phone" class="field mt-1" />
      </div>
      <div>
        <label class="label" for="address">Address</label>
        <textarea id="address" v-model="form.address" rows="2" class="field mt-1"></textarea>
      </div>

      <p v-if="error" class="text-sm text-danger" role="alert">{{ error }}</p>

      <button type="submit" class="btn btn-primary self-start mt-2" :disabled="saving">
        {{ saving ? 'Saving…' : 'Save changes' }}
      </button>
    </form>
  </div>
</template>

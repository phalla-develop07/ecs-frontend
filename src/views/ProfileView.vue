<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { fetchProfile, updateProfile } from '../services/profile'
import { extractErrorMessage } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { resolveAvatarUrl, initialsOf } from '../utils/format'
import LoadingState from '../components/LoadingState.vue'

const auth = useAuthStore()
const toast = useToastStore()

const user = ref(null) // raw user object from the API, used for the avatar URL
const form = ref({ name: '', email: '', phone: '', address: '' })
const loading = ref(true)
const saving = ref(false)
const error = ref('')

// --- Avatar state ---
const fileInputEl = ref(null)
const avatarFile = ref(null)
const avatarPreview = ref(null) // local object URL while a new file is selected
const removeAvatar = ref(false)

const MAX_AVATAR_BYTES = 5 * 1024 * 1024 // 5MB

const avatarSrc = computed(() => {
  if (avatarPreview.value) return avatarPreview.value
  if (removeAvatar.value) return null
  return resolveAvatarUrl(user.value)
})
const initials = computed(() => initialsOf(form.value.name || user.value?.name))
const canRemove = computed(() => !!avatarSrc.value)

function clearPreview() {
  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value)
  avatarPreview.value = null
}

function openFilePicker() {
  fileInputEl.value?.click()
}

function onFileChange(e) {
  const file = e.target.files?.[0]
  e.target.value = '' // allow re-selecting the same file later
  if (!file) return

  if (!file.type.startsWith('image/')) {
    toast.push('Please choose an image file.', 'error')
    return
  }
  if (file.size > MAX_AVATAR_BYTES) {
    toast.push('Image must be smaller than 5MB.', 'error')
    return
  }

  clearPreview()
  avatarFile.value = file
  avatarPreview.value = URL.createObjectURL(file)
  removeAvatar.value = false
}

function removePhoto() {
  clearPreview()
  avatarFile.value = null
  removeAvatar.value = true
}

async function load() {
  loading.value = true
  try {
    const data = await fetchProfile()
    const fetched = data?.user ?? data?.data ?? data ?? {}
    user.value = fetched
    form.value = {
      name: fetched.name || '',
      email: fetched.email || '',
      phone: fetched.phone || '',
      address: typeof fetched.address === 'string' ? fetched.address : fetched.address?.line1 || '',
    }
  } catch {
    // fall back to whatever we already have from login/register
    if (auth.user) {
      user.value = auth.user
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
    const payload = { ...form.value }
    if (removeAvatar.value && !avatarFile.value) payload.remove_avatar = 1

    const data = await updateProfile(payload, avatarFile.value)
    const updated = data?.user ?? data?.data ?? data
    if (updated) {
      user.value = updated
      auth.user = updated
      localStorage.setItem('ecs_user', JSON.stringify(updated))
    }

    clearPreview()
    avatarFile.value = null
    removeAvatar.value = false
    toast.push('Profile updated', 'success')
  } catch (e) {
    error.value = extractErrorMessage(e)
  } finally {
    saving.value = false
  }
}

onMounted(load)
onUnmounted(clearPreview)
</script>

<template>
  <div class="max-w-xl mx-auto px-5 py-10">
    <h1 class="font-display text-3xl mb-8">Your profile</h1>

    <LoadingState v-if="loading" label="Loading your details…" />

    <template v-else>
      <div class="flex flex-col items-center mb-8">
        <div class="relative w-24 h-24">
          <div class="w-24 h-24 rounded-full overflow-hidden bg-canvas border border-border flex items-center justify-center">
            <img v-if="avatarSrc" :src="avatarSrc" alt="Profile photo" class="w-full h-full object-cover" />
            <span v-else class="font-display text-2xl text-muted">{{ initials }}</span>
          </div>
          <button
            type="button"
            class="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-ink text-white border-2 border-surface flex items-center justify-center hover:bg-primary transition-colors"
            aria-label="Change profile photo"
            @click="openFilePicker"
          >
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="12" cy="13" r="3.2" />
            </svg>
          </button>
          <input ref="fileInputEl" type="file" accept="image/*" class="hidden" @change="onFileChange" />
        </div>

        <button
          v-if="canRemove"
          type="button"
          class="text-xs font-tag font-semibold text-danger mt-3 hover:underline"
          @click="removePhoto"
        >
          Remove photo
        </button>
        <p class="text-xs text-muted mt-3" v-else>JPG or PNG, up to 5MB</p>
      </div>

      <form @submit.prevent="save" class="flex flex-col gap-4">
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
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useCatalogStore } from '../stores/catalog'
import { useToastStore } from '../stores/toast'

const auth = useAuthStore()
const catalog = useCatalogStore()
const toast = useToastStore()

const year = new Date().getFullYear()
const email = ref('')
const subscribing = ref(false)

onMounted(() => {
  catalog.fetchCategories().catch(() => {})
})

// NOTE: there's no newsletter endpoint in routes/api.php yet, so this is
// client-side only for now — wire it to a real route when you add one.
function subscribe() {
  if (!email.value || !email.value.includes('@')) return
  subscribing.value = true
  setTimeout(() => {
    toast.push("You're on the list — thanks for subscribing!", 'success')
    email.value = ''
    subscribing.value = false
  }, 400)
}

const socials = [
  { name: 'Instagram', href: '#' },
  { name: 'Twitter', href: '#' },
  { name: 'Facebook', href: '#' },
]
</script>

<template>
  <footer class="bg-ink text-canvas mt-16">
    <div class="max-w-6xl mx-auto px-5 pt-14 pb-10">
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr] gap-10">
        <!-- Brand -->
        <div class="col-span-2 sm:col-span-3 lg:col-span-1">
          <p class="font-display text-2xl">Market<span class="text-accent">.</span></p>
          <p class="text-sm text-canvas/60 mt-3 max-w-[220px] leading-relaxed">
            Everything you need, tagged and ready — browse, save favorites, and check out in a couple of taps.
          </p>
          <div class="flex items-center gap-3 mt-5">
            <a
              v-for="s in socials"
              :key="s.name"
              :href="s.href"
              :aria-label="s.name"
              class="w-9 h-9 rounded-full border border-canvas/20 flex items-center justify-center hover:border-accent hover:text-accent transition-colors"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </a>
          </div>
        </div>

        <!-- Shop -->
        <nav aria-label="Shop">
          <p class="font-tag text-xs font-semibold uppercase tracking-wider text-canvas/50 mb-4">Shop</p>
          <ul class="flex flex-col gap-2.5 text-sm text-canvas/80">
            <li><router-link to="/" class="hover:text-white">All products</router-link></li>
            <li v-for="c in catalog.categories.slice(0, 4)" :key="c.id">
              <router-link :to="{ name: 'home', query: { category_id: c.id } }" class="hover:text-white">{{ c.name }}</router-link>
            </li>
            <li><router-link to="/wishlist" class="hover:text-white">Wishlist</router-link></li>
          </ul>
        </nav>

        <!-- Account -->
        <nav aria-label="Account">
          <p class="font-tag text-xs font-semibold uppercase tracking-wider text-canvas/50 mb-4">Account</p>
          <ul class="flex flex-col gap-2.5 text-sm text-canvas/80">
            <template v-if="auth.isAuthenticated">
              <li><router-link to="/profile" class="hover:text-white">Profile</router-link></li>
              <li><router-link to="/orders" class="hover:text-white">Order history</router-link></li>
              <li><router-link to="/cart" class="hover:text-white">Cart</router-link></li>
            </template>
            <template v-else>
              <li><router-link to="/login" class="hover:text-white">Sign in</router-link></li>
              <li><router-link to="/register" class="hover:text-white">Create account</router-link></li>
            </template>
          </ul>
        </nav>

        <!-- Help -->
        <nav aria-label="Help">
          <p class="font-tag text-xs font-semibold uppercase tracking-wider text-canvas/50 mb-4">Help</p>
          <ul class="flex flex-col gap-2.5 text-sm text-canvas/80">
            <li><a href="mailto:support@market.example" class="hover:text-white">Contact us</a></li>
            <!-- Placeholder links — point these at real pages once you build them -->
            <li><a href="#" class="hover:text-white">Shipping &amp; returns</a></li>
            <li><a href="#" class="hover:text-white">FAQs</a></li>
            <li><a href="#" class="hover:text-white">Track an order</a></li>
          </ul>
        </nav>

        <!-- Newsletter -->
        <div class="col-span-2 sm:col-span-3 lg:col-span-1">
          <p class="font-tag text-xs font-semibold uppercase tracking-wider text-canvas/50 mb-4">Stay in the loop</p>
          <p class="text-sm text-canvas/70 mb-3">New arrivals and restocks, no spam.</p>
          <form @submit.prevent="subscribe" class="flex gap-2">
            <input
              v-model="email"
              type="email"
              required
              placeholder="you@email.com"
              aria-label="Email address"
              class="flex-1 min-w-0 bg-white/5 border border-canvas/20 rounded px-3 py-2 text-sm text-white placeholder:text-canvas/40 focus:border-accent outline-none"
            />
            <button type="submit" class="btn btn-accent text-sm px-4 py-2 shrink-0" :disabled="subscribing">
              {{ subscribing ? '…' : 'Join' }}
            </button>
          </form>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="border-t border-canvas/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p class="text-xs text-canvas/50 order-2 sm:order-1">&copy; {{ year }} Market. All rights reserved.</p>

        <div class="flex items-center gap-5 order-1 sm:order-2">
          <a href="#" class="text-xs text-canvas/50 hover:text-white">Privacy policy</a>
          <a href="#" class="text-xs text-canvas/50 hover:text-white">Terms of service</a>
        </div>

        <div class="flex items-center gap-2 text-xs text-canvas/50 order-3">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="4" y="10" width="16" height="10" rx="1.5" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          Secure checkout
        </div>
      </div>
    </div>
  </footer>
</template>

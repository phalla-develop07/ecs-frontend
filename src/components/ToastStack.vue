<script setup>
import { useToastStore } from '../stores/toast'
const toast = useToastStore()
</script>

<template>
  <div class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-xs">
    <transition-group name="toast">
      <div
        v-for="t in toast.toasts"
        :key="t.id"
        class="font-tag text-sm font-medium px-4 py-3 rounded shadow-lg border flex items-start gap-2"
        :class="{
          'bg-primary text-white border-primary-dark': t.type === 'success',
          'bg-danger text-white border-danger': t.type === 'error',
          'bg-ink text-white border-ink': t.type === 'info',
        }"
        role="status"
      >
        {{ t.message }}
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.toast-enter-active, .toast-leave-active { transition: all 180ms ease; }
.toast-enter-from { opacity: 0; transform: translateY(8px); }
.toast-leave-to { opacity: 0; transform: translateX(8px); }
</style>

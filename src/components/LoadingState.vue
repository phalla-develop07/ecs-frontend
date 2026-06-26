<script setup>
defineProps({
  label: { type: String, default: 'Loading…' },
})
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 py-16 text-muted">
    <svg class="w-7 h-7 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" stroke-opacity="0.2" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
    </svg>
    <p class="font-tag text-sm">{{ label }}</p>
  </div>
</template>

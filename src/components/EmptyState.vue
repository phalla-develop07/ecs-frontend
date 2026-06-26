<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  actionLabel: { type: String, default: '' },
})
defineEmits(['action'])
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-2 py-16 text-center px-6">
    <p class="font-display text-xl">{{ title }}</p>
    <p v-if="description" class="text-muted text-sm max-w-sm">{{ description }}</p>
    <button v-if="actionLabel" type="button" class="btn btn-primary mt-3" @click="$emit('action')">
      {{ actionLabel }}
    </button>
  </div>
</template>

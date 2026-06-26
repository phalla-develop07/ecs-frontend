<script setup>
import StarRating from './StarRating.vue'
defineProps({
  review: { type: Object, required: true },
})
</script>

<template>
  <div class="border-b border-border py-4 last:border-0">
    <div class="flex items-center justify-between gap-3">
      <p class="font-tag font-semibold text-sm">{{ review.user?.name || 'Customer' }}</p>
      <StarRating :model-value="review.rating" size="w-3.5 h-3.5" />
    </div>
    <p v-if="review.comment" class="text-sm text-ink/80 mt-1.5 leading-relaxed">{{ review.comment }}</p>
  </div>
</template>

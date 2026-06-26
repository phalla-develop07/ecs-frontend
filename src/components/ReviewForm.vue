<script setup>
import { ref } from 'vue'
import StarRating from './StarRating.vue'

const emit = defineEmits(['submit'])
defineProps({
  submitting: { type: Boolean, default: false },
})

const rating = ref(5)
const comment = ref('')

function submit() {
  if (!rating.value) return
  emit('submit', { rating: rating.value, comment: comment.value })
  comment.value = ''
  rating.value = 5
}
</script>

<template>
  <form @submit.prevent="submit" class="border border-border rounded-lg p-4 flex flex-col gap-3">
    <p class="label">Your rating</p>
    <StarRating v-model="rating" interactive size="w-6 h-6" />
    <textarea
      v-model="comment"
      rows="3"
      placeholder="Tell other shoppers what you think&hellip;"
      class="field"
    ></textarea>
    <button type="submit" class="btn btn-primary self-start" :disabled="submitting">
      {{ submitting ? 'Posting…' : 'Post review' }}
    </button>
  </form>
</template>

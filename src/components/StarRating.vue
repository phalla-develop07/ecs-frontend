<script setup>
defineProps({
  modelValue: { type: Number, default: 0 },
  interactive: { type: Boolean, default: false },
  size: { type: String, default: 'w-4 h-4' },
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="flex items-center gap-0.5" :aria-label="`Rated ${modelValue} out of 5`">
    <button
      v-for="n in 5"
      :key="n"
      type="button"
      :disabled="!interactive"
      class="leading-none"
      :class="interactive ? 'cursor-pointer' : 'cursor-default'"
      @click="interactive && emit('update:modelValue', n)"
    >
      <svg :class="[size, n <= Math.round(modelValue) ? 'text-accent' : 'text-border']" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 1.5l2.6 5.5 6 .8-4.4 4.1 1.1 6-5.3-2.9-5.3 2.9 1.1-6L1.4 7.8l6-.8L10 1.5z" />
      </svg>
    </button>
  </div>
</template>

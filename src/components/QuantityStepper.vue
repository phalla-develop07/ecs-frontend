<script setup>
const props = defineProps({
  modelValue: { type: Number, required: true },
  min: { type: Number, default: 1 },
  max: { type: Number, default: 99 },
})
const emit = defineEmits(['update:modelValue'])

function step(delta) {
  const next = Math.min(props.max, Math.max(props.min, props.modelValue + delta))
  emit('update:modelValue', next)
}
</script>

<template>
  <div class="inline-flex items-center border border-border rounded">
    <button type="button" class="w-8 h-8 flex items-center justify-center text-ink hover:bg-canvas" @click="step(-1)" aria-label="Decrease quantity">&minus;</button>
    <span class="w-9 text-center font-tag text-sm font-semibold" aria-live="polite">{{ modelValue }}</span>
    <button type="button" class="w-8 h-8 flex items-center justify-center text-ink hover:bg-canvas" @click="step(1)" aria-label="Increase quantity">+</button>
  </div>
</template>

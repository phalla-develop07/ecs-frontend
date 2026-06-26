<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<template>
  <div class="max-w-md mx-auto px-5 py-24 text-center">
    <p class="tag tag-sale mb-4 inline-flex">404</p>
    <h1 class="font-display text-3xl mb-3">This page isn't on the shelf</h1>
    <p class="text-muted mb-6">The link you followed may be broken, or the page may have moved.</p>
    <button class="btn btn-primary" @click="router.push({ name: 'home' })">Back to shop</button>
  </div>
</template>

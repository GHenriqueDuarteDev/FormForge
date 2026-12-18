<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
  breadcrumb: {
    title: 'Análises',
  },
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">
      Análises
    </h1>
  </div>
</template>

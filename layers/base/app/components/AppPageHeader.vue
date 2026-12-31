<script setup lang="ts">
defineProps<{
  title: string
  description?: string
  descriptionClass?: string
}>()
</script>

<template>
  <div class="flex flex-col gap-4">
    <slot name="breadcrumb" />

    <header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex min-w-0 flex-col gap-2">
        <h1 class="text-3xl font-semibold tracking-tight">
          {{ title }}
        </h1>
        <div
          v-if="description || $slots.description"
          class="max-w-prose text-sm text-muted-foreground"
          :class="descriptionClass"
        >
          <slot name="description">
            {{ description }}
          </slot>
        </div>
      </div>

      <div
        v-if="$slots.actions"
        class="flex shrink-0 flex-wrap items-center gap-2"
      >
        <slot name="actions" />
      </div>
    </header>
  </div>
</template>

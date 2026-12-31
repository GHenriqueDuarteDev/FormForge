<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'

export interface AppBreadcrumbItem {
  label: string
  to?: string
}

defineProps<{
  items: AppBreadcrumbItem[]
}>()
</script>

<template>
  <nav aria-label="Você está em">
    <ol class="flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
      <li
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="flex min-w-0 items-center gap-1.5"
      >
        <ChevronRight
          v-if="index > 0"
          class="size-4 shrink-0"
          aria-hidden="true"
        />
        <NuxtLink
          v-if="item.to"
          :to="item.to"
          class="inline-flex min-h-11 max-w-64 items-center truncate underline-offset-4 hover:text-foreground hover:underline sm:max-w-sm"
          :title="item.label"
        >
          {{ item.label }}
        </NuxtLink>
        <span
          v-else
          class="max-w-64 truncate font-medium text-foreground sm:max-w-sm"
          aria-current="page"
          :title="item.label"
        >
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>

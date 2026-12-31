<script setup lang="ts">
export interface AppBreadcrumbItem {
  label: string
  to?: string
}

defineProps<{
  items: AppBreadcrumbItem[]
}>()
</script>

<template>
  <nav
    aria-label="Você está em"
    class="px-4 pt-3"
  >
    <ol class="flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
      <li
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="flex min-w-0 items-center gap-1.5"
      >
        <span
          v-if="index > 0"
          aria-hidden="true"
        >/</span>
        <NuxtLink
          v-if="item.to"
          :to="item.to"
          class="inline-flex min-h-11 max-w-48 items-center truncate underline-offset-4 hover:text-foreground hover:underline sm:max-w-xs"
          :title="item.label"
        >
          {{ item.label }}
        </NuxtLink>
        <span
          v-else
          class="max-w-48 truncate text-foreground sm:max-w-xs"
          aria-current="page"
          :title="item.label"
        >
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>

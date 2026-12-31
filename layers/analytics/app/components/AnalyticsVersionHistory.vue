<script setup lang="ts">
import type { AnalyticsVersionItem } from '#shared/types/analytics'
import { Globe } from '@lucide/vue'

defineProps<{
  versions: AnalyticsVersionItem[]
  landingPageId: string
}>()
</script>

<template>
  <Card class="gap-4 p-4">
    <h2 class="text-lg font-medium">
      Histórico de versões
    </h2>

    <ul
      v-if="versions.length"
      class="flex flex-col gap-2"
    >
      <li
        v-for="version in versions"
        :key="version.id"
        class="flex items-center justify-between gap-3 rounded-lg border border-border/80 px-3 py-2 text-sm"
      >
        <div>
          <p class="font-medium">
            Versão {{ version.versionNumber }}
          </p>
          <p class="text-xs text-muted-foreground">
            Publicada em {{ formatDate(version.publishedAt) }}
          </p>
        </div>
        <Badge v-if="version.isActive">
          Atual
        </Badge>
      </li>
    </ul>

    <div
      v-else
      class="flex flex-col items-start gap-3"
    >
      <p class="text-sm text-muted-foreground">
        Esta página ainda não foi publicada.
      </p>
      <Button
        as-child
        variant="outline"
      >
        <NuxtLink :to="`/builder/${landingPageId}`">
          <Globe />
          Publicar no builder
        </NuxtLink>
      </Button>
    </div>
  </Card>
</template>

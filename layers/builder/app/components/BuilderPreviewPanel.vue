<script setup lang="ts">
import { ExternalLink } from '@lucide/vue'
import type { LandingPageStatus } from '#shared/types/landing-page'
import type { OfferListItem } from '#shared/types/offers'

const props = defineProps<{
  landingPageId: string
  status: LandingPageStatus
  offers: OfferListItem[]
}>()

const { draft, savedDraft } = storeToRefs(useBuilderDraftStore())

const isPublished = computed(() => props.status === 'PUBLISHED')
</script>

<template>
  <section class="flex flex-col gap-3">
    <header class="flex items-start justify-between gap-2">
      <div>
        <h2 class="text-sm font-semibold">
          Prévia
        </h2>
        <p class="text-xs text-muted-foreground">
          Mostra o rascunho atual. A página no ar só muda quando você publicar de novo.
        </p>
      </div>

      <Button
        v-if="isPublished"
        as-child
        size="sm"
        variant="outline"
      >
        <NuxtLink
          :to="`/p/${savedDraft.slug}`"
          target="_blank"
        >
          <ExternalLink />
          Ver no ar
        </NuxtLink>
      </Button>
      <Button
        v-else
        as-child
        size="sm"
        variant="outline"
      >
        <NuxtLink :to="`/landing-pages/${landingPageId}`">
          Publicar
        </NuxtLink>
      </Button>
    </header>

    <div class="mx-auto h-176 w-full max-w-sm overflow-y-auto [scrollbar-width:none] rounded-[2rem] border-8 border-zinc-900 shadow-xl">
      <LandingPagePublicView
        :title="draft.title"
        :description="draft.description"
        :theme-config="draft.themeConfig"
        :offers="offers"
      />
    </div>
  </section>
</template>

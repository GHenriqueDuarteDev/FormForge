<script setup lang="ts">
import type { ApiSuccess } from '#shared/types/api'
import type { PublicLandingPageResponse } from '#shared/types/landing-page'

definePageMeta({
  layout: false,
})

const route = useRoute()
const slug = computed(() => route.params.slug as string)

const { data, error } = await useFetch<ApiSuccess<PublicLandingPageResponse>>(
  () => `/api/public/${slug.value}`,
  {
    key: computed(() => `public-landing-page-${slug.value}`),
  },
)

const page = computed(() => data.value?.data.payload ?? null)

const notFoundMessage = computed(() =>
  !error.value || error.value.statusCode === 404
    ? 'Este endereço não existe ou a página não está publicada.'
    : 'Não foi possível carregar a página. Tente novamente em instantes.',
)

useHead(() => ({
  title: page.value?.title ?? 'Página não encontrada',
}))
</script>

<template>
  <LandingPagePublicView
    v-if="page"
    class="min-h-screen"
    :title="page.title"
    :description="page.description"
    :theme-config="page.themeConfig"
    :offers="page.offers"
    :institution="page.institution"
  />

  <main
    v-else
    class="flex min-h-screen flex-col items-center justify-center gap-2 p-6 text-center"
  >
    <h1 class="text-2xl font-semibold tracking-tight">
      Página não encontrada
    </h1>
    <p class="text-sm text-muted-foreground">
      {{ notFoundMessage }}
    </p>
  </main>
</template>

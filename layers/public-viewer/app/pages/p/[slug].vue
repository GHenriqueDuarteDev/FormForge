<script setup lang="ts">
import type { ApiSuccess } from '#shared/types/api'
import type { PublicLandingPageResponse } from '#shared/types/landing-page'

definePageMeta({
  layout: false,
})

const route = useRoute()
const slug = computed(() => route.params.slug as string)

const { data, error, pending } = await useFetch<ApiSuccess<PublicLandingPageResponse>>(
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
  <LandingPagePublicViewSkeleton v-if="pending && !page" />

  <LandingPagePublicView
    v-else-if="page"
    class="min-h-screen"
    :title="page.title"
    :description="page.description"
    :theme-config="page.themeConfig"
    :offers="page.offers"
    :institution="page.institution"
  />

  <main
    v-else
    class="flex min-h-screen items-center justify-center p-6"
  >
    <Card class="w-full max-w-md items-center gap-2 p-8 text-center **:data-[slot=card-blur]:bg-zinc-950/90">
      <h1 class="text-2xl font-semibold tracking-tight">
        Página não encontrada
      </h1>
      <p class="text-sm text-zinc-200">
        {{ notFoundMessage }}
      </p>
    </Card>
  </main>
</template>

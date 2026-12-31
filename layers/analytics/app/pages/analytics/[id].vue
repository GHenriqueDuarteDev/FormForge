<script setup lang="ts">
import { ExternalLink, RotateCcw } from '@lucide/vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const landingPageId = computed(() => route.params.id as string)

const { analytics, pending, error, refresh } = await useLandingPageAnalytics(landingPageId)
const { landingPage } = await useLandingPage(landingPageId)
const {
  submissions,
  metaData,
  offerId,
  pending: submissionsPending,
  canPreviousPage,
  canNextPage,
  previousPage,
  nextPage,
} = await useLandingPageSubmissions(landingPageId)

const isPublished = computed(() => analytics.value?.landingPage.status === 'PUBLISHED')
const offerDetails = computed(() => landingPage.value?.offers ?? [])

const breadcrumbItems = computed(() =>
  buildLandingPageBreadcrumb({
    landingPageId: landingPageId.value,
    title: landingPage.value?.title ?? analytics.value?.landingPage.title,
    section: 'analytics',
  }),
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <AppBreadcrumb :items="breadcrumbItems" />

    <div
      v-if="error"
      class="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
    >
      <p>Não foi possível carregar as análises da landing page.</p>
      <Button
        class="mt-3"
        variant="outline"
        @click="refresh()"
      >
        <RotateCcw />
        Tentar novamente
      </Button>
    </div>

    <div
      v-else-if="pending && !analytics"
      class="text-sm text-muted-foreground"
    >
      Carregando análises...
    </div>

    <template v-else-if="analytics">
      <div class="flex flex-col gap-4 px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-semibold tracking-tight">
            Análise de desempenho da LP
          </h1>
          <p class="text-sm text-muted-foreground">
            {{ analytics.landingPage.title }}
          </p>
          <p class="text-sm text-muted-foreground">
            {{ analytics.feedback.message }}
          </p>
        </div>

        <Button
          v-if="isPublished"
          as-child
          variant="outline"
        >
          <NuxtLink
            :to="`/p/${analytics.landingPage.slug}`"
            target="_blank"
          >
            <ExternalLink />
            Página pública
          </NuxtLink>
        </Button>
        <Button
          v-else
          variant="outline"
          disabled
        >
          <ExternalLink />
          Página pública
        </Button>
      </div>

      <AnalyticsKpiCards :kpis="analytics.kpis" />

      <div class="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <AnalyticsOfferPerformance
          :offers="analytics.offers"
          :selected-offer-id="offerId"
          @select="offerId = $event"
        />
        <AnalyticsVersionHistory :versions="analytics.versions" />
      </div>

      <AnalyticsSubmissionsTable
        v-model:offer-id="offerId"
        :landing-page-id="analytics.landingPage.id"
        :slug="analytics.landingPage.slug"
        :offers="analytics.offers"
        :offer-details="offerDetails"
        :submissions="submissions"
        :meta-data="metaData"
        :pending="submissionsPending"
        :can-previous-page="canPreviousPage"
        :can-next-page="canNextPage"
        @previous="previousPage"
        @next="nextPage"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import type { LandingPageStatus } from '#shared/types/landing-page'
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

const statusLabel: Record<LandingPageStatus, string> = {
  DRAFT: 'Rascunho',
  PUBLISHED: 'Publicada',
  UNPUBLISHED: 'Despublicada',
}

const statusBadgeVariant: Record<LandingPageStatus, 'online' | 'offline' | 'draft'> = {
  DRAFT: 'draft',
  PUBLISHED: 'online',
  UNPUBLISHED: 'offline',
}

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

    <AnalyticsPageSkeleton v-else-if="pending && !analytics" />

    <template v-else-if="analytics">
      <AppPageHeader :title="analytics.landingPage.title">
        <template #description>
          <span class="flex flex-col gap-2">
            <span class="flex flex-wrap items-center gap-2">
              <Badge :variant="statusBadgeVariant[analytics.kpis.status]">
                {{ statusLabel[analytics.kpis.status] }}
              </Badge>
              <span>Atualizada em {{ formatDate(analytics.kpis.updatedAt) }}</span>
            </span>
            <span>{{ analytics.feedback.message }}</span>
          </span>
        </template>
        <template #actions>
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
        </template>
      </AppPageHeader>

      <AnalyticsKpiCards :kpis="analytics.kpis" />

      <div class="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <AnalyticsOfferPerformance
          :offers="analytics.offers"
          :landing-page-id="analytics.landingPage.id"
          :selected-offer-id="offerId"
          @select="offerId = $event"
        />
        <AnalyticsVersionHistory
          :versions="analytics.versions"
          :landing-page-id="analytics.landingPage.id"
        />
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

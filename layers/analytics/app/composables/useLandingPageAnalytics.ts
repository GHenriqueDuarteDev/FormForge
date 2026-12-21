import type { LandingPageAnalyticsResponse } from '#shared/types/analytics'
import type { ApiSuccess } from '#shared/types/api'

export async function useLandingPageAnalytics(landingPageId: MaybeRefOrGetter<string>) {
  const id = computed(() => toValue(landingPageId))

  const { data, pending, error, refresh } = await useFetch<
    ApiSuccess<LandingPageAnalyticsResponse>
  >(() => `/api/landing-pages/${id.value}/analytics`, {
    key: computed(() => `landing-page-analytics-${id.value}`),
    watch: [id],
  })

  const analytics = computed(() => data.value?.data ?? null)

  return {
    analytics,
    pending,
    error,
    refresh,
  }
}

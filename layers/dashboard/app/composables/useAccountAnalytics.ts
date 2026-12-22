import type { AccountAnalyticsResponse } from '#shared/types/analytics'
import type { ApiSuccess } from '#shared/types/api'

export async function useAccountAnalytics() {
  const { data, pending, error, refresh } = await useFetch<
    ApiSuccess<AccountAnalyticsResponse>
  >('/api/landing-pages/analytics', {
    key: 'account-analytics',
  })

  const analytics = computed(() => data.value?.data ?? null)

  return {
    analytics,
    pending,
    error,
    refresh,
  }
}

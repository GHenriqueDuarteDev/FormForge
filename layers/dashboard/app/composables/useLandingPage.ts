import type { ApiSuccess } from '#shared/types/api'
import type { LandingPageListItemDetails } from '#shared/types/landing-page'

function resolveLandingPageId(landingPageId: MaybeRefOrGetter<string | string[]>) {
  const value = toValue(landingPageId)
  return Array.isArray(value) ? value[0] ?? '' : value
}

export async function useLandingPage(
  landingPageId: MaybeRefOrGetter<string | string[]>,
) {
  const id = computed(() => resolveLandingPageId(landingPageId))

  const { data, pending, error, refresh } = await useFetch<
    ApiSuccess<LandingPageListItemDetails>
  >(() => `/api/landing-pages/${id.value}`, {
    key: computed(() => `landing-page-details-${id.value}`),
    watch: [id],
  })

  const landingPage = computed(() => data.value?.data ?? null)

  return {
    landingPage,
    pending,
    error,
    refresh,
  }
}

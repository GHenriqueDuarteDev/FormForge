import type { ApiSuccess } from '#shared/types/api'
import type { PaginatedResult, PaginationMeta } from '#shared/types/pagination'

const emptyMeta: PaginationMeta = {
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 0,
}

export async function useLandingPages(initialQuery?: {
  page?: number
  pageSize?: number
}) {
  const page = ref(initialQuery?.page ?? 1)
  const pageSize = ref(initialQuery?.pageSize ?? 10)

  const { data, pending, error, refresh } = await useFetch<
    ApiSuccess<PaginatedResult<LandingPageListItem>>
  >('/api/landing-pages', {
    key: 'landing-pages-list',
    query: {
      page,
      pageSize,
    },
  })

  const landingPages = computed(() => data.value?.data.items ?? [])
  const metaData = computed(() => data.value?.data.meta ?? emptyMeta)

  const canPreviousPage = computed(() => metaData.value.page > 1)
  const canNextPage = computed(
    () => metaData.value.page < metaData.value.totalPages,
  )

  function previousPage() {
    if (!canPreviousPage.value) return
    page.value -= 1
  }

  function nextPage() {
    if (!canNextPage.value) return
    page.value += 1
  }

  return {
    landingPages,
    metaData,
    page,
    pageSize,
    pending,
    error,
    refresh,
    canPreviousPage,
    canNextPage,
    previousPage,
    nextPage,
  }
}

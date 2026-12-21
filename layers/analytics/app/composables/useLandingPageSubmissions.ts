import type { ApiSuccess } from '#shared/types/api'
import type { PaginatedResult, PaginationMeta } from '#shared/types/pagination'
import type { SubmissionListItem } from '#shared/types/submissions'

const emptyMeta: PaginationMeta = {
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 0,
}

export async function useLandingPageSubmissions(landingPageId: MaybeRefOrGetter<string>) {
  const id = computed(() => toValue(landingPageId))
  const page = ref(1)
  const pageSize = 10
  const offerId = ref<string | undefined>(undefined)

  const { data, pending, error } = await useFetch<
    ApiSuccess<PaginatedResult<SubmissionListItem>>
  >(() => `/api/landing-pages/${id.value}/submissions`, {
    key: computed(() => `landing-page-submissions-${id.value}`),
    query: {
      page,
      pageSize,
      offerId,
    },
  })

  const submissions = computed(() => data.value?.data.items ?? [])
  const metaData = computed(() => data.value?.data.meta ?? emptyMeta)

  const canPreviousPage = computed(() => metaData.value.page > 1)
  const canNextPage = computed(() => metaData.value.page < metaData.value.totalPages)

  watch(offerId, () => {
    page.value = 1
  })

  function previousPage() {
    if (!canPreviousPage.value) return
    page.value -= 1
  }

  function nextPage() {
    if (!canNextPage.value) return
    page.value += 1
  }

  return {
    submissions,
    metaData,
    offerId,
    pending,
    error,
    canPreviousPage,
    canNextPage,
    previousPage,
    nextPage,
  }
}

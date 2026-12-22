import type { ApiSuccess } from '#shared/types/api'
import type { FormTemplateListItem } from '#shared/types/form-templates'

export function useFormTemplates() {
  const { data, pending, error, refresh } = useFetch<ApiSuccess<FormTemplateListItem[]>>(
    '/api/form-templates',
    {
      key: 'form-templates',
      lazy: true,
    },
  )

  const formTemplates = computed(() => data.value?.data ?? [])

  return {
    formTemplates,
    pending,
    error,
    refresh,
  }
}

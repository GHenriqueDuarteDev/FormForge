import type { ExportFormat } from '#shared/types/analytics'

export function useExportSubmissions() {
  const pending = ref(false)
  const errorMessage = ref<string | null>(null)

  async function exportSubmissions(params: {
    landingPageId: string
    offerId: string
    slug: string
    format: ExportFormat
  }) {
    pending.value = true
    errorMessage.value = null

    try {
      const file = await $fetch<Blob>(
        `/api/landing-pages/${params.landingPageId}/export`,
        {
          query: {
            offerId: params.offerId,
            format: params.format,
          },
          responseType: 'blob',
        },
      )

      const url = URL.createObjectURL(file)
      const link = document.createElement('a')
      link.href = url
      link.download = `${params.slug}-${params.offerId}.${params.format}`
      link.click()
      URL.revokeObjectURL(url)

      return true
    }
    catch (error) {
      errorMessage.value = getFetchErrorMessage(
        error,
        'Não foi possível exportar as inscrições.',
      )
      return false
    }
    finally {
      pending.value = false
    }
  }

  return {
    pending,
    errorMessage,
    exportSubmissions,
  }
}

import type { ApiSuccess } from '#shared/types/api'
import type { DeleteLandingPageResponse } from '#shared/types/landing-page'

export function useDeleteLandingPage() {
  const pending = ref(false)
  const errorMessage = ref<string | null>(null)

  async function deleteLandingPage(landingPageId: string) {
    pending.value = true
    errorMessage.value = null

    try {
      await $fetch<ApiSuccess<DeleteLandingPageResponse>>(
        `/api/landing-pages/${landingPageId}`,
        { method: 'DELETE' },
      )

      return true
    }
    catch (error) {
      errorMessage.value = getFetchErrorMessage(
        error,
        'Não foi possível excluir a página.',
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
    deleteLandingPage,
  }
}

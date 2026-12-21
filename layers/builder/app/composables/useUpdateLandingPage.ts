import type { ApiSuccess } from '#shared/types/api'
import type { UpdateLandingPageBody } from '#shared/schemas/landing-page.schema'
import type { UpdateLandingPageResponse } from '#shared/types/landing-page'

export function useUpdateLandingPage() {
  const pending = ref(false)
  const errorMessage = ref<string | null>(null)

  async function updateLandingPage(landingPageId: string, input: UpdateLandingPageBody) {
    pending.value = true
    errorMessage.value = null

    try {
      await $fetch<ApiSuccess<UpdateLandingPageResponse>>(
        `/api/landing-pages/${landingPageId}`,
        {
          method: 'PATCH',
          body: input,
        },
      )

      return true
    }
    catch (error) {
      errorMessage.value = getFetchErrorMessage(
        error,
        'Não foi possível salvar as alterações.',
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
    updateLandingPage,
  }
}

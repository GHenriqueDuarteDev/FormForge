import type { ApiSuccess } from '#shared/types/api'
import type { CreateLandingPageBody } from '#shared/schemas/landing-page.schema'
import type { CreateLandingPageResponse } from '#shared/types/landing-page'

export function useCreateLandingPage() {
  const pending = ref(false)
  const errorMessage = ref<string | null>(null)

  async function createLandingPage(input: CreateLandingPageBody) {
    pending.value = true
    errorMessage.value = null

    try {
      const response = await $fetch<ApiSuccess<CreateLandingPageResponse>>(
        '/api/landing-pages',
        {
          method: 'POST',
          body: input,
        },
      )

      return response.data.landingPageId
    }
    catch (error) {
      errorMessage.value = getFetchErrorMessage(
        error,
        'Não foi possível criar a página.',
      )
      return null
    }
    finally {
      pending.value = false
    }
  }

  return {
    pending,
    errorMessage,
    createLandingPage,
  }
}

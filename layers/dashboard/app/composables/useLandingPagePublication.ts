import type { ApiSuccess } from '#shared/types/api'
import type {
  PublishLandingPageResponse,
  UnpublishLandingPageResponse,
} from '#shared/types/landing-page'

export function useLandingPagePublication() {
  const pending = ref(false)
  const errorMessage = ref<string | null>(null)

  async function publish(landingPageId: string) {
    pending.value = true
    errorMessage.value = null

    try {
      await $fetch<ApiSuccess<PublishLandingPageResponse>>(
        `/api/landing-pages/${landingPageId}/publish`,
        { method: 'POST' },
      )

      return true
    }
    catch (error) {
      errorMessage.value = getFetchErrorMessage(
        error,
        'Não foi possível publicar a página.',
      )
      return false
    }
    finally {
      pending.value = false
    }
  }

  async function unpublish(landingPageId: string) {
    pending.value = true
    errorMessage.value = null

    try {
      await $fetch<ApiSuccess<UnpublishLandingPageResponse>>(
        `/api/landing-pages/${landingPageId}/unpublish`,
        { method: 'POST' },
      )

      return true
    }
    catch (error) {
      errorMessage.value = getFetchErrorMessage(
        error,
        'Não foi possível despublicar a página.',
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
    publish,
    unpublish,
  }
}

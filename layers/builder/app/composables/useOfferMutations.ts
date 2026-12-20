import type { ApiSuccess } from '#shared/types/api'
import type { CreateOfferBody, UpdateOfferBody } from '#shared/schemas/offers.schema'
import type { ApplyFormTemplateResponse } from '#shared/types/form-templates'
import type {
  CreateOfferResponse,
  DeleteOfferResponse,
  UpdateOfferResponse,
} from '#shared/types/offers'

export function useOfferMutations() {
  const pending = ref(false)
  const errorMessage = ref<string | null>(null)

  async function run<T>(request: () => Promise<T>, fallbackMessage: string) {
    pending.value = true
    errorMessage.value = null

    try {
      return await request()
    }
    catch (error) {
      errorMessage.value = getFetchErrorMessage(error, fallbackMessage)
      return null
    }
    finally {
      pending.value = false
    }
  }

  async function createOffer(landingPageId: string, input: CreateOfferBody) {
    const response = await run(
      () => $fetch<ApiSuccess<CreateOfferResponse>>(
        `/api/landing-pages/${landingPageId}/offers`,
        { method: 'POST', body: input },
      ),
      'Não foi possível criar a oferta.',
    )

    return response?.data.offerId ?? null
  }

  async function updateOffer(landingPageId: string, offerId: string, input: UpdateOfferBody) {
    const response = await run(
      () => $fetch<ApiSuccess<UpdateOfferResponse>>(
        `/api/landing-pages/${landingPageId}/offers/${offerId}`,
        { method: 'PATCH', body: input },
      ),
      'Não foi possível salvar a oferta.',
    )

    return response !== null
  }

  async function deleteOffer(landingPageId: string, offerId: string) {
    const response = await run(
      () => $fetch<ApiSuccess<DeleteOfferResponse>>(
        `/api/landing-pages/${landingPageId}/offers/${offerId}`,
        { method: 'DELETE' },
      ),
      'Não foi possível excluir a oferta.',
    )

    return response !== null
  }

  async function applyFormTemplate(landingPageId: string, offerId: string, templateId: string) {
    const response = await run(
      () => $fetch<ApiSuccess<ApplyFormTemplateResponse>>(
        `/api/landing-pages/${landingPageId}/offers/${offerId}/apply-template`,
        { method: 'POST', body: { templateId } },
      ),
      'Não foi possível aplicar o template.',
    )

    return response !== null
  }

  return {
    pending,
    errorMessage,
    createOffer,
    updateOffer,
    deleteOffer,
    applyFormTemplate,
  }
}

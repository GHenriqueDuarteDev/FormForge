import {
  LandingPageOfferParamsSchema,
  ReorderOfferFormFieldsBodySchema,
} from '#shared/schemas/offers.schema'
import { reorderOfferFormFields } from '~~/server/services/offers/offers.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id: landingPageId, offerId } = await getValidatedRouterParams(
    event,
    LandingPageOfferParamsSchema.parse,
  )
  const { fieldIds } = await readValidatedBody(event, ReorderOfferFormFieldsBodySchema.parse)

  const result = await reorderOfferFormFields(
    session.user.id,
    landingPageId,
    offerId,
    fieldIds,
  )

  return apiOk(result)
})

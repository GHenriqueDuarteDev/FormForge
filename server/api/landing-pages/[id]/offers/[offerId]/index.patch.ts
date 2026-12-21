import { LandingPageOfferParamsSchema, UpdateOfferBodySchema } from '#shared/schemas/offers.schema'
import { updateOffer } from '~~/server/services/offers/offers.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id: landingPageId, offerId } = await getValidatedRouterParams(
    event,
    LandingPageOfferParamsSchema.parse,
  )
  const data = await readValidatedBody(event, UpdateOfferBodySchema.parse)

  const result = await updateOffer(session.user.id, landingPageId, offerId, data)

  return apiOk(result)
})

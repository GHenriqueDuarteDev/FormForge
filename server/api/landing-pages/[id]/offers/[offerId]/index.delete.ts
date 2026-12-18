import { LandingPageOfferParamsSchema } from '#shared/schemas/offers.schema'
import { removeOffer } from '~~/server/services/offers/offers.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id: landingPageId, offerId } = await getValidatedRouterParams(
    event,
    LandingPageOfferParamsSchema.parse,
  )

  const result = await removeOffer(session.user.id, landingPageId, offerId)

  return apiOk(result)
})

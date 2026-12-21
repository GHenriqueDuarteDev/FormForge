import { LandingPageIdParamSchema } from '#shared/schemas/landing-page.schema'
import { CreateOfferBodySchema } from '#shared/schemas/offers.schema'
import { createOffer } from '~~/server/services/offers/offers.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id } = await getValidatedRouterParams(event, LandingPageIdParamSchema.parse)

  const data = await readValidatedBody(event, CreateOfferBodySchema.parse)

  const result = await createOffer(session.user.id, id, data)

  return apiOk(result)
})

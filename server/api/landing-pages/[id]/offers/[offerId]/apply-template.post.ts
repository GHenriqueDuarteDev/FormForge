import { ApplyFormTemplateBodySchema } from '#shared/schemas/form-templates.schema'
import { LandingPageOfferParamsSchema } from '#shared/schemas/offers.schema'
import { applyFormTemplateToOffer } from '~~/server/services/form-templates/form-template.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id: landingPageId, offerId } = await getValidatedRouterParams(
    event,
    LandingPageOfferParamsSchema.parse,
  )
  const data = await readValidatedBody(event, ApplyFormTemplateBodySchema.parse)

  const result = await applyFormTemplateToOffer(
    session.user.id,
    landingPageId,
    offerId,
    data,
  )

  return apiOk(result)
})

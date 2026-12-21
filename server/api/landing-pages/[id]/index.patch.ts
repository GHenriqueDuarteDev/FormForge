import { updateLandingPage } from '~~/server/services/landing-pages/landing-page.service'
import { LandingPageIdParamSchema, UpdateLandingPageBodySchema } from '~~/shared/schemas/landing-page.schema'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const data = await readValidatedBody(event, UpdateLandingPageBodySchema.parse)

  const { id } = await getValidatedRouterParams(event, LandingPageIdParamSchema.parse)

  const result = await updateLandingPage(session.user.id, id, data)

  return apiOk(result)
})

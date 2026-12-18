import { removeLandingPage } from '~~/server/services/landing-pages/landing-page.service'
import { LandingPageIdParamSchema } from '~~/shared/schemas/landing-page.schema'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id } = await getValidatedRouterParams(event, LandingPageIdParamSchema.parse)

  const result = await removeLandingPage(session.user.id, id)

  return apiOk(result)
})

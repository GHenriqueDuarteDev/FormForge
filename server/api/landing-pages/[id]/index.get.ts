import { LandingPageIdParamSchema } from '#shared/schemas/landing-page.schema'
import { listLandingPageById } from '~~/server/services/landing-pages/landing-page.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id } = await getValidatedRouterParams(event, LandingPageIdParamSchema.parse)

  const landingPage = await listLandingPageById(session.user.id, id)

  return apiOk(landingPage)
})

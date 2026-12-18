import { LandingPageIdParamSchema } from '#shared/schemas/landing-page.schema'
import { getLandingPageAnalytics } from '~~/server/services/analytics/analytics.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id } = await getValidatedRouterParams(event, LandingPageIdParamSchema.parse)

  const analytics = await getLandingPageAnalytics(session.user.id, id)

  return apiOk(analytics)
})

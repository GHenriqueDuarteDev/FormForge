import { LandingPageIdParamSchema } from '#shared/schemas/landing-page.schema'
import { ListSubmissionsQuerySchema } from '#shared/schemas/analytics.schema'
import { listLandingPageSubmissions } from '~~/server/services/analytics/analytics.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id } = await getValidatedRouterParams(event, LandingPageIdParamSchema.parse)
  const query = await getValidatedQuery(event, ListSubmissionsQuerySchema.parse)

  const result = await listLandingPageSubmissions(session.user.id, id, query)

  return apiOk(result)
})

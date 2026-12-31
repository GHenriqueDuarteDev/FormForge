import { listLandingPages } from '~~/server/services/landing-pages/landing-page.service'
import { ListLandingPagesQuerySchema } from '#shared/schemas/landing-page.schema'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const query = await getValidatedQuery(event, ListLandingPagesQuerySchema.parse)

  const result = await listLandingPages(session.user.id, query)

  return apiOk(result)
})

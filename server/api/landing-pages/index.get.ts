import { listLandingPages } from '~~/server/services/landing-pages/landing-page.service'
import { PaginationQuerySchema } from '~~/shared/schemas/pagination.schema'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const pagination = await getValidatedQuery(event, PaginationQuerySchema.parse)

  const result = await listLandingPages(session.user.id, pagination)

  return apiOk(result)
})

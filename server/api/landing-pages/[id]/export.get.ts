import { LandingPageIdParamSchema } from '#shared/schemas/landing-page.schema'
import { ExportSubmissionsQuerySchema } from '#shared/schemas/analytics.schema'
import { exportLandingPageSubmissions } from '~~/server/services/analytics/analytics.service'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id } = await getValidatedRouterParams(event, LandingPageIdParamSchema.parse)
  const query = await getValidatedQuery(event, ExportSubmissionsQuerySchema.parse)

  const file = await exportLandingPageSubmissions(session.user.id, id, query)

  setHeader(event, 'Content-Type', file.contentType)
  setHeader(
    event,
    'Content-Disposition',
    `attachment; filename="${file.filename}"`,
  )

  return file.body
})

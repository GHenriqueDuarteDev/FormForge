import { getAccountAnalytics } from '~~/server/services/analytics/account-analytics.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const analytics = await getAccountAnalytics(session.user.id)

  return apiOk(analytics)
})

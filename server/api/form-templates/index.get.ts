import { listFormTemplates } from '~~/server/services/form-templates/form-template.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const result = await listFormTemplates(session.user.id)

  return apiOk(result)
})

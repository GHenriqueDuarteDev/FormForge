import { CreateFormTemplateBodySchema } from '#shared/schemas/form-templates.schema'
import { createFormTemplate } from '~~/server/services/form-templates/form-template.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const data = await readValidatedBody(event, CreateFormTemplateBodySchema.parse)

  const result = await createFormTemplate(session.user.id, data)

  return apiOk(result)
})

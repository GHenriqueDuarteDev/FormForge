import { FormTemplateIdParamSchema } from '#shared/schemas/form-templates.schema'
import { removeFormTemplate } from '~~/server/services/form-templates/form-template.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id } = await getValidatedRouterParams(event, FormTemplateIdParamSchema.parse)

  const result = await removeFormTemplate(session.user.id, id)

  return apiOk(result)
})

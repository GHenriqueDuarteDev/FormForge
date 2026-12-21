import {
  FormTemplateIdParamSchema,
  UpdateFormTemplateBodySchema,
} from '#shared/schemas/form-templates.schema'
import { updateFormTemplate } from '~~/server/services/form-templates/form-template.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const { id } = await getValidatedRouterParams(event, FormTemplateIdParamSchema.parse)

  const data = await readValidatedBody(event, UpdateFormTemplateBodySchema.parse)

  const result = await updateFormTemplate(session.user.id, id, data)

  return apiOk(result)
})

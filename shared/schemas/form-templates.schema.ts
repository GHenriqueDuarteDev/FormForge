import { z } from 'zod'
import { DynamicFormFieldSchema } from './form-fields.schema'

export const FormTemplateIdParamSchema = z.object({
  id: z
    .string({ message: 'Informe o ID do template' })
    .trim()
    .min(1, { message: 'Informe o ID do template' })
    .max(128, { message: 'ID do template inválido' }),
})

export type FormTemplateIdParam = z.infer<typeof FormTemplateIdParamSchema>

const FormTemplateNameSchema = z
  .string({ message: 'Informe o nome do template' })
  .trim()
  .min(1, { message: 'Informe o nome do template' })
  .max(255, { message: 'Nome do template inválido' })

export const CreateFormTemplateBodySchema = z.object({
  name: FormTemplateNameSchema,
  fields: z
    .array(DynamicFormFieldSchema)
    .min(1, { message: 'Informe ao menos um campo no template' }),
})

export type CreateFormTemplateBody = z.infer<typeof CreateFormTemplateBodySchema>

export const UpdateFormTemplateBodySchema = z
  .object({
    name: FormTemplateNameSchema.optional(),
    fields: z.array(DynamicFormFieldSchema).min(1).optional(),
  })
  .refine(data => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar',
  })

export type UpdateFormTemplateBody = z.infer<typeof UpdateFormTemplateBodySchema>

export const ApplyFormTemplateBodySchema = z.object({
  templateId: z
    .string({ message: 'Informe o ID do template' })
    .trim()
    .min(1, { message: 'Informe o ID do template' })
    .max(128, { message: 'ID do template inválido' }),
})

export type ApplyFormTemplateBody = z.infer<typeof ApplyFormTemplateBodySchema>

import { z } from 'zod'
import { DYNAMIC_FIELD_TYPES } from '../constants/field-types'

export const DynamicFormFieldSchema = z.object({
  id: z
    .string({ message: 'Informe o ID do campo' })
    .trim()
    .min(1, { message: 'Informe o ID do campo' })
    .max(128, { message: 'ID do campo inválido' }),
  label: z
    .string({ message: 'Informe o rótulo do campo' })
    .trim()
    .min(1, { message: 'Informe o rótulo do campo' })
    .max(255, { message: 'Rótulo do campo inválido' }),
  placeholder: z
    .string({ message: 'Informe o placeholder do campo' })
    .trim()
    .max(255, { message: 'Placeholder do campo inválido' })
    .optional(),
  type: z.enum(DYNAMIC_FIELD_TYPES, {
    message: 'Informe um tipo de campo válido',
  }),
  required: z.boolean({ message: 'Informe se o campo é obrigatório' }),
  options: z.array(z.string().trim().min(1)).optional(),
  validation: z
    .object({
      minLength: z.number().int().nonnegative().optional(),
      maxLength: z.number().int().positive().optional(),
      regexPattern: z.string().optional(),
      regexErrorMessage: z.string().optional(),
    })
    .optional(),
  order: z
    .number({ message: 'Informe a ordem do campo' })
    .int({ message: 'A ordem do campo deve ser um número inteiro' })
    .nonnegative({ message: 'A ordem do campo deve ser maior ou igual a zero' }),
})

export type DynamicFormFieldBody = z.infer<typeof DynamicFormFieldSchema>

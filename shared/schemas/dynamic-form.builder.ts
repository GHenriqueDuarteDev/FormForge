import { z } from 'zod'
import type { DynamicFormField } from '../types/form-fields'

export function buildDynamicZodSchema(fields: DynamicFormField[]) {
  const shape: Record<string, z.ZodTypeAny> = {}

  for (const field of fields) {
    shape[field.id] = buildFieldSchema(field)
  }

  return z.object(shape)
}

function buildFieldSchema(field: DynamicFormField): z.ZodTypeAny {
  if (field.type === 'checkbox') {
    const schema = z.boolean({ message: `Informe ${field.label}` })
    return field.required ? schema : schema.optional()
  }

  return buildStringFieldSchema(field)
}

function buildStringFieldSchema(field: DynamicFormField): z.ZodTypeAny {
  let schema = z.string({ message: `Informe ${field.label}` }).trim()

  if (field.type === 'email') {
    schema = schema.email({ message: 'Informe um e-mail válido' })
  }

  if (field.required) {
    schema = schema.min(1, { message: `Informe ${field.label}` })
  }

  const minLength = field.validation?.minLength
  if (minLength !== undefined) {
    schema = schema.min(minLength, {
      message: `${field.label} deve ter no mínimo ${minLength} caracteres`,
    })
  }

  const maxLength = field.validation?.maxLength
  if (maxLength !== undefined) {
    schema = schema.max(maxLength, {
      message: `${field.label} deve ter no máximo ${maxLength} caracteres`,
    })
  }

  const pattern = field.validation?.regexPattern
  if (pattern) {
    try {
      const regex = new RegExp(pattern)
      schema = schema.regex(regex, {
        message: field.validation?.regexErrorMessage ?? `${field.label} está em formato inválido`,
      })
    }
    catch {
      // Pattern inválido no snapshot não pode derrubar a inscrição.
    }
  }

  let result: z.ZodTypeAny = schema

  if (field.type === 'select' || field.type === 'radio') {
    const options = field.options ?? []
    result = schema.refine(value => options.includes(value), {
      message: `Selecione uma opção válida para ${field.label}`,
    })
  }

  if (!field.required) {
    return result.optional().or(z.literal(''))
  }

  return result
}

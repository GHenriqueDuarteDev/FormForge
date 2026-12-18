import type { DynamicFormField } from '#shared/types/form-fields'

export function rewriteFormFieldsOrder(
  fields: DynamicFormField[],
  fieldIds: string[],
): DynamicFormField[] | null {
  if (fields.length !== fieldIds.length) {
    return null
  }

  const fieldsById = new Map(fields.map(field => [field.id, field]))

  if (fieldsById.size !== fields.length) {
    return null
  }

  const reordered: DynamicFormField[] = []

  for (const [index, fieldId] of fieldIds.entries()) {
    const field = fieldsById.get(fieldId)

    if (!field) {
      return null
    }

    reordered.push({
      ...field,
      order: index,
    })
  }

  return reordered
}

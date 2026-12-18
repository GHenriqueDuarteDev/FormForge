import type { FormTemplateListItem } from '#shared/types/form-templates'
import type { DynamicFormField } from '#shared/types/form-fields'

type FormTemplateRow = {
  id: string
  name: string
  fields: DynamicFormField[]
  updatedAt: Date
}

export function toFormTemplateListItem(row: FormTemplateRow): FormTemplateListItem {
  return {
    id: row.id,
    name: row.name,
    fields: row.fields,
    updatedAt: row.updatedAt.toISOString(),
  }
}

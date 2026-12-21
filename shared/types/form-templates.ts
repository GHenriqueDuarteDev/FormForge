import type { DynamicFormField } from './form-fields'

export type FormTemplateListItem = {
  id: string
  name: string
  fields: DynamicFormField[]
  updatedAt: string
}

export type CreateFormTemplateResponse = {
  templateId: string
}

export type UpdateFormTemplateResponse = {
  templateId: string
}

export type DeleteFormTemplateResponse = {
  deleted: boolean
}

export type ApplyFormTemplateResponse = {
  offerId: string
}

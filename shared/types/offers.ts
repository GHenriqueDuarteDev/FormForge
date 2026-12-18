import type { DynamicFormField } from './form-fields'

export type OfferListItem = {
  id: string
  title: string
  summary: string | null
  locationOrFormat: string | null
  maxSlots: number | null
  formFieldsSchema: DynamicFormField[]
  displayOrder: number
}

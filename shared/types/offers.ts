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

export type CreateOfferResponse = {
  offerId: string
}

export type UpdateOfferResponse = {
  offerId: string
}

export type DeleteOfferResponse = {
  deleted: boolean
}

export type ReorderOfferFormFieldsResponse = {
  offerId: string
}

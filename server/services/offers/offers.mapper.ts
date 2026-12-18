import type { OfferListItem } from '#shared/types/offers'
import type { DynamicFormField } from '#shared/types/form-fields'

type OfferListRow = {
  id: string
  title: string
  summary: string | null
  locationOrFormat: string | null
  maxSlots: number | null
  formFieldsSchema: DynamicFormField[]
  displayOrder: number
}

export function toOfferListItem(row: OfferListRow): OfferListItem {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    locationOrFormat: row.locationOrFormat,
    maxSlots: row.maxSlots,
    formFieldsSchema: row.formFieldsSchema,
    displayOrder: row.displayOrder,
  }
}

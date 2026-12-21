import type { DynamicFormField, ThemeConfig } from './form-fields'

export type SnapshotItem = {
  id: string
  landingPageId: string
  versionNumber: number
  publishedAt: string
}

export type SnapshotFrozenPayload = {
  id: string
  slug: string
  title: string
  description: string | null
  themeConfig: ThemeConfig
  institution?: {
    name: string
    url: string | null
  } | null
  offers: Array<{
    id: string
    title: string
    summary: string | null
    locationOrFormat: string | null
    maxSlots: number | null
    formFieldsSchema: DynamicFormField[]
    displayOrder: number
  }>
}

export type CreateSnapshotResponse = {
  snapshotId: string
}

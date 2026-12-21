import type { ThemeConfig } from './form-fields'
import type { OfferListItem } from './offers'
import type { SnapshotFrozenPayload, SnapshotItem } from './snapshots'

export type LandingPageStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED'

export type LandingPageListItem = {
  id: string
  title: string
  slug: string
  status: LandingPageStatus
  updatedAt: string
}

export type LandingPageListItemDetails = {
  id: string
  title: string
  slug: string
  description: string | null
  status: LandingPageStatus
  themeConfig: ThemeConfig
  activeSnapshotId: string | null
  totalViews: number
  updatedAt: string
  offers: OfferListItem[]
  snapshots: SnapshotItem[]
}

export type PublishLandingPageResponse = {
  snapshotId: string
  landingPageId: string
}

export type UnpublishLandingPageResponse = {
  unpublished: boolean
}

export type CreateLandingPageResponse = {
  landingPageId: string
}

export type UpdateLandingPageResponse = {
  landingPageId: string
}

export type DeleteLandingPageResponse = {
  deleted: boolean
}

export type PublicLandingPageResponse = {
  snapshotId: string
  versionNumber: number
  payload: SnapshotFrozenPayload
}

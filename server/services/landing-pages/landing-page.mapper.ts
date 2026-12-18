import type {
  LandingPageListItem,
  LandingPageListItemDetails,
  LandingPageStatus,
} from '#shared/types/landing-page'
import type { ThemeConfig } from '#shared/types/form-fields'

type LandingPageListRow = {
  id: string
  title: string
  slug: string
  status: LandingPageStatus
  updatedAt: Date
}

type LandingPageDetails = {
  id: string
  title: string
  slug: string
  description: string | null
  status: LandingPageStatus
  themeConfig: ThemeConfig
  activeSnapshotId: string | null
  totalViews: number
  updatedAt: Date
}

export function toLandingPageListItem(
  row: LandingPageListRow,
): LandingPageListItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    updatedAt: row.updatedAt.toISOString(),
  }
}

export function toLandingPageItemDetails(
  data: LandingPageDetails,
): Omit<LandingPageListItemDetails, 'offers' | 'snapshots'> {
  return {
    id: data.id,
    title: data.title,
    slug: data.slug,
    description: data.description,
    status: data.status,
    themeConfig: data.themeConfig,
    activeSnapshotId: data.activeSnapshotId,
    totalViews: data.totalViews,
    updatedAt: data.updatedAt.toISOString(),
  }
}

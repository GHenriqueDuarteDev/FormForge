import type {
  LandingPageListItem,
  LandingPageStatus,
} from '#shared/types/landing-page'

type LandingPageListRow = {
  id: string
  title: string
  slug: string
  status: LandingPageStatus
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

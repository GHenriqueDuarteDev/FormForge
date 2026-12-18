export type LandingPageStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED'

export type LandingPageListItem = {
  id: string
  title: string
  slug: string
  status: LandingPageStatus
  updatedAt: string
}

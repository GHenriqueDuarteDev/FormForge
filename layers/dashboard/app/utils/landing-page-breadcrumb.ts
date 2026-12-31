export type LandingPageBreadcrumbSection = 'details' | 'builder' | 'analytics'

export interface LandingPageBreadcrumbItem {
  label: string
  to?: string
}

const LOADING_TITLE = '…'

export function buildLandingPageBreadcrumb(params: {
  landingPageId: string
  title: string | null | undefined
  section: LandingPageBreadcrumbSection
}): LandingPageBreadcrumbItem[] {
  const title = params.title?.trim() || LOADING_TITLE
  const detailsPath = `/landing-pages/${params.landingPageId}`

  const items: LandingPageBreadcrumbItem[] = [
    { label: 'Landing Pages', to: '/' },
  ]

  if (params.section === 'details') {
    items.push({ label: title })
    return items
  }

  items.push({ label: title, to: detailsPath })
  items.push({
    label: params.section === 'builder' ? 'Builder' : 'Análises',
  })

  return items
}

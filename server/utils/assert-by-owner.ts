import { findLandingPagesById } from '../repositories/landing-pages/landing-page.repository'

export async function assertLandingPageOwnedByUser(userId: string, landingPageId: string) {
  const [landingPage] = await findLandingPagesById({ userId, landingPageId })
  if (!landingPage) apiFail(404, 'Landing page not found')
  return landingPage
}

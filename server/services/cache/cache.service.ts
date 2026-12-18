import type { PublicLandingPageResponse } from '~~/shared/types/landing-page'

const PUBLIC_LANDING_PAGE_CACHE_TTL = 60 * 60 // 1 hour — safety net; publish invalidates explicitly
const VIEWS_LANDING_PAGE_PREFIX = 'views:landing-page:'

export function publicLandingPageCacheKey(slug: string) {
  return `public:landing-page:${slug}`
}

export function viewsLandingPageKey(landingPageId: string) {
  return `${VIEWS_LANDING_PAGE_PREFIX}${landingPageId}`
}

export function parseViewsLandingPageKey(key: string): string | null {
  if (!key.startsWith(VIEWS_LANDING_PAGE_PREFIX)) {
    return null
  }

  const landingPageId = key.slice(VIEWS_LANDING_PAGE_PREFIX.length)
  return landingPageId || null
}

export async function getCachedPublicLandingPage(
  slug: string,
): Promise<PublicLandingPageResponse | null> {
  const storage = useStorage('cache')
  const cached = await storage.getItem<PublicLandingPageResponse>(
    publicLandingPageCacheKey(slug),
  )

  return cached ?? null
}

export async function setCachedPublicLandingPage(
  slug: string,
  response: PublicLandingPageResponse,
): Promise<void> {
  const storage = useStorage('cache')
  await storage.setItem(publicLandingPageCacheKey(slug), response, {
    ttl: PUBLIC_LANDING_PAGE_CACHE_TTL,
  })
}

export async function invalidateCachedPublicLandingPage(
  slug: string,
): Promise<void> {
  const storage = useStorage('cache')
  await storage.removeItem(publicLandingPageCacheKey(slug))
}

export async function incrementLandingPageViews(
  landingPageId: string,
): Promise<void> {
  const storage = useStorage('cache')
  const key = viewsLandingPageKey(landingPageId)
  const currentViews = (await storage.getItem<number>(key)) ?? 0
  await storage.setItem(key, currentViews + 1)
}

export async function clearLandingPageViewsBuffer(
  landingPageId: string,
): Promise<void> {
  const storage = useStorage('cache')
  await storage.removeItem(viewsLandingPageKey(landingPageId))
}

export async function listViewsLandingPageKeys(): Promise<string[]> {
  const storage = useStorage('cache')
  return storage.getKeys(VIEWS_LANDING_PAGE_PREFIX)
}

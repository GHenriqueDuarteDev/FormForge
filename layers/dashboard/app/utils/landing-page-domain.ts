export function formatLandingPagePublicPath(slug: string) {
  return `/p/${slug}`
}

export function formatLandingPagePublicUrl(slug: string, appUrl: string) {
  return `${appUrl.trim().replace(/\/+$/, '')}${formatLandingPagePublicPath(slug)}`
}

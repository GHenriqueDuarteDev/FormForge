export function formatLandingPageDomain(slug: string, appUrl: string) {
  let domain = appUrl.trim()

  try {
    domain = new URL(domain).host
  }
  catch {
    domain = domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
  }

  return `${slug}.${domain}`
}

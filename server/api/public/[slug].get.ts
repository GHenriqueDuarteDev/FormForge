import { getPublicLandingPageBySlug } from '~~/server/services/landing-pages/landing-page.service'
import { PublicLandingPageSlugParamSchema } from '~~/shared/schemas/landing-page.schema'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const { slug } = await getValidatedRouterParams(event, PublicLandingPageSlugParamSchema.parse)

  const result = await getPublicLandingPageBySlug(slug)

  return apiOk(result)
})

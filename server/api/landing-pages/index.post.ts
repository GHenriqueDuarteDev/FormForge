import { createLandingPage } from '~~/server/services/landing-pages/landing-page.service'
import { CreateLandingPageBodySchema } from '~~/shared/schemas/landing-page.schema'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  const data = await readValidatedBody(event, CreateLandingPageBodySchema.parse)

  const result = await createLandingPage(session.user.id, data)

  return apiOk(result)
})

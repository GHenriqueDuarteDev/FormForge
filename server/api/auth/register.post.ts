import { RegisterBodySchema } from '~~/server/schemas/auth.schema'
import { register } from '~~/server/services/auth/auth.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, RegisterBodySchema.parse)
  const user = await register(body)

  await setUserSession(event, {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  })

  return apiOk({ user })
})

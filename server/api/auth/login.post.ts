import { LoginBodySchema } from '~~/server/schemas/auth.schema'
import { login } from '~~/server/services/auth/auth.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, LoginBodySchema.parse)
  const user = await login(body)

  await setUserSession(event, {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  })

  return apiOk({ user })
})

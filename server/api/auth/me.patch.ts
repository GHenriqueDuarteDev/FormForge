import { UpdateAccountBodySchema } from '~~/server/schemas/auth.schema'
import { updateAccount } from '~~/server/services/auth/auth.service'
import { apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const body = await readValidatedBody(event, UpdateAccountBodySchema.parse)
  const user = await updateAccount(session.user.id, body)

  await setUserSession(event, {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  })

  return apiOk({ user })
})

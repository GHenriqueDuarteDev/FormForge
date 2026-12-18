import { findUserById } from '~~/server/repositories/auth/user.repository'
import { toPublicUser } from '~~/server/services/auth/user.mapper'
import { apiFail, apiOk } from '~~/server/utils/api-response'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const user = await findUserById(session.user.id)

  if (!user) {
    await clearUserSession(event)
    apiFail(401, 'Não autenticado.')
  }

  return apiOk({ user: toPublicUser(user) })
})

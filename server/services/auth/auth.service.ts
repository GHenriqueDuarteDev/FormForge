import type { LoginBody } from '../../schemas/auth.schema'
import { findUserByEmail } from '../../repositories/auth/user.repository'
import { apiFail } from '../../utils/api-response'
import { verifyPassword } from './password'
import { toPublicUser } from './user.mapper'

export async function login(data: LoginBody) {
  const user = await findUserByEmail(data.email)

  if (!user) {
    apiFail(401, 'Credenciais inválidas')
  }

  const ok = await verifyPassword(data.password, user.passwordHash)

  if (!ok) {
    apiFail(401, 'Credenciais inválidas')
  }

  return toPublicUser(user)
}

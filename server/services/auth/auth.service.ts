import type {
  LoginBody,
  RegisterBody,
} from '../../schemas/auth.schema'
import {
  createUser,
  findUserByEmail,
} from '../../repositories/auth/user.repository'
import { apiFail } from '../../utils/api-response'
import { hashPassword, verifyPassword } from './password'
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

export async function register(data: RegisterBody) {
  const existingUser = await findUserByEmail(data.email)

  if (existingUser) {
    apiFail(409, 'Este e-mail já está cadastrado')
  }

  const passwordHash = await hashPassword(data.password)
  const user = await createUser({
    name: data.name,
    email: data.email,
    passwordHash,
    institutionName: data.institutionName,
    institutionUrl: data.institutionUrl ?? null,
  })

  if (!user) {
    apiFail(500, 'Não foi possível criar a conta')
  }

  return toPublicUser(user)
}

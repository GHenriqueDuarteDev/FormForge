import type { PublicUser } from '../../types/user'
import type { UserRow } from '../../repositories/auth/user.repository'

export function toPublicUser(user: UserRow): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    institutionName: user.institutionName,
    institutionUrl: user.institutionUrl,
    createdAt: user.createdAt.toISOString(),
  }
}

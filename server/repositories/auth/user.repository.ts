import { eq } from 'drizzle-orm'
import type { InferSelectModel } from 'drizzle-orm'
import { useDb } from '../../database/connection'
import { users } from '../../database/schema'

export type UserRow = InferSelectModel<typeof users>

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const db = useDb()
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  return user ?? null
}

export async function findUserById(userId: string): Promise<UserRow | null> {
  const db = useDb()
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)

  return user ?? null
}

export async function createUser(data: {
  name: string
  email: string
  passwordHash: string
  institutionName?: string | null
  institutionUrl?: string | null
}): Promise<UserRow | null> {
  const db = useDb()

  const [result] = await db.insert(users).values(data).$returningId()

  if (!result?.id) {
    return null
  }

  return findUserById(result.id)
}

export async function updateUser(
  userId: string,
  data: {
    name: string
    institutionName: string
    institutionUrl: string | null
    passwordHash?: string
  },
): Promise<UserRow | null> {
  const db = useDb()

  const { passwordHash, ...profile } = data

  await db
    .update(users)
    .set(passwordHash ? { ...profile, passwordHash } : profile)
    .where(eq(users.id, userId))

  return findUserById(userId)
}

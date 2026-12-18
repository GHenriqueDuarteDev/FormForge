import 'dotenv/config'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import { hashPassword } from '../services/auth/password'
import { users } from './schema'

const DEMO_EMAIL = 'admin@formforge.demo'
const DEMO_PASSWORD = 'senha123'

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.NUXT_DATABASE_HOST,
    port: Number(process.env.NUXT_DATABASE_PORT ?? 3306),
    user: process.env.NUXT_DATABASE_USER,
    password: process.env.NUXT_DATABASE_PASSWORD,
    database: process.env.NUXT_DATABASE_NAME,
  })

  const db = drizzle(connection)

  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, DEMO_EMAIL))
    .limit(1)

  let userId = existingUser?.id

  if (!userId) {
    const passwordHash = await hashPassword(DEMO_PASSWORD)
    const insertResult = await db.insert(users).values({
      name: 'Admin Demo',
      email: DEMO_EMAIL,
      passwordHash,
    })

    const [createdUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, DEMO_EMAIL))
      .limit(1)

    userId = createdUser?.id

    if (!userId) {
      throw new Error(`Falha ao criar usuário demo. Insert info: ${JSON.stringify(insertResult)}`)
    }

    console.log(`Usuário admin criado: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
  }
  else {
    console.log(`Usuário demo já existe: ${DEMO_EMAIL}`)
  }

  await connection.end()
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})

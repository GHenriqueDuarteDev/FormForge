import 'dotenv/config'
import { count, eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import { hashPassword } from '../services/auth/password'
import { landingPages, users } from './schema'

const DEMO_EMAIL = 'admin@formforge.demo'
const DEMO_PASSWORD = 'senha123'
const LANDING_PAGES_TO_SEED = 25

const statuses = ['DRAFT', 'PUBLISHED', 'UNPUBLISHED'] as const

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

  const [landingPageCount] = await db
    .select({ value: count() })
    .from(landingPages)
    .where(eq(landingPages.userId, userId))

  const currentCount = landingPageCount?.value ?? 0

  if (currentCount < LANDING_PAGES_TO_SEED) {
    const missingCount = LANDING_PAGES_TO_SEED - currentCount
    const values = Array.from({ length: missingCount }, (_, index) => {
      const sequence = currentCount + index + 1
      return {
        userId,
        title: `Landing Page Demo ${sequence}`,
        slug: `landing-page-demo-${sequence}`,
        description: `Página de demonstração número ${sequence} para testar listagem e paginação.`,
        status: statuses[index % statuses.length],
        themeConfig: {
          primaryColor: '#008242',
          secondaryColor: '#3A9F48',
          backgroundColor: '#F4F7F5',
          textColor: '#0A0A0A',
        },
        totalViews: sequence * 3,
      }
    })

    await db.insert(landingPages).values(values)
    console.log(`${missingCount} landing pages criadas para ${DEMO_EMAIL} (total alvo: ${LANDING_PAGES_TO_SEED}).`)
  }
  else {
    console.log(`Seed de landing pages ignorado: já existem ${currentCount} registros.`)
  }

  await connection.end()
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})

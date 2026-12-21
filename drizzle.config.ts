import { defineConfig } from 'drizzle-kit'
import 'dotenv/config'

export default defineConfig({
  schema: './server/database/schema/index.ts',
  out: './server/database/migrations',
  dialect: 'mysql',
  dbCredentials: {
    host: process.env.NUXT_DATABASE_HOST!,
    port: Number(process.env.NUXT_DATABASE_PORT ?? 3306),
    user: process.env.NUXT_DATABASE_USER!,
    password: process.env.NUXT_DATABASE_PASSWORD!,
    database: process.env.NUXT_DATABASE_NAME!,
  },
})

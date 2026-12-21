import { sql } from 'drizzle-orm'
import { useDb } from '../database/connection'
import { apiFail, apiOk } from '../utils/api-response'

export default defineEventHandler(async () => {
  try {
    const db = useDb()
    await db.execute(sql`SELECT 1`)
    return apiOk({ ok: true, database: 'up' })
  }
  catch (error) {
    console.error(error)
    apiFail(
      503,
      error instanceof Error ? error.message : 'Database unavailable',
    )
  }
})

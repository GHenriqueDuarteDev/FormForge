import { drizzle, type MySql2Database } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'

let db: MySql2Database | null = null

export function useDb() {
  if (db) return db

  const config = useRuntimeConfig()

  const pool = mysql.createPool({
    host: config.databaseHost,
    port: Number(config.databasePort),
    user: config.databaseUser,
    password: config.databasePassword,
    database: config.databaseName,
  })

  db = drizzle(pool)
  return db
}

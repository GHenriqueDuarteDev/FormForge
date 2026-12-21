import { createId } from '@paralleldrive/cuid2'
import {
  mysqlTable,
  timestamp,
  varchar,
} from 'drizzle-orm/mysql-core'

export const users = mysqlTable('users', {
  id: varchar('id', { length: 128 })
    .$defaultFn(() => createId())
    .primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  institutionName: varchar('institution_name', { length: 255 }),
  institutionUrl: varchar('institution_url', { length: 2048 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

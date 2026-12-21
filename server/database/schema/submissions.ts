import { createId } from '@paralleldrive/cuid2'
import {
  json,
  mysqlTable,
  timestamp,
  varchar,
} from 'drizzle-orm/mysql-core'

import { landingPages } from './landing_pages'
import { snapshots } from './snapshots'

export const submissions = mysqlTable('submissions', {
  id: varchar('id', { length: 128 })
    .$defaultFn(() => createId())
    .primaryKey(),
  landingPageId: varchar('landing_page_id', { length: 128 })
    .notNull()
    .references(() => landingPages.id, { onDelete: 'cascade' }),
  snapshotId: varchar('snapshot_id', { length: 128 })
    .notNull()
    .references(() => snapshots.id, { onDelete: 'restrict' }),
  offerId: varchar('offer_id', { length: 128 }).notNull(),
  answersData: json('answers_data').$type<Record<string, unknown>>().notNull(),
  ipHash: varchar('ip_hash', { length: 255 }).notNull(),
  userAgent: varchar('user_agent', { length: 255 }),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
})

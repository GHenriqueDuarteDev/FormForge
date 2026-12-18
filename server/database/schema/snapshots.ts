import { createId } from '@paralleldrive/cuid2'
import {
  int,
  json,
  mysqlTable,
  timestamp,
  varchar,
} from 'drizzle-orm/mysql-core'

import type { SnapshotFrozenPayload } from '../../../shared/types/snapshots'

import { landingPages } from './landing_pages'

export const snapshots = mysqlTable('snapshots', {
  id: varchar('id', { length: 128 })
    .$defaultFn(() => createId())
    .primaryKey(),
  landingPageId: varchar('landing_page_id', { length: 128 })
    .notNull()
    .references(() => landingPages.id, { onDelete: 'cascade' }),
  versionNumber: int('version_number').notNull(),
  frozenPayload: json('frozen_payload').$type<SnapshotFrozenPayload>().notNull(),
  publishedAt: timestamp('published_at').defaultNow().notNull(),
})

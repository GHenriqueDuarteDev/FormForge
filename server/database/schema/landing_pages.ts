import { createId } from '@paralleldrive/cuid2'
import {
  int,
  json,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/mysql-core'

import type { ThemeConfig } from '../../../shared/types/form-fields'

import { landingPageStatusEnum } from './enums'
import { users } from './users'

export const landingPages = mysqlTable('landing_pages', {
  id: varchar('id', { length: 128 })
    .$defaultFn(() => createId())
    .primaryKey(),
  userId: varchar('user_id', { length: 128 })
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  themeConfig: json('theme_config').$type<ThemeConfig>().notNull().default({}),
  status: landingPageStatusEnum.notNull().default('DRAFT'),
  activeSnapshotId: varchar('active_snapshot_id', { length: 128 }),
  totalViews: int('total_views').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
})

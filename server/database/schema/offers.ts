import { createId } from '@paralleldrive/cuid2'
import {
  int,
  json,
  mysqlTable,
  text,
  varchar,
} from 'drizzle-orm/mysql-core'

import type { DynamicFormField } from '../../../shared/types/form-fields'

import { landingPages } from './landing_pages'

export const offers = mysqlTable('offers', {
  id: varchar('id', { length: 128 })
    .$defaultFn(() => createId())
    .primaryKey(),
  landingPageId: varchar('landing_page_id', { length: 128 })
    .notNull()
    .references(() => landingPages.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  summary: text('summary'),
  locationOrFormat: varchar('location_or_format', { length: 255 }),
  maxSlots: int('max_slots'),
  formFieldsSchema: json('form_fields_schema')
    .$type<DynamicFormField[]>()
    .notNull()
    .default([]),
  displayOrder: int('display_order').notNull().default(0),
})

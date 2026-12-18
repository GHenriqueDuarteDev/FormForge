import { mysqlEnum } from 'drizzle-orm/mysql-core'

export const landingPageStatusEnum = mysqlEnum('status', [
  'DRAFT',
  'PUBLISHED',
  'UNPUBLISHED',
])

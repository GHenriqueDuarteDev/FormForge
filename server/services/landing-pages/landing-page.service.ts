import type { PaginationQuery } from '#shared/schemas/pagination.schema'
import type { LandingPageListItem } from '#shared/types/landing-page'
import type { PaginatedResult } from '#shared/types/pagination'
import {
  countLandingPagesByUser,
  findLandingPagesByUser,
} from '~~/server/repositories/landing-pages/landing-page.repository'
import { buildPaginationMeta, toOffset } from '~~/server/utils/pagination'
import { toLandingPageListItem } from './landing-page.mapper'

export async function listLandingPages(
  userId: string,
  query: PaginationQuery,
): Promise<PaginatedResult<LandingPageListItem>> {
  const { page, pageSize } = query
  const offset = toOffset(page, pageSize)

  const [total, rows] = await Promise.all([
    countLandingPagesByUser(userId),
    findLandingPagesByUser({
      userId,
      limit: pageSize,
      offset,
    }),
  ])

  return {
    items: rows.map(toLandingPageListItem),
    meta: buildPaginationMeta(page, pageSize, total),
  }
}

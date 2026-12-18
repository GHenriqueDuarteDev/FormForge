import type { PaginationQuery } from '#shared/schemas/pagination.schema'
import type {
  LandingPageListItem,
  LandingPageListItemDetails,
} from '#shared/types/landing-page'
import type { PaginatedResult } from '#shared/types/pagination'
import {
  countLandingPagesByUser,
  findLandingPagesById,
  findLandingPagesByUser,
} from '~~/server/repositories/landing-pages/landing-page.repository'
import { findAllOffersByLandingPageId } from '~~/server/repositories/offers/offers.repository'
import { findAllSnapshotsByLandingPageId } from '~~/server/repositories/snapshots/snapshots.repository'
import { toOfferListItem } from '~~/server/services/offers/offers.mapper'
import { toSnapshotItem } from '~~/server/services/snapshots/snapshots.mapper'
import { apiFail } from '~~/server/utils/api-response'
import { buildPaginationMeta, toOffset } from '~~/server/utils/pagination'
import {
  toLandingPageItemDetails,
  toLandingPageListItem,
} from './landing-page.mapper'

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

export async function listLandingPageById(
  userId: string,
  landingPageId: string,
): Promise<LandingPageListItemDetails> {
  const landingPageRows = await findLandingPagesById({ landingPageId, userId })
  const landingPage = landingPageRows[0]

  if (!landingPage) {
    apiFail(404, 'Landing page not found')
  }

  const [offerRows, snapshotRows] = await Promise.all([
    findAllOffersByLandingPageId(landingPageId),
    findAllSnapshotsByLandingPageId(landingPageId),
  ])

  return {
    ...toLandingPageItemDetails(landingPage),
    offers: offerRows.map(toOfferListItem),
    snapshots: snapshotRows.map(toSnapshotItem),
  }
}

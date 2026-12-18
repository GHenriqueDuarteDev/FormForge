import type { PaginationQuery } from '#shared/schemas/pagination.schema'
import type {
  CreateLandingPageResponse,
  DeleteLandingPageResponse,
  LandingPageListItem,
  LandingPageListItemDetails,
  UpdateLandingPageResponse,
} from '#shared/types/landing-page'
import type { PaginatedResult } from '#shared/types/pagination'
import type {
  CreateLandingPageBody,
  UpdateLandingPageBody,
} from '~~/shared/schemas/landing-page.schema'
import {
  countLandingPagesByUser,
  deleteLandingPage,
  findLandingPageBySlug,
  findLandingPagesById,
  findLandingPagesByUser,
  patchLandingPage,
  insertLandingPage,
} from '~~/server/repositories/landing-pages/landing-page.repository'
import { findAllOffersByLandingPageId } from '~~/server/repositories/offers/offers.repository'
import { findAllSnapshotsByLandingPageId } from '~~/server/repositories/snapshots/snapshots.repository'
import { toOfferListItem } from '~~/server/services/offers/offers.mapper'
import { toSnapshotItem } from '~~/server/services/snapshots/snapshots.mapper'
import { assertLandingPageOwnedByUser } from '~~/server/utils/assert-by-owner'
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

export async function createLandingPage(
  userId: string,
  data: CreateLandingPageBody,
): Promise<CreateLandingPageResponse> {
  const existingBySlug = await findLandingPageBySlug(data.slug)

  if (existingBySlug) {
    apiFail(409, 'Este slug já está em uso')
  }

  const landingPageId = await insertLandingPage({
    userId,
    title: data.title,
    slug: data.slug,
    description: data.description,
    themeConfig: data.themeConfig,
  })

  if (!landingPageId) {
    apiFail(500, 'Não foi possível criar a landing page')
  }

  return { landingPageId }
}

export async function updateLandingPage(
  userId: string,
  landingPageId: string,
  data: UpdateLandingPageBody,
): Promise<UpdateLandingPageResponse> {
  await assertLandingPageOwnedByUser(
    userId,
    landingPageId,
  )

  if (data.slug) {
    const existingBySlug = await findLandingPageBySlug(data.slug)

    if (existingBySlug && existingBySlug.id !== landingPageId) {
      apiFail(409, 'Este slug já está em uso')
    }
  }

  await patchLandingPage({
    landingPageId,
    userId,
    title: data.title,
    slug: data.slug,
    description: data.description,
    themeConfig: data.themeConfig,
  })

  return { landingPageId }
}

export async function removeLandingPage(
  userId: string,
  landingPageId: string,
): Promise<DeleteLandingPageResponse> {
  await assertLandingPageOwnedByUser(userId, landingPageId)

  const deleted = await deleteLandingPage({ landingPageId, userId })

  if (!deleted) {
    apiFail(500, 'Não foi possível excluir a landing page')
  }

  return { deleted: true }
}

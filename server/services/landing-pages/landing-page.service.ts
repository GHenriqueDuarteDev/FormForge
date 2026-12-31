import type { ListLandingPagesQuery } from '#shared/schemas/landing-page.schema'
import type {
  CreateLandingPageResponse,
  DeleteLandingPageResponse,
  LandingPageListItem,
  LandingPageListItemDetails,
  PublicLandingPageResponse,
  PublishLandingPageResponse,
  UnpublishLandingPageResponse,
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
  findPublishedLandingPageBySlug,
  incrementLandingPageTotalViews,
  insertLandingPage,
  markLandingPagePublished,
  markLandingPageUnpublished,
  patchLandingPage,
} from '~~/server/repositories/landing-pages/landing-page.repository'
import { findAllOffersByLandingPageId } from '~~/server/repositories/offers/offers.repository'
import {
  findAllSnapshotsByLandingPageId,
  findSnapshotById,
} from '~~/server/repositories/snapshots/snapshots.repository'
import { findUserById } from '~~/server/repositories/auth/user.repository'
import { listOffersByLandingPageId } from '~~/server/services/offers/offers.service'
import { toOfferListItem } from '~~/server/services/offers/offers.mapper'
import { createSnapshot } from '~~/server/services/snapshots/snapshots.service'
import { toSnapshotItem } from '~~/server/services/snapshots/snapshots.mapper'
import { assertLandingPageOwnedByUser } from '~~/server/utils/assert-by-owner'
import { apiFail } from '~~/server/utils/api-response'
import { buildPaginationMeta, toOffset } from '~~/server/utils/pagination'
import {
  toLandingPageItemDetails,
  toLandingPageListItem,
} from './landing-page.mapper'
import {
  clearLandingPageViewsBuffer,
  getCachedPublicLandingPage,
  incrementLandingPageViews,
  invalidateCachedPublicLandingPage,
  setCachedPublicLandingPage,
} from '../cache/cache.service'

export async function loadPublishedLandingPage(
  slug: string,
): Promise<PublicLandingPageResponse> {
  const cached = await getCachedPublicLandingPage(slug)

  if (cached) {
    return cached
  }

  const landingPage = await findPublishedLandingPageBySlug(slug)

  if (
    !landingPage
    || landingPage.status !== 'PUBLISHED'
    || !landingPage.activeSnapshotId
  ) {
    apiFail(404, 'Landing page not found')
  }

  const snapshot = await findSnapshotById(landingPage.activeSnapshotId)

  if (!snapshot) {
    apiFail(404, 'Landing page not found')
  }

  const response: PublicLandingPageResponse = {
    snapshotId: snapshot.id,
    versionNumber: snapshot.versionNumber,
    payload: snapshot.frozenPayload,
  }

  await setCachedPublicLandingPage(slug, response)

  return response
}

export async function getPublicLandingPageBySlug(
  slug: string,
): Promise<PublicLandingPageResponse> {
  const response = await loadPublishedLandingPage(slug)

  await incrementLandingPageViews(response.payload.id)

  return response
}

export async function listLandingPages(
  userId: string,
  query: ListLandingPagesQuery,
): Promise<PaginatedResult<LandingPageListItem>> {
  const { page, pageSize, title, attention } = query
  const offset = toOffset(page, pageSize)
  const filters = {
    userId,
    title,
    attention: attention === true,
  }

  const [total, rows] = await Promise.all([
    countLandingPagesByUser(filters),
    findLandingPagesByUser({
      ...filters,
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

export async function publishLandingPage(
  userId: string,
  landingPageId: string,
): Promise<PublishLandingPageResponse> {
  const landingPage = await assertLandingPageOwnedByUser(userId, landingPageId)
  const offers = await listOffersByLandingPageId(landingPageId)

  if (offers.length === 0) {
    apiFail(400, 'Adicione ao menos uma oferta antes de publicar')
  }

  const offerWithoutFields = offers.find(
    offer => offer.formFieldsSchema.length === 0,
  )

  if (offerWithoutFields) {
    apiFail(
      400,
      'Cada oferta precisa ter ao menos um campo no formulário antes de publicar',
    )
  }

  const owner = await findUserById(userId)
  const institutionName = owner?.institutionName?.trim()

  if (!institutionName) {
    apiFail(400, 'Informe o nome da instituição na sua conta antes de publicar')
  }

  const { snapshotId } = await createSnapshot({
    landingPageId,
    landingPage: {
      id: landingPage.id,
      slug: landingPage.slug,
      title: landingPage.title,
      description: landingPage.description,
      themeConfig: landingPage.themeConfig,
    },
    offers,
    institution: {
      name: institutionName,
      url: owner?.institutionUrl?.trim() || null,
    },
  })

  await markLandingPagePublished({
    landingPageId,
    userId,
    activeSnapshotId: snapshotId,
  })

  await invalidateCachedPublicLandingPage(landingPage.slug)

  return {
    snapshotId,
    landingPageId,
  }
}

export async function unpublishLandingPage(
  userId: string,
  landingPageId: string,
): Promise<UnpublishLandingPageResponse> {
  const landingPage = await assertLandingPageOwnedByUser(userId, landingPageId)

  if (landingPage.status !== 'PUBLISHED') {
    apiFail(400, 'Apenas landing pages publicadas podem ser despublicadas')
  }

  const unpublished = await markLandingPageUnpublished({
    landingPageId,
    userId,
  })

  await invalidateCachedPublicLandingPage(landingPage.slug)

  if (!unpublished) {
    apiFail(500, 'Não foi possível despublicar a landing page')
  }

  return { unpublished: true }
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
  const previousLandingPage = await assertLandingPageOwnedByUser(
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

  if (data.slug && data.slug !== previousLandingPage.slug) {
    await invalidateCachedPublicLandingPage(previousLandingPage.slug)
  }

  return { landingPageId }
}

export async function removeLandingPage(
  userId: string,
  landingPageId: string,
): Promise<DeleteLandingPageResponse> {
  const landingPage = await assertLandingPageOwnedByUser(userId, landingPageId)

  await invalidateCachedPublicLandingPage(landingPage.slug)
  await clearLandingPageViewsBuffer(landingPageId)

  const deleted = await deleteLandingPage({ landingPageId, userId })

  if (!deleted) {
    apiFail(500, 'Não foi possível excluir a landing page')
  }

  return { deleted: true }
}

export async function addViewsToLandingPage(
  landingPageId: string,
  delta: number,
): Promise<void> {
  await incrementLandingPageTotalViews(landingPageId, delta)
}

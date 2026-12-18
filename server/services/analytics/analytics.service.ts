import type { ExportSubmissionsQuery, ListSubmissionsQuery } from '~~/shared/schemas/analytics.schema'
import type {
  AnalyticsOfferItem,
  ExportSubmissionsFile,
  LandingPageAnalyticsResponse,
} from '~~/shared/types/analytics'
import type { PaginatedResult } from '~~/shared/types/pagination'
import type { SubmissionListItem } from '~~/shared/types/submissions'
import { findAllOffersByLandingPageId } from '~~/server/repositories/offers/offers.repository'
import {
  findAllSnapshotPayloadsByLandingPageId,
  findAllSnapshotsByLandingPageId,
} from '~~/server/repositories/snapshots/snapshots.repository'
import {
  countSubmissionsByLandingPageId,
  countSubmissionsGroupedByOfferId,
  findAllSubmissionsByLandingPageIdAndOfferId,
  findSubmissionsByLandingPageId,
} from '~~/server/repositories/submissions/submissions.repository'
import { toSnapshotItem } from '~~/server/services/snapshots/snapshots.mapper'
import { apiFail } from '~~/server/utils/api-response'
import { assertLandingPageOwnedByUser } from '~~/server/utils/assert-by-owner'
import { buildPaginationMeta, toOffset } from '~~/server/utils/pagination'
import {
  buildConversionFeedback,
  buildExportFile,
  calculateConversionRate,
  calculateRemainingSlots,
  collectExportFields,
} from './analytics.helpers'

export async function getLandingPageAnalytics(
  userId: string,
  landingPageId: string,
): Promise<LandingPageAnalyticsResponse> {
  const landingPage = await assertLandingPageOwnedByUser(userId, landingPageId)

  const [totalSubmissions, offerRows, snapshotRows, groupedCounts] = await Promise.all([
    countSubmissionsByLandingPageId(landingPageId),
    findAllOffersByLandingPageId(landingPageId),
    findAllSnapshotsByLandingPageId(landingPageId),
    countSubmissionsGroupedByOfferId(landingPageId),
  ])

  const occupiedByOfferId = new Map(
    groupedCounts.map(row => [row.offerId, row.total]),
  )

  const conversionRate = calculateConversionRate(
    totalSubmissions,
    landingPage.totalViews,
  )

  const updatedAt = landingPage.updatedAt.toISOString()

  const offers: AnalyticsOfferItem[] = offerRows.map((offer) => {
    const occupiedSlots = occupiedByOfferId.get(offer.id) ?? 0

    return {
      id: offer.id,
      title: offer.title,
      maxSlots: offer.maxSlots,
      occupiedSlots,
      remainingSlots: calculateRemainingSlots(offer.maxSlots, occupiedSlots),
    }
  })

  return {
    landingPage: {
      id: landingPage.id,
      title: landingPage.title,
      slug: landingPage.slug,
      status: landingPage.status,
      updatedAt,
    },
    kpis: {
      status: landingPage.status,
      updatedAt,
      totalViews: landingPage.totalViews,
      totalSubmissions,
      conversionRate,
    },
    feedback: buildConversionFeedback(conversionRate, landingPage.totalViews),
    versions: snapshotRows.map((snapshot) => {
      const item = toSnapshotItem(snapshot)

      return {
        id: item.id,
        versionNumber: item.versionNumber,
        publishedAt: item.publishedAt,
        isActive: item.id === landingPage.activeSnapshotId,
      }
    }),
    offers,
  }
}

export async function listLandingPageSubmissions(
  userId: string,
  landingPageId: string,
  query: ListSubmissionsQuery,
): Promise<PaginatedResult<SubmissionListItem>> {
  await assertLandingPageOwnedByUser(userId, landingPageId)

  const { page, pageSize, offerId } = query
  const offset = toOffset(page, pageSize)

  const [total, rows] = await Promise.all([
    countSubmissionsByLandingPageId(landingPageId, offerId),
    findSubmissionsByLandingPageId({
      landingPageId,
      offerId,
      limit: pageSize,
      offset,
    }),
  ])

  return {
    items: rows.map(row => ({
      id: row.id,
      offerId: row.offerId,
      snapshotId: row.snapshotId,
      answersData: row.answersData,
      submittedAt: row.submittedAt.toISOString(),
    })),
    meta: buildPaginationMeta(page, pageSize, total),
  }
}

export async function exportLandingPageSubmissions(
  userId: string,
  landingPageId: string,
  query: ExportSubmissionsQuery,
): Promise<ExportSubmissionsFile> {
  const landingPage = await assertLandingPageOwnedByUser(userId, landingPageId)
  const snapshots = await findAllSnapshotPayloadsByLandingPageId(landingPageId)

  const offerExists = snapshots.some(snapshot =>
    snapshot.frozenPayload.offers.some(offer => offer.id === query.offerId),
  )

  const currentOffers = await findAllOffersByLandingPageId(landingPageId)
  const offerInDraft = currentOffers.some(offer => offer.id === query.offerId)

  if (!offerExists && !offerInDraft) {
    apiFail(404, 'Oferta não encontrada')
  }

  const submissions = await findAllSubmissionsByLandingPageIdAndOfferId(
    landingPageId,
    query.offerId,
  ) ?? []

  const versionBySnapshotId = new Map(
    snapshots.map(snapshot => [snapshot.id, snapshot.versionNumber]),
  )

  const fields = collectExportFields(snapshots, query.offerId)
  const body = buildExportFile({
    format: query.format,
    fields,
    rows: submissions.map(submission => ({
      submittedAt: submission.submittedAt,
      versionNumber: versionBySnapshotId.get(submission.snapshotId) ?? null,
      answersData: submission.answersData,
    })),
  })

  return {
    filename: `${landingPage.slug}-${query.offerId}.${query.format}`,
    contentType: query.format === 'csv'
      ? 'text/csv; charset=utf-8'
      : 'text/plain; charset=utf-8',
    body,
  }
}

import type { AccountAnalyticsResponse } from '#shared/types/analytics'
import type { LandingPageStatus } from '#shared/types/landing-page'
import {
  countSubmissionsByUserGrouped,
  findLandingPageStatsByUser,
  findOfferSlotsByUser,
} from '~~/server/repositories/analytics/account-analytics.repository'
import {
  calculateConversionRate,
  calculateRemainingSlots,
} from './analytics.helpers'

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

export type AccountLandingPageStat = {
  id: string
  status: LandingPageStatus
  totalViews: number
}

export type AccountOfferSlot = {
  id: string
  landingPageId: string
  maxSlots: number | null
}

export type AccountSubmissionCount = {
  landingPageId: string
  offerId: string
  total: number
  recent: number
}

export function buildAccountAnalytics(input: {
  landingPages: AccountLandingPageStat[]
  offers: AccountOfferSlot[]
  submissions: AccountSubmissionCount[]
}): AccountAnalyticsResponse {
  const submissionsByLandingPage = new Map<string, number>()
  const submissionsByOffer = new Map<string, number>()
  let totalSubmissions = 0
  let recentSubmissions = 0

  for (const row of input.submissions) {
    totalSubmissions += row.total
    recentSubmissions += Number(row.recent)
    submissionsByLandingPage.set(
      row.landingPageId,
      (submissionsByLandingPage.get(row.landingPageId) ?? 0) + row.total,
    )
    submissionsByOffer.set(
      row.offerId,
      (submissionsByOffer.get(row.offerId) ?? 0) + row.total,
    )
  }

  let publishedViews = 0
  let publishedSubmissions = 0
  let published = 0
  let draft = 0
  let unpublished = 0
  let publishedWithViewsAndNoSubmissions = 0

  for (const page of input.landingPages) {
    if (page.status === 'PUBLISHED') {
      published += 1
      publishedViews += page.totalViews
      publishedSubmissions += submissionsByLandingPage.get(page.id) ?? 0

      if (
        page.totalViews > 0
        && (submissionsByLandingPage.get(page.id) ?? 0) === 0
      ) {
        publishedWithViewsAndNoSubmissions += 1
      }
    }
    else if (page.status === 'DRAFT') {
      draft += 1
    }
    else if (page.status === 'UNPUBLISHED') {
      unpublished += 1
    }
  }

  let capacity = 0
  let occupied = 0
  let remaining = 0
  let fullOffers = 0

  for (const offer of input.offers) {
    if (offer.maxSlots === null) {
      continue
    }

    const offerSubmissions = submissionsByOffer.get(offer.id) ?? 0
    capacity += offer.maxSlots
    occupied += Math.min(offerSubmissions, offer.maxSlots)
    remaining += calculateRemainingSlots(offer.maxSlots, offerSubmissions) ?? 0

    if (offerSubmissions >= offer.maxSlots) {
      fullOffers += 1
    }
  }

  return {
    submissions: {
      total: totalSubmissions,
      last7Days: recentSubmissions,
    },
    views: {
      publishedPages: publishedViews,
      conversionRate: calculateConversionRate(
        publishedSubmissions,
        publishedViews,
      ),
    },
    landingPages: {
      total: input.landingPages.length,
      published,
      draft,
      unpublished,
      publishedWithViewsAndNoSubmissions,
    },
    slots: {
      capacity,
      occupied,
      remaining,
      fullOffers,
    },
  }
}

export async function getAccountAnalytics(
  userId: string,
  now = new Date(),
): Promise<AccountAnalyticsResponse> {
  const since = new Date(now.getTime() - SEVEN_DAYS_MS)

  const [landingPages, offers, submissions] = await Promise.all([
    findLandingPageStatsByUser(userId),
    findOfferSlotsByUser(userId),
    countSubmissionsByUserGrouped(userId, since),
  ])

  return buildAccountAnalytics({ landingPages, offers, submissions })
}

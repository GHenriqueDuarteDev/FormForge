import { count, eq, sql } from 'drizzle-orm'
import { useDb } from '~~/server/database/connection'
import { landingPages, offers, submissions } from '~~/server/database/schema'

export async function findLandingPageStatsByUser(userId: string) {
  const db = useDb()

  return db
    .select({
      id: landingPages.id,
      status: landingPages.status,
      totalViews: landingPages.totalViews,
    })
    .from(landingPages)
    .where(eq(landingPages.userId, userId))
}

export async function findOfferSlotsByUser(userId: string) {
  const db = useDb()

  return db
    .select({
      id: offers.id,
      landingPageId: offers.landingPageId,
      maxSlots: offers.maxSlots,
    })
    .from(offers)
    .innerJoin(landingPages, eq(offers.landingPageId, landingPages.id))
    .where(eq(landingPages.userId, userId))
}

export async function countSubmissionsByUserGrouped(
  userId: string,
  since: Date,
) {
  const db = useDb()

  return db
    .select({
      landingPageId: submissions.landingPageId,
      offerId: submissions.offerId,
      total: count(),
      recent:
        sql<number>`sum(case when ${submissions.submittedAt} >= ${since} then 1 else 0 end)`.mapWith(
          Number,
        ),
    })
    .from(submissions)
    .innerJoin(landingPages, eq(submissions.landingPageId, landingPages.id))
    .where(eq(landingPages.userId, userId))
    .groupBy(submissions.landingPageId, submissions.offerId)
}

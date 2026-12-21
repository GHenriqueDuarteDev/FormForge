import { and, count, desc, eq, inArray } from 'drizzle-orm'
import { useDb } from '~~/server/database/connection'
import { submissions } from '~~/server/database/schema'

function submissionsWhere(landingPageId: string, offerId?: string) {
  if (offerId) {
    return and(
      eq(submissions.landingPageId, landingPageId),
      eq(submissions.offerId, offerId),
    )
  }

  return eq(submissions.landingPageId, landingPageId)
}

export async function countSubmissionsByLandingPageIdAndOfferId(
  landingPageId: string,
  offerId: string,
) {
  const db = useDb()

  const [row] = await db
    .select({ value: count() })
    .from(submissions)
    .where(and(eq(submissions.landingPageId, landingPageId), eq(submissions.offerId, offerId)))

  return row?.value ?? 0
}

export async function countSubmissionsByLandingPageId(
  landingPageId: string,
  offerId?: string,
) {
  const db = useDb()

  const [row] = await db
    .select({ value: count() })
    .from(submissions)
    .where(submissionsWhere(landingPageId, offerId))

  return row?.value ?? 0
}

export async function countSubmissionsGroupedByOfferId(landingPageId: string) {
  const db = useDb()

  return db
    .select({
      offerId: submissions.offerId,
      total: count(),
    })
    .from(submissions)
    .where(eq(submissions.landingPageId, landingPageId))
    .groupBy(submissions.offerId)
}

export async function findSubmissionsByLandingPageId(params: {
  landingPageId: string
  offerId?: string
  limit: number
  offset: number
}) {
  const db = useDb()

  return db
    .select({
      id: submissions.id,
      snapshotId: submissions.snapshotId,
      offerId: submissions.offerId,
      answersData: submissions.answersData,
      submittedAt: submissions.submittedAt,
    })
    .from(submissions)
    .where(submissionsWhere(params.landingPageId, params.offerId))
    .orderBy(desc(submissions.submittedAt))
    .limit(params.limit)
    .offset(params.offset)
}

export async function findAllSubmissionsByLandingPageIdAndOfferId(landingPageId: string, offerId: string) {
  const db = useDb()

  const rows = await db
    .select({
      id: submissions.id,
      landingPageId: submissions.landingPageId,
      snapshotId: submissions.snapshotId,
      offerId: submissions.offerId,
      answersData: submissions.answersData,
      submittedAt: submissions.submittedAt,
    })
    .from(submissions)
    .where(and(eq(submissions.landingPageId, landingPageId), eq(submissions.offerId, offerId)))
    .orderBy(desc(submissions.submittedAt))

  return rows ?? null
}

export async function insertSubmission(params: {
  landingPageId: string
  snapshotId: string
  offerId: string
  ipHash: string
  userAgent: string | null
  answersData: Record<string, unknown>
}) {
  const db = useDb()

  const [result] = await db.insert(submissions).values({
    landingPageId: params.landingPageId,
    snapshotId: params.snapshotId,
    offerId: params.offerId,
    ipHash: params.ipHash,
    userAgent: params.userAgent,
    answersData: params.answersData,
  }).$returningId()

  return result?.id ?? null
}

export async function deleteSubmissions(submissionIds: string[]) {
  const db = useDb()

  const [result] = await db
    .delete(submissions)
    .where(
      inArray(submissions.id, submissionIds),
    )

  return result.affectedRows > 0
}

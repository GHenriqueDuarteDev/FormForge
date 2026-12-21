import { count, desc, eq } from 'drizzle-orm'
import { useDb } from '~~/server/database/connection'
import { snapshots } from '~~/server/database/schema'
import type { SnapshotFrozenPayload } from '~~/shared/types/snapshots'

export async function countSnapshotsByLandingPageId(landingPageId: string) {
  const db = useDb()

  const [row] = await db
    .select({ count: count() })
    .from(snapshots)
    .where(eq(snapshots.landingPageId, landingPageId))

  return row?.count ?? 0
}

export async function findAllSnapshotsByLandingPageId(landingPageId: string) {
  const db = useDb()

  return db
    .select({
      id: snapshots.id,
      landingPageId: snapshots.landingPageId,
      versionNumber: snapshots.versionNumber,
      publishedAt: snapshots.publishedAt,
    })
    .from(snapshots)
    .where(eq(snapshots.landingPageId, landingPageId))
    .orderBy(desc(snapshots.versionNumber))
}

export async function findAllSnapshotPayloadsByLandingPageId(landingPageId: string) {
  const db = useDb()

  return db
    .select({
      id: snapshots.id,
      versionNumber: snapshots.versionNumber,
      frozenPayload: snapshots.frozenPayload,
    })
    .from(snapshots)
    .where(eq(snapshots.landingPageId, landingPageId))
    .orderBy(desc(snapshots.versionNumber))
}

export async function findSnapshotById(snapshotId: string) {
  const db = useDb()

  const [row] = await db
    .select({
      id: snapshots.id,
      versionNumber: snapshots.versionNumber,
      frozenPayload: snapshots.frozenPayload,
    })
    .from(snapshots)
    .where(eq(snapshots.id, snapshotId))
    .limit(1)

  return row ?? null
}

export async function insertSnapshot(params: {
  landingPageId: string
  frozenPayload: SnapshotFrozenPayload
  versionNumber: number
}): Promise<string | null> {
  const db = useDb()

  const [result] = await db
    .insert(snapshots)
    .values({
      landingPageId: params.landingPageId,
      versionNumber: params.versionNumber,
      publishedAt: new Date(),
      frozenPayload: params.frozenPayload,
    })
    .$returningId()

  return result?.id ?? null
}

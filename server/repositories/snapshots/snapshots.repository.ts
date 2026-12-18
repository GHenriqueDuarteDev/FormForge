import { desc, eq } from 'drizzle-orm'
import { useDb } from '~~/server/database/connection'
import { snapshots } from '~~/server/database/schema'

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

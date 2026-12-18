import { and, count, desc, eq } from 'drizzle-orm'
import { useDb } from '~~/server/database/connection'
import { landingPages } from '~~/server/database/schema'

export async function countLandingPagesByUser(userId: string) {
  const db = useDb()

  const [row] = await db
    .select({ count: count() })
    .from(landingPages)
    .where(eq(landingPages.userId, userId))

  return row?.count ?? 0
}

export async function findLandingPagesByUser(params: {
  userId: string
  limit: number
  offset: number
}) {
  const db = useDb()

  return db
    .select({
      id: landingPages.id,
      title: landingPages.title,
      slug: landingPages.slug,
      status: landingPages.status,
      updatedAt: landingPages.updatedAt,
    })
    .from(landingPages)
    .where(eq(landingPages.userId, params.userId))
    .orderBy(desc(landingPages.updatedAt))
    .limit(params.limit)
    .offset(params.offset)
}

export async function findLandingPagesById(params: {
  landingPageId: string
  userId: string
}) {
  const db = useDb()

  return db
    .select({
      id: landingPages.id,
      title: landingPages.title,
      slug: landingPages.slug,
      description: landingPages.description,
      userId: landingPages.userId,
      status: landingPages.status,
      themeConfig: landingPages.themeConfig,
      activeSnapshotId: landingPages.activeSnapshotId,
      totalViews: landingPages.totalViews,
      updatedAt: landingPages.updatedAt,
    })
    .from(landingPages)
    .where(
      and(
        eq(landingPages.id, params.landingPageId),
        eq(landingPages.userId, params.userId),
      ),
    )
    .limit(1)
}

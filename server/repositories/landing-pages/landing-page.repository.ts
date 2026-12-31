import { and, count, desc, eq, gt, like, notExists, sql } from 'drizzle-orm'
import { useDb } from '~~/server/database/connection'
import { landingPages, submissions } from '~~/server/database/schema'
import type { ThemeConfig } from '~~/shared/types/form-fields'
import type { LandingPageStatus } from '~~/shared/types/landing-page'

type LandingPagesByUserFilters = {
  userId: string
  title?: string
  attention?: boolean
}

function escapeLikePattern(value: string) {
  return value.replace(/[\\%_]/g, '\\$&')
}

function landingPagesByUserWhere(params: LandingPagesByUserFilters) {
  const conditions = [eq(landingPages.userId, params.userId)]

  if (params.title) {
    conditions.push(like(landingPages.title, `%${escapeLikePattern(params.title)}%`))
  }

  if (params.attention) {
    const db = useDb()

    conditions.push(
      eq(landingPages.status, 'PUBLISHED'),
      gt(landingPages.totalViews, 0),
      notExists(
        db
          .select({ id: submissions.id })
          .from(submissions)
          .where(eq(submissions.landingPageId, landingPages.id)),
      ),
    )
  }

  return and(...conditions)
}

export async function countLandingPagesByUser(params: LandingPagesByUserFilters) {
  const db = useDb()

  const [row] = await db
    .select({ count: count() })
    .from(landingPages)
    .where(landingPagesByUserWhere(params))

  return row?.count ?? 0
}

export async function findLandingPagesByUser(params: LandingPagesByUserFilters & {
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
    .where(landingPagesByUserWhere(params))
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

export async function findLandingPageBySlug(slug: string) {
  const db = useDb()

  const [row] = await db
    .select({ id: landingPages.id })
    .from(landingPages)
    .where(eq(landingPages.slug, slug))
    .limit(1)

  return row ?? null
}

export async function findPublishedLandingPageBySlug(slug: string) {
  const db = useDb()

  const [row] = await db
    .select({
      id: landingPages.id,
      status: landingPages.status,
      activeSnapshotId: landingPages.activeSnapshotId,
    })
    .from(landingPages)
    .where(eq(landingPages.slug, slug))
    .limit(1)

  return row ?? null
}

export async function insertLandingPage(params: {
  userId: string
  title: string
  slug: string
  description?: string | null
  themeConfig: ThemeConfig
}) {
  const db = useDb()

  const [result] = await db
    .insert(landingPages)
    .values({
      userId: params.userId,
      title: params.title,
      slug: params.slug,
      description: params.description ?? null,
      themeConfig: params.themeConfig,
    })
    .$returningId()

  return result?.id ?? null
}

export async function patchLandingPage(params: {
  landingPageId: string
  userId: string
  title?: string
  slug?: string
  description?: string | null
  themeConfig?: ThemeConfig
}) {
  const db = useDb()

  const values: {
    title?: string
    slug?: string
    description?: string | null
    themeConfig?: ThemeConfig
  } = {}

  if (params.title !== undefined) {
    values.title = params.title
  }

  if (params.slug !== undefined) {
    values.slug = params.slug
  }

  if (params.description !== undefined) {
    values.description = params.description
  }

  if (params.themeConfig !== undefined) {
    values.themeConfig = params.themeConfig
  }

  await db
    .update(landingPages)
    .set(values)
    .where(
      and(
        eq(landingPages.id, params.landingPageId),
        eq(landingPages.userId, params.userId),
      ),
    )
}

export async function markLandingPagePublished(params: {
  landingPageId: string
  userId: string
  activeSnapshotId: string
  status?: LandingPageStatus
}) {
  const db = useDb()

  await db
    .update(landingPages)
    .set({
      status: params.status ?? 'PUBLISHED',
      activeSnapshotId: params.activeSnapshotId,
    })
    .where(
      and(
        eq(landingPages.id, params.landingPageId),
        eq(landingPages.userId, params.userId),
      ),
    )
}

export async function markLandingPageUnpublished(params: {
  landingPageId: string
  userId: string
}): Promise<boolean> {
  const db = useDb()

  const [result] = await db
    .update(landingPages)
    .set({
      status: 'UNPUBLISHED',
    })
    .where(
      and(
        eq(landingPages.id, params.landingPageId),
        eq(landingPages.userId, params.userId),
      ),
    )

  return result.affectedRows > 0
}

export async function deleteLandingPage(params: {
  landingPageId: string
  userId: string
}): Promise<boolean> {
  const db = useDb()

  const [result] = await db
    .delete(landingPages)
    .where(
      and(
        eq(landingPages.id, params.landingPageId),
        eq(landingPages.userId, params.userId),
      ),
    )

  return result.affectedRows > 0
}

export async function incrementLandingPageTotalViews(
  landingPageId: string,
  delta: number,
): Promise<boolean> {
  if (delta <= 0) {
    return false
  }

  const db = useDb()

  const [result] = await db
    .update(landingPages)
    .set({
      totalViews: sql`${landingPages.totalViews} + ${delta}`,
    })
    .where(eq(landingPages.id, landingPageId))

  return result.affectedRows > 0
}

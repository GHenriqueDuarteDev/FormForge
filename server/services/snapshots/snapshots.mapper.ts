import type { SnapshotItem } from '#shared/types/snapshots'

type SnapshotRow = {
  id: string
  landingPageId: string
  versionNumber: number
  publishedAt: Date
}

export function toSnapshotItem(row: SnapshotRow): SnapshotItem {
  return {
    id: row.id,
    landingPageId: row.landingPageId,
    versionNumber: row.versionNumber,
    publishedAt: row.publishedAt.toISOString(),
  }
}

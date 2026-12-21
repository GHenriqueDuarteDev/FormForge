import type { OfferListItem } from '#shared/types/offers'
import type {
  CreateSnapshotResponse,
  SnapshotFrozenPayload,
  SnapshotItem,
} from '#shared/types/snapshots'
import type { ThemeConfig } from '#shared/types/form-fields'
import {
  countSnapshotsByLandingPageId,
  findAllSnapshotsByLandingPageId,
  insertSnapshot,
} from '~~/server/repositories/snapshots/snapshots.repository'
import { apiFail } from '~~/server/utils/api-response'
import { toSnapshotItem } from './snapshots.mapper'

export async function listSnapshotByLandingPageId(
  landingPageId: string,
): Promise<SnapshotItem[]> {
  const snapshots = await findAllSnapshotsByLandingPageId(landingPageId)

  return snapshots.map(toSnapshotItem)
}

export async function createSnapshot(params: {
  landingPageId: string
  landingPage: {
    id: string
    slug: string
    title: string
    description: string | null
    themeConfig: ThemeConfig
  }
  offers: OfferListItem[]
  institution?: SnapshotFrozenPayload['institution']
}): Promise<CreateSnapshotResponse> {
  const versionCount = await countSnapshotsByLandingPageId(params.landingPageId)

  const frozenPayload: SnapshotFrozenPayload = {
    id: params.landingPage.id,
    slug: params.landingPage.slug,
    title: params.landingPage.title,
    description: params.landingPage.description,
    themeConfig: params.landingPage.themeConfig,
    institution: params.institution ?? null,
    offers: params.offers.map(offer => ({
      id: offer.id,
      title: offer.title,
      summary: offer.summary,
      locationOrFormat: offer.locationOrFormat,
      maxSlots: offer.maxSlots,
      formFieldsSchema: offer.formFieldsSchema,
      displayOrder: offer.displayOrder,
    })),
  }

  const snapshotId = await insertSnapshot({
    landingPageId: params.landingPageId,
    frozenPayload,
    versionNumber: versionCount + 1,
  })

  if (!snapshotId) {
    apiFail(500, 'Não foi possível criar o snapshot')
  }

  return { snapshotId }
}

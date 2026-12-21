import { beforeEach, describe, expect, it, vi } from 'vitest'

import { findAllOffersByLandingPageId } from '../../../server/repositories/offers/offers.repository'
import { findAllSnapshotPayloadsByLandingPageId } from '../../../server/repositories/snapshots/snapshots.repository'
import { findAllSubmissionsByLandingPageIdAndOfferId } from '../../../server/repositories/submissions/submissions.repository'
import { exportLandingPageSubmissions } from '../../../server/services/analytics/analytics.service'
import { assertLandingPageOwnedByUser } from '../../../server/utils/assert-by-owner'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/repositories/offers/offers.repository', () => ({
  findAllOffersByLandingPageId: vi.fn(),
}))

vi.mock('../../../server/repositories/snapshots/snapshots.repository', () => ({
  findAllSnapshotPayloadsByLandingPageId: vi.fn(),
}))

vi.mock('../../../server/repositories/submissions/submissions.repository', () => ({
  findAllSubmissionsByLandingPageIdAndOfferId: vi.fn(),
}))

vi.mock('../../../server/utils/assert-by-owner', () => ({
  assertLandingPageOwnedByUser: vi.fn(),
}))

vi.mock('../../../server/utils/api-response', () => ({
  apiFail: vi.fn(),
}))

describe('exportação (analytics.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
  })

  it('rejeita exportação de oferta inexistente', async () => {
    vi.mocked(assertLandingPageOwnedByUser).mockResolvedValue({
      id: 'lp_1',
      title: 'Semana da Tecnologia',
      slug: 'semana-da-tecnologia',
      description: null,
      userId: 'user_1',
      status: 'PUBLISHED',
      themeConfig: {},
      activeSnapshotId: 'snapshot_1',
      totalViews: 120,
      updatedAt: new Date(),
    })
    vi.mocked(findAllSnapshotPayloadsByLandingPageId).mockResolvedValue([])
    vi.mocked(findAllOffersByLandingPageId).mockResolvedValue([])

    await expect(exportLandingPageSubmissions('user_1', 'lp_1', {
      offerId: 'offer_inexistente',
      format: 'csv',
    })).rejects.toMatchObject({ statusCode: 404 })

    expect(findAllSubmissionsByLandingPageIdAndOfferId).not.toHaveBeenCalled()
  })
})

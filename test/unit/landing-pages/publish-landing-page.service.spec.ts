import { beforeEach, describe, expect, it, vi } from 'vitest'

import { findUserById } from '../../../server/repositories/auth/user.repository'
import { markLandingPagePublished } from '../../../server/repositories/landing-pages/landing-page.repository'
import { listOffersByLandingPageId } from '../../../server/services/offers/offers.service'
import { publishLandingPage } from '../../../server/services/landing-pages/landing-page.service'
import { createSnapshot } from '../../../server/services/snapshots/snapshots.service'
import { assertLandingPageOwnedByUser } from '../../../server/utils/assert-by-owner'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/repositories/auth/user.repository', () => ({
  findUserById: vi.fn(),
}))

vi.mock('../../../server/repositories/landing-pages/landing-page.repository', () => ({
  markLandingPagePublished: vi.fn(),
}))

vi.mock('../../../server/services/offers/offers.service', () => ({
  listOffersByLandingPageId: vi.fn(),
}))

vi.mock('../../../server/services/snapshots/snapshots.service', () => ({
  createSnapshot: vi.fn(),
}))

vi.mock('../../../server/services/cache/cache.service', () => ({
  invalidateCachedPublicLandingPage: vi.fn(),
}))

vi.mock('../../../server/utils/assert-by-owner', () => ({
  assertLandingPageOwnedByUser: vi.fn(),
}))

vi.mock('../../../server/utils/api-response', () => ({
  apiFail: vi.fn(),
}))

const landingPage = {
  id: 'lp_1',
  title: 'Semana da Tecnologia',
  slug: 'semana-da-tecnologia',
  description: null,
  userId: 'user_1',
  status: 'DRAFT' as const,
  themeConfig: {},
  activeSnapshotId: null,
  totalViews: 0,
  updatedAt: new Date(),
}

const offer = {
  id: 'offer_1',
  title: 'Oficina de Vue e Nuxt',
  summary: null,
  locationOrFormat: 'Online',
  maxSlots: 30,
  formFieldsSchema: [
    { id: 'fld_nome', label: 'Nome', type: 'text' as const, required: true, order: 0 },
  ],
  displayOrder: 1,
}

const owner = {
  id: 'user_1',
  name: 'Admin',
  email: 'admin@formforge.demo',
  passwordHash: 'hash',
  institutionName: 'UniForma',
  institutionUrl: null,
  createdAt: new Date(),
}

describe('publicação (landing-page.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
    vi.mocked(assertLandingPageOwnedByUser).mockResolvedValue(landingPage)
    vi.mocked(findUserById).mockResolvedValue(owner)
    vi.mocked(createSnapshot).mockResolvedValue({ snapshotId: 'snapshot_1' })
  })

  it('rejeita publicação sem ofertas', async () => {
    vi.mocked(listOffersByLandingPageId).mockResolvedValue([])

    await expect(publishLandingPage('user_1', 'lp_1')).rejects.toMatchObject({ statusCode: 400 })

    expect(createSnapshot).not.toHaveBeenCalled()
  })

  it('rejeita publicação quando uma oferta não tem campos', async () => {
    vi.mocked(listOffersByLandingPageId).mockResolvedValue([
      { ...offer, formFieldsSchema: [] },
    ])

    await expect(publishLandingPage('user_1', 'lp_1')).rejects.toMatchObject({ statusCode: 400 })

    expect(createSnapshot).not.toHaveBeenCalled()
  })

  it('rejeita publicação sem nome da instituição', async () => {
    vi.mocked(listOffersByLandingPageId).mockResolvedValue([offer])
    vi.mocked(findUserById).mockResolvedValue({ ...owner, institutionName: null })

    await expect(publishLandingPage('user_1', 'lp_1')).rejects.toMatchObject({ statusCode: 400 })

    expect(createSnapshot).not.toHaveBeenCalled()
  })

  it('cria o snapshot e marca a página como publicada', async () => {
    vi.mocked(listOffersByLandingPageId).mockResolvedValue([offer])

    const result = await publishLandingPage('user_1', 'lp_1')

    expect(createSnapshot).toHaveBeenCalled()
    expect(markLandingPagePublished).toHaveBeenCalledWith({
      landingPageId: 'lp_1',
      userId: 'user_1',
      activeSnapshotId: 'snapshot_1',
    })
    expect(result).toEqual({ snapshotId: 'snapshot_1', landingPageId: 'lp_1' })
  })
})

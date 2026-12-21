import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  findOfferById,
  patchOffer,
} from '../../../server/repositories/offers/offers.repository'
import {
  reorderOfferFormFields,
  updateOffer,
} from '../../../server/services/offers/offers.service'
import { assertLandingPageOwnedByUser } from '../../../server/utils/assert-by-owner'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/repositories/offers/offers.repository', () => ({
  findOfferById: vi.fn(),
  patchOffer: vi.fn(),
}))

vi.mock('../../../server/utils/assert-by-owner', () => ({
  assertLandingPageOwnedByUser: vi.fn(),
}))

vi.mock('../../../server/utils/api-response', () => ({
  apiFail: vi.fn(),
}))

describe('ofertas (offers.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
    vi.mocked(assertLandingPageOwnedByUser).mockResolvedValue({
      id: 'lp_1',
      title: 'Semana da Tecnologia',
      slug: 'semana-da-tecnologia',
      description: null,
      userId: 'user_1',
      status: 'DRAFT',
      themeConfig: {},
      activeSnapshotId: null,
      totalViews: 0,
      updatedAt: new Date(),
    })
  })

  it('rejeita edição de oferta que pertence a outra landing page', async () => {
    vi.mocked(findOfferById).mockResolvedValue({
      id: 'offer_1',
      landingPageId: 'lp_outra',
      title: 'Oficina de Vue e Nuxt',
      summary: null,
      locationOrFormat: null,
      maxSlots: null,
      formFieldsSchema: [],
      displayOrder: 1,
    })

    await expect(updateOffer('user_1', 'lp_1', 'offer_1', {
      title: 'Novo título',
    })).rejects.toMatchObject({ statusCode: 404 })

    expect(patchOffer).not.toHaveBeenCalled()
  })

  it('rejeita reordenação com lista de IDs inválida', async () => {
    vi.mocked(findOfferById).mockResolvedValue({
      id: 'offer_1',
      landingPageId: 'lp_1',
      title: 'Oficina de Vue e Nuxt',
      summary: null,
      locationOrFormat: null,
      maxSlots: null,
      formFieldsSchema: [
        { id: 'fld_nome', label: 'Nome', type: 'text', required: true, order: 0 },
        { id: 'fld_email', label: 'E-mail', type: 'email', required: true, order: 1 },
      ],
      displayOrder: 1,
    })

    await expect(reorderOfferFormFields('user_1', 'lp_1', 'offer_1', [
      'fld_nome',
    ])).rejects.toMatchObject({ statusCode: 400 })

    expect(patchOffer).not.toHaveBeenCalled()
  })
})

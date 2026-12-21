import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  findFormTemplateById,
  patchFormTemplate,
} from '../../../server/repositories/form-templates/form-template.repository'
import {
  findOfferById,
  patchOffer,
} from '../../../server/repositories/offers/offers.repository'
import {
  applyFormTemplateToOffer,
  updateFormTemplate,
} from '../../../server/services/form-templates/form-template.service'
import { assertLandingPageOwnedByUser } from '../../../server/utils/assert-by-owner'
import { apiFail } from '../../../server/utils/api-response'

vi.mock('../../../server/repositories/form-templates/form-template.repository', () => ({
  findFormTemplateById: vi.fn(),
  patchFormTemplate: vi.fn(),
}))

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

const templateFields = [
  { id: 'fld_nome', label: 'Nome', type: 'text' as const, required: true, order: 0 },
  { id: 'fld_email', label: 'E-mail', type: 'email' as const, required: true, order: 1 },
]

describe('templates (form-template.service)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiFail).mockImplementation((status, message) => {
      throw Object.assign(new Error(message), { statusCode: status })
    })
  })

  it('rejeita atualização de template inexistente', async () => {
    vi.mocked(findFormTemplateById).mockResolvedValue(null)

    await expect(updateFormTemplate('user_1', 'template_inexistente', {
      name: 'Inscrição padrão',
      fields: templateFields,
    })).rejects.toMatchObject({ statusCode: 404 })

    expect(patchFormTemplate).not.toHaveBeenCalled()
  })

  it('copia os campos do template para a oferta', async () => {
    vi.mocked(findOfferById).mockResolvedValue({
      id: 'offer_1',
      landingPageId: 'lp_1',
      title: 'Oficina de Vue e Nuxt',
      summary: null,
      locationOrFormat: null,
      maxSlots: null,
      formFieldsSchema: [],
      displayOrder: 1,
    })
    vi.mocked(findFormTemplateById).mockResolvedValue({
      id: 'template_1',
      name: 'Inscrição padrão',
      fields: templateFields,
      updatedAt: new Date(),
    })

    const result = await applyFormTemplateToOffer('user_1', 'lp_1', 'offer_1', {
      templateId: 'template_1',
    })

    expect(assertLandingPageOwnedByUser).toHaveBeenCalledWith('user_1', 'lp_1')
    expect(patchOffer).toHaveBeenCalledWith({
      offerId: 'offer_1',
      landingPageId: 'lp_1',
      formFieldsSchema: templateFields,
    })
    expect(result).toEqual({ offerId: 'offer_1' })
  })
})
